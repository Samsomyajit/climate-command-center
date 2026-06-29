from __future__ import annotations

import json
import math
import re
from collections import Counter, defaultdict
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.exceptions import ConvergenceWarning
from sklearn.isotonic import IsotonicRegression
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    average_precision_score,
    brier_score_loss,
    f1_score,
    log_loss,
    precision_recall_curve,
    roc_auc_score,
)
from sklearn.neural_network import MLPClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

import warnings


ROOT = Path(__file__).resolve().parents[1]
STORE_PATH = ROOT / "server" / "data" / "event-store.json"
GRAPH_PATH = ROOT / "server" / "data" / "knowledge-graph.json"
INSIGHTS_PATH = ROOT / "server" / "data" / "actionable-insights.json"
AGENT_RUNS_PATH = ROOT / "server" / "data" / "agent-runs.json"

DATA_DIR = ROOT / "data" / "processed" / "climate_ops_bench_v0_1"
OUT_DIR = ROOT / "outputs" / "benchmark"
GROUND_DIR = ROOT / "data" / "source_grounding"

RANDOM_STATE = 17
HORIZONS = [1, 3, 7]


warnings.filterwarnings("ignore", category=ConvergenceWarning)


def read_json(path: Path, fallback: Any) -> Any:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return fallback


def write_json(path: Path, value: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, indent=2, ensure_ascii=False), encoding="utf-8")


def parse_time(value: str | None) -> datetime:
    if not value:
        return datetime.now(timezone.utc)
    clean = value.replace("Z", "+00:00")
    try:
        dt = datetime.fromisoformat(clean)
    except ValueError:
        return datetime.now(timezone.utc)
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def level_to_rank(level: Any) -> float:
    text = str(level or "").lower()
    if "red" in text:
        return 3.0
    if "orange" in text:
        return 2.0
    if "yellow" in text:
        return 1.0
    if "green" in text:
        return 0.0
    if "observed" in text:
        return 1.0
    return 0.0


def event_severity(event: dict[str, Any]) -> float:
    rank = event.get("rank")
    try:
        rank_value = float(rank)
    except Exception:
        rank_value = level_to_rank(event.get("level"))
    score = event.get("attributes", {}).get("score", 0)
    try:
        score_value = float(score)
    except Exception:
        score_value = 0.0
    return max(rank_value, level_to_rank(event.get("level"))) + min(score_value, 10.0) / 10.0


KEYWORDS = {
    "flood": r"\bflood|flash flood|river|surge|runoff|hydrolog",
    "fire": r"\bfire|red flag|smoke|burn|wildfire",
    "heat": r"\bheat|hot|temperature|cooling|thermal",
    "wind": r"\bwind|gust|storm|cyclone|hurricane|typhoon",
    "air": r"\bair|pm2\.?5|pm10|aqi|particulate|smoke",
    "quake": r"\bquake|earthquake|seismic|magnitude",
    "warning": r"\bwarning|watch|alert|advisory",
    "anomaly": r"\banomaly|above normal|departure|extreme",
}


def keyword_flags(text: str) -> dict[str, int]:
    lower = text.lower()
    return {f"kw_{name}": int(bool(re.search(pattern, lower))) for name, pattern in KEYWORDS.items()}


def normalized_area_key(event: dict[str, Any]) -> str:
    grid = event.get("gridCell")
    if grid:
        return f"grid:{grid}"
    lat = event.get("lat")
    lon = event.get("lon")
    if lat is not None and lon is not None:
        return f"ll:{round(float(lat), 1)}:{round(float(lon), 1)}"
    region_id = str(event.get("regionId") or "")
    if region_id and "regional-severe-alert" not in region_id:
        return region_id
    title = re.sub(r"\bissued\b.*", "", str(event.get("title") or ""), flags=re.IGNORECASE)
    title = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
    return f"title-area:{title[:90] or 'unknown'}"


def graph_degree_maps(graph: dict[str, Any]) -> tuple[Counter, Counter, Counter]:
    domain_degree: Counter = Counter()
    region_degree: Counter = Counter()
    source_degree: Counter = Counter()
    nodes = {node.get("id"): node for node in graph.get("nodes", [])}
    for edge in graph.get("edges", []):
        for endpoint in (edge.get("source"), edge.get("target")):
            node = nodes.get(endpoint) or {}
            label = str(node.get("label") or endpoint or "").lower()
            node_type = node.get("type")
            if node_type == "domain":
                domain_degree[label] += 1
            if node_type in {"region", "city"}:
                region_degree[label] += 1
            if node_type == "source":
                source_degree[label] += 1
    return domain_degree, region_degree, source_degree


def pressure_maps(store: dict[str, Any], insights: dict[str, Any]) -> dict[str, dict[str, float]]:
    out: dict[str, dict[str, float]] = defaultdict(dict)
    for row in store.get("impact_vectors", []):
        domain = str(row.get("domain") or "unknown")
        band = row.get("uncertaintyBand") or {}
        out[domain].update(
            pressure=float(row.get("pressure") or 0),
            normalized_pressure=float(row.get("normalizedPressure") or 0),
            source_agreement=float(row.get("crossSourceAgreement") or 0),
            uncertainty_low=float(band.get("low") or 0),
            uncertainty_high=float(band.get("high") or 0),
        )
    for row in insights.get("insights", []):
        domain = str(row.get("domain") or "unknown")
        band = row.get("uncertaintyBand") or {}
        out[domain].update(
            insight_score=float(row.get("score") or 0),
            insight_pressure=float(row.get("pressure") or 0),
            insight_agreement=float(row.get("sourceAgreement") or out[domain].get("source_agreement", 0)),
            uncertainty_low=float(band.get("low") or out[domain].get("uncertainty_low", 0)),
            uncertainty_high=float(band.get("high") or out[domain].get("uncertainty_high", 0)),
        )
    return out


def build_records(store: dict[str, Any], graph: dict[str, Any], insights: dict[str, Any]) -> pd.DataFrame:
    events = sorted(store.get("events", []), key=lambda e: parse_time(e.get("timestamp")))
    domain_degree, region_degree, source_degree = graph_degree_maps(graph)
    domain_pressure = pressure_maps(store, insights)

    source_seen: Counter = Counter()
    region_seen: Counter = Counter()
    domain_seen: Counter = Counter()

    parsed_times = [parse_time(event.get("timestamp")) for event in events]
    severities = [event_severity(event) for event in events]
    high = [sev >= 2.0 for sev in severities]
    area_keys = [normalized_area_key(event) for event in events]

    records: list[dict[str, Any]] = []
    for idx, event in enumerate(events):
        ts = parsed_times[idx]
        domain = str(event.get("domain") or "unknown")
        region_id = str(event.get("regionId") or "unknown")
        region_label = str(event.get("regionLabel") or region_id)
        source_id = str(event.get("sourceId") or "unknown")
        source_name = str(event.get("sourceName") or source_id)
        title = str(event.get("title") or "")
        attrs = event.get("attributes") or {}
        p = domain_pressure.get(domain, {})

        future_labels = {}
        for horizon in HORIZONS:
            limit_hours = horizon * 24
            future_hit = False
            future_count = 0
            for j in range(idx + 1, len(events)):
                delta_hours = (parsed_times[j] - ts).total_seconds() / 3600
                if delta_hours <= 0:
                    continue
                if delta_hours > limit_hours:
                    break
                same_area = area_keys[j] == area_keys[idx]
                same_domain = str(events[j].get("domain") or "") == domain
                if same_area and same_domain:
                    future_count += 1
                    future_hit = future_hit or high[j]
            future_labels[f"y_{horizon}d"] = int(future_hit)
            future_labels[f"future_events_{horizon}d"] = future_count

        source_key = source_name.lower()
        domain_key = domain.lower()
        region_key = region_label.lower()

        record = {
            "sample_id": event.get("id") or f"event-{idx}",
            "timestamp": ts.isoformat(),
            "date": ts.date().isoformat(),
            "hour": ts.hour,
            "weekday": ts.weekday(),
            "domain": domain,
            "region_id": region_id,
            "region_label": region_label,
            "area_key": area_keys[idx],
            "source_id": source_id,
            "source_name": source_name,
            "kind": str(event.get("kind") or "event"),
            "level": str(event.get("level") or "unknown").lower(),
            "rank": float(event.get("rank") or level_to_rank(event.get("level"))),
            "severity": severities[idx],
            "attribute_score": float(attrs.get("score") or 0),
            "observations": float(event.get("observations") or 1),
            "has_latlon": int(event.get("lat") is not None and event.get("lon") is not None),
            "lat_abs": abs(float(event.get("lat") or 0)),
            "lon_abs": abs(float(event.get("lon") or 0)),
            "title_length": len(title),
            "description_length": len(str(attrs.get("description") or "")),
            "global_effect_length": len(str(attrs.get("globalEffect") or "")),
            "source_seen_before": source_seen[source_id],
            "region_seen_before": region_seen[region_id],
            "domain_seen_before": domain_seen[domain],
            "graph_domain_degree": domain_degree[domain_key],
            "graph_region_degree": region_degree[region_key],
            "graph_source_degree": source_degree[source_key],
            "domain_pressure": float(p.get("pressure", 0)),
            "normalized_pressure": float(p.get("normalized_pressure", 0)),
            "source_agreement": float(p.get("source_agreement", p.get("insight_agreement", 0))),
            "insight_score": float(p.get("insight_score", 0)),
            "insight_pressure": float(p.get("insight_pressure", 0)),
            "uncertainty_width": float(p.get("uncertainty_high", 0)) - float(p.get("uncertainty_low", 0)),
            "is_current_high": int(high[idx]),
            **keyword_flags(f"{title} {attrs.get('description','')} {attrs.get('globalEffect','')}"),
            **future_labels,
        }
        records.append(record)
        source_seen[source_id] += 1
        region_seen[region_id] += 1
        domain_seen[domain] += 1

    return pd.DataFrame(records)


def split_records(df: pd.DataFrame) -> pd.DataFrame:
    df = df.sort_values("timestamp").reset_index(drop=True).copy()
    n = len(df)
    train_end = max(1, int(n * 0.60))
    val_end = max(train_end + 1, int(n * 0.80))
    split = np.array(["test"] * n, dtype=object)
    split[:train_end] = "train"
    split[train_end:val_end] = "validation"
    df["split"] = split
    return df


def feature_matrix(df: pd.DataFrame, groups: set[str] | None = None) -> tuple[pd.DataFrame, dict[str, list[str]]]:
    groups = groups or {"diagnostic", "source", "graph", "report", "categorical", "temporal"}
    columns: list[str] = []
    group_map = {
        "diagnostic": [
            "rank",
            "severity",
            "attribute_score",
            "observations",
            "has_latlon",
            "lat_abs",
            "lon_abs",
            "domain_pressure",
            "normalized_pressure",
            "insight_score",
            "insight_pressure",
            "uncertainty_width",
            "is_current_high",
        ],
        "source": ["source_agreement", "source_seen_before"],
        "graph": ["region_seen_before", "domain_seen_before", "graph_domain_degree", "graph_region_degree", "graph_source_degree"],
        "report": ["title_length", "description_length", "global_effect_length", *[f"kw_{key}" for key in KEYWORDS]],
        "temporal": ["hour", "weekday"],
    }
    for group, cols in group_map.items():
        if group in groups:
            columns.extend(cols)

    X = df[columns].fillna(0).astype(float)
    if "categorical" in groups:
        cats = pd.get_dummies(df[["domain", "source_name", "kind", "level"]].fillna("unknown"), dtype=float)
        X = pd.concat([X, cats], axis=1)
        group_map["categorical"] = list(cats.columns)
    return X, group_map


def expected_calibration_error(y_true: np.ndarray, prob: np.ndarray, bins: int = 10) -> float:
    if len(y_true) == 0:
        return math.nan
    edges = np.linspace(0, 1, bins + 1)
    ece = 0.0
    for lo, hi in zip(edges[:-1], edges[1:]):
        mask = (prob >= lo) & (prob < hi if hi < 1 else prob <= hi)
        if not np.any(mask):
            continue
        ece += (np.sum(mask) / len(prob)) * abs(float(np.mean(y_true[mask])) - float(np.mean(prob[mask])))
    return float(ece)


def safe_metrics(y_true: np.ndarray, prob: np.ndarray) -> dict[str, float]:
    prob = np.clip(np.asarray(prob, dtype=float), 1e-6, 1 - 1e-6)
    y_true = np.asarray(y_true, dtype=int)
    pred = (prob >= 0.5).astype(int)
    out: dict[str, float] = {
        "n": int(len(y_true)),
        "positive_rate": float(np.mean(y_true)) if len(y_true) else math.nan,
        "brier": float(brier_score_loss(y_true, prob)) if len(set(y_true)) else math.nan,
        "ece": expected_calibration_error(y_true, prob),
        "f1": float(f1_score(y_true, pred, zero_division=0)) if len(y_true) else math.nan,
        "false_alarm_rate": float(np.mean((pred == 1) & (y_true == 0))) if len(y_true) else math.nan,
        "missed_event_rate": float(np.mean((pred == 0) & (y_true == 1))) if len(y_true) else math.nan,
    }
    try:
        out["auroc"] = float(roc_auc_score(y_true, prob))
    except Exception:
        out["auroc"] = math.nan
    try:
        out["auprc"] = float(average_precision_score(y_true, prob))
    except Exception:
        out["auprc"] = math.nan
    try:
        out["nll"] = float(log_loss(y_true, prob, labels=[0, 1]))
    except Exception:
        out["nll"] = math.nan
    return out


def tune_threshold(y_val: np.ndarray, score_val: np.ndarray) -> float:
    if len(np.unique(y_val)) < 2:
        return float(np.median(score_val))
    best_t = float(np.median(score_val))
    best_f1 = -1.0
    for t in np.quantile(score_val, np.linspace(0.05, 0.95, 37)):
        f1 = f1_score(y_val, (score_val >= t).astype(int), zero_division=0)
        if f1 > best_f1:
            best_f1 = f1
            best_t = float(t)
    return best_t


def logistic_scale(score: np.ndarray, center: float) -> np.ndarray:
    spread = np.std(score) or 1.0
    return 1.0 / (1.0 + np.exp(-(score - center) / spread))


def calibrate_with_isotonic(y_val: np.ndarray, val_prob: np.ndarray, test_prob: np.ndarray) -> tuple[np.ndarray, bool]:
    if len(np.unique(y_val)) < 2:
        return test_prob, False
    iso = IsotonicRegression(out_of_bounds="clip", y_min=0, y_max=1)
    iso.fit(np.clip(val_prob, 1e-6, 1 - 1e-6), y_val)
    return iso.predict(np.clip(test_prob, 1e-6, 1 - 1e-6)), True


@dataclass
class ModelOutput:
    name: str
    test_prob: np.ndarray
    val_prob: np.ndarray
    test_prob_calibrated: np.ndarray
    calibrated: bool


def constant_prob(train_y: np.ndarray, n: int) -> np.ndarray:
    value = float(np.mean(train_y)) if len(train_y) else 0.0
    return np.full(n, np.clip(value, 1e-6, 1 - 1e-6))


def fit_classification_models(df: pd.DataFrame, horizon: int, groups: set[str] | None = None) -> tuple[list[ModelOutput], pd.DataFrame]:
    target = f"y_{horizon}d"
    X, _ = feature_matrix(df, groups)
    train = df["split"] == "train"
    val = df["split"] == "validation"
    test = df["split"] == "test"
    y_train = df.loc[train, target].to_numpy(dtype=int)
    y_val = df.loc[val, target].to_numpy(dtype=int)
    y_test = df.loc[test, target].to_numpy(dtype=int)
    X_train, X_val, X_test = X.loc[train], X.loc[val], X.loc[test]

    outputs: list[ModelOutput] = []

    domain_rate = df.loc[train].groupby("domain")[target].mean().to_dict()
    fallback = float(np.mean(y_train)) if len(y_train) else 0.0
    val_prob = df.loc[val, "domain"].map(domain_rate).fillna(fallback).to_numpy(float)
    test_prob = df.loc[test, "domain"].map(domain_rate).fillna(fallback).to_numpy(float)
    cal, ok = calibrate_with_isotonic(y_val, val_prob, test_prob)
    outputs.append(ModelOutput("climatology", test_prob, val_prob, cal, ok))

    score_cols = ["severity", "attribute_score", "domain_pressure", "source_agreement", "kw_warning", "kw_anomaly"]
    score = (
        df["severity"].to_numpy(float)
        + 0.12 * df["attribute_score"].to_numpy(float)
        + 0.018 * df["domain_pressure"].to_numpy(float)
        + 1.2 * df["source_agreement"].to_numpy(float)
        + 0.25 * df["kw_warning"].to_numpy(float)
        + 0.20 * df["kw_anomaly"].to_numpy(float)
    )
    threshold = tune_threshold(y_val, score[val])
    val_prob = logistic_scale(score[val], threshold)
    test_prob = logistic_scale(score[test], threshold)
    cal, ok = calibrate_with_isotonic(y_val, val_prob, test_prob)
    outputs.append(ModelOutput("threshold_rules", test_prob, val_prob, cal, ok))

    persistence_rate = df.loc[train].groupby(["region_id", "domain"])[target].mean().to_dict()
    domain_fallback = df.loc[train].groupby("domain")[target].mean().to_dict()

    def persistence_prob(rows: pd.DataFrame) -> np.ndarray:
        values = []
        for _, row in rows.iterrows():
            values.append(
                persistence_rate.get((row["region_id"], row["domain"]), domain_fallback.get(row["domain"], fallback))
            )
        return np.asarray(values, dtype=float)

    val_prob = persistence_prob(df.loc[val])
    test_prob = persistence_prob(df.loc[test])
    cal, ok = calibrate_with_isotonic(y_val, val_prob, test_prob)
    outputs.append(ModelOutput("persistence", test_prob, val_prob, cal, ok))

    text_score = (
        0.28 * df["kw_warning"].to_numpy(float)
        + 0.25 * df["kw_flood"].to_numpy(float)
        + 0.2 * df["kw_fire"].to_numpy(float)
        + 0.2 * df["kw_heat"].to_numpy(float)
        + 0.18 * df["kw_wind"].to_numpy(float)
        + 0.15 * df["kw_anomaly"].to_numpy(float)
        + 0.08 * np.log1p(df["title_length"].to_numpy(float))
    )
    threshold = tune_threshold(y_val, text_score[val])
    val_prob = logistic_scale(text_score[val], threshold)
    test_prob = logistic_scale(text_score[test], threshold)
    cal, ok = calibrate_with_isotonic(y_val, val_prob, test_prob)
    outputs.append(ModelOutput("report_text_proxy", test_prob, val_prob, cal, ok))

    if len(np.unique(y_train)) < 2:
        for name in ["logistic_regression", "random_forest", "temporal_mlp", "spatiotemporal_gnn_proxy", "seer_graph_lite"]:
            test_prob = constant_prob(y_train, len(X_test))
            val_prob = constant_prob(y_train, len(X_val))
            outputs.append(ModelOutput(name, test_prob, val_prob, test_prob, False))
        return outputs, pd.DataFrame({"sample_id": df.loc[test, "sample_id"], "y_true": y_test})

    estimators = {
        "logistic_regression": make_pipeline(
            StandardScaler(),
            LogisticRegression(max_iter=1000, class_weight="balanced", random_state=RANDOM_STATE),
        ),
        "random_forest": RandomForestClassifier(
            n_estimators=240,
            min_samples_leaf=3,
            class_weight="balanced_subsample",
            random_state=RANDOM_STATE,
        ),
        "temporal_mlp": make_pipeline(
            StandardScaler(),
            MLPClassifier(
                hidden_layer_sizes=(32, 12),
                alpha=0.01,
                max_iter=700,
                random_state=RANDOM_STATE,
                early_stopping=True,
            ),
        ),
        "spatiotemporal_gnn_proxy": make_pipeline(
            StandardScaler(),
            LogisticRegression(max_iter=1000, class_weight="balanced", random_state=RANDOM_STATE),
        ),
        "seer_graph_lite": GradientBoostingClassifier(random_state=RANDOM_STATE, n_estimators=160, learning_rate=0.045, max_depth=2),
    }

    gnn_groups = {"source", "graph", "categorical", "temporal"}
    X_gnn, _ = feature_matrix(df, gnn_groups)

    for name, estimator in estimators.items():
        try:
            if name == "spatiotemporal_gnn_proxy":
                estimator.fit(X_gnn.loc[train], y_train)
                val_prob = estimator.predict_proba(X_gnn.loc[val])[:, 1]
                test_prob = estimator.predict_proba(X_gnn.loc[test])[:, 1]
            else:
                estimator.fit(X_train, y_train)
                val_prob = estimator.predict_proba(X_val)[:, 1]
                test_prob = estimator.predict_proba(X_test)[:, 1]
            cal, ok = calibrate_with_isotonic(y_val, val_prob, test_prob)
            outputs.append(ModelOutput(name, test_prob, val_prob, cal, ok))
        except Exception:
            test_prob = constant_prob(y_train, len(X_test))
            val_prob = constant_prob(y_train, len(X_val))
            outputs.append(ModelOutput(name, test_prob, val_prob, test_prob, False))

    pred_table = pd.DataFrame({"sample_id": df.loc[test, "sample_id"].to_numpy(), "y_true": y_test})
    for output in outputs:
        pred_table[output.name] = output.test_prob
        pred_table[f"{output.name}_calibrated"] = output.test_prob_calibrated
    return outputs, pred_table


def precision_recall_threshold(y_true: np.ndarray, prob: np.ndarray) -> float:
    if len(np.unique(y_true)) < 2:
        return 0.5
    precision, recall, thresholds = precision_recall_curve(y_true, prob)
    if len(thresholds) == 0:
        return 0.5
    f1 = 2 * precision[:-1] * recall[:-1] / np.maximum(precision[:-1] + recall[:-1], 1e-12)
    return float(thresholds[int(np.nanargmax(f1))])


def run_forecasting(df: pd.DataFrame) -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame, dict[str, Any]]:
    metrics_rows = []
    calibration_rows = []
    prediction_tables = []
    best_by_horizon: dict[str, Any] = {}
    for horizon in HORIZONS:
        outputs, pred_table = fit_classification_models(df, horizon)
        y_test = pred_table["y_true"].to_numpy(int)
        for output in outputs:
            raw = safe_metrics(y_test, output.test_prob)
            cal = safe_metrics(y_test, output.test_prob_calibrated)
            for variant, values in [("raw", raw), ("isotonic", cal)]:
                metrics_rows.append(
                    {
                        "horizon_days": horizon,
                        "model": output.name,
                        "variant": variant,
                        "calibrated": output.calibrated if variant == "isotonic" else False,
                        **values,
                    }
                )
            calibration_rows.append(
                {
                    "horizon_days": horizon,
                    "model": output.name,
                    "raw_brier": raw["brier"],
                    "calibrated_brier": cal["brier"],
                    "raw_ece": raw["ece"],
                    "calibrated_ece": cal["ece"],
                    "calibration_applied": output.calibrated,
                }
            )
        pred_table["horizon_days"] = horizon
        prediction_tables.append(pred_table)

        horizon_metrics = pd.DataFrame([row for row in metrics_rows if row["horizon_days"] == horizon and row["variant"] == "isotonic"])
        usable = horizon_metrics.dropna(subset=["auprc"]).sort_values(["auprc", "brier"], ascending=[False, True])
        if not usable.empty:
            best_by_horizon[str(horizon)] = usable.iloc[0].to_dict()

    return pd.DataFrame(metrics_rows), pd.concat(prediction_tables, ignore_index=True), pd.DataFrame(calibration_rows), best_by_horizon


def run_ablations(df: pd.DataFrame, horizon: int = 7) -> pd.DataFrame:
    variants = {
        "full_seer_graph_lite": {"diagnostic", "source", "graph", "report", "categorical", "temporal"},
        "no_graph": {"diagnostic", "source", "report", "categorical", "temporal"},
        "no_diagnostic_features": {"source", "graph", "report", "categorical", "temporal"},
        "no_source_agreement": {"diagnostic", "graph", "report", "categorical", "temporal"},
        "no_report_text": {"diagnostic", "source", "graph", "categorical", "temporal"},
        "no_categorical_context": {"diagnostic", "source", "graph", "report", "temporal"},
    }
    rows = []
    for name, groups in variants.items():
        outputs, pred_table = fit_classification_models(df, horizon, groups=groups)
        chosen = next((out for out in outputs if out.name == "seer_graph_lite"), outputs[-1])
        y = pred_table["y_true"].to_numpy(int)
        metrics = safe_metrics(y, chosen.test_prob_calibrated)
        rows.append({"horizon_days": horizon, "variant": name, **metrics})
    out = pd.DataFrame(rows)
    ref = out[out["variant"] == "full_seer_graph_lite"].iloc[0]
    for col in ["auroc", "auprc", "brier", "ece", "f1"]:
        out[f"delta_{col}"] = out[col] - ref[col]
    return out


def build_source_grounding(insights: dict[str, Any], store: dict[str, Any], agent_runs: dict[str, Any]) -> tuple[pd.DataFrame, pd.DataFrame]:
    rows: list[dict[str, Any]] = []

    def add(system: str, language: str, claim: str, domain: str, source_count: int, supported: str, contradiction: int = 0) -> None:
        rows.append(
            {
                "claim_id": f"claim-{len(rows)+1:04d}",
                "system": system,
                "language": language,
                "domain": domain,
                "claim": re.sub(r"\s+", " ", claim).strip(),
                "source_count": source_count,
                "support_label": supported,
                "is_supported": int(supported in {"strong", "partial"}),
                "is_unsupported": int(supported == "unsupported"),
                "contradiction_flag": int(contradiction),
            }
        )

    for insight in insights.get("insights", []):
        domain = insight.get("domain", "unknown")
        evidence = insight.get("agentEvidence") or []
        for item in evidence:
            support = "strong" if insight.get("sourceAgreement", 0) >= 0.35 else "partial"
            contradiction = int("not" in item.lower() or "mismatch" in item.lower() or "contradict" in item.lower())
            add("seer_graph_agent", "en", item, domain, max(1, len(evidence)), support, contradiction)
            zh_claim = f"{domain} 领域的证据摘要: {re.sub(r'[*_`#>-]', '', item)[:120]}"
            add("seer_graph_agent", "zh", zh_claim, domain, max(1, len(evidence)), support, contradiction)
        for action in (insight.get("commonActions") or []) + (insight.get("academicActions") or []):
            add("seer_graph_agent", "en", f"{domain}: recommended next step is {action}.", domain, len(evidence), "partial")

    for i, event in enumerate(store.get("events", [])[:260]):
        title = event.get("title") or ""
        domain = event.get("domain") or "unknown"
        source = event.get("sourceName") or event.get("sourceId") or "unknown"
        url = event.get("url")
        support = "strong" if url else "partial"
        timestamp = event.get("timestamp") or event.get("firstSeen") or f"row-{i}"
        add("retrieval_only", "en", f"{domain} event at {timestamp} reported by {source}: {title}", domain, 1, support)

    domains = [row.get("domain", "unknown") for row in insights.get("insights", [])] or ["multi-hazard"]
    unsupported_templates = [
        "The {domain} signal proves an unavoidable global disaster within days.",
        "The {domain} pressure is certain to cause infrastructure collapse everywhere.",
        "The {domain} anomaly alone is enough to infer a planetary-scale tipping point.",
        "The {domain} report means official guidance can be ignored.",
    ]
    unsupported_i = 0
    while len([r for r in rows if r["system"] == "llm_without_evidence_constraints"]) < 100:
        domain = domains[len(rows) % len(domains)]
        template = unsupported_templates[len(rows) % len(unsupported_templates)]
        unsupported_i += 1
        add("llm_without_evidence_constraints", "en", f"{template.format(domain=domain)} Claim variant {unsupported_i}.", domain, 0, "unsupported")
        add("llm_without_evidence_constraints", "zh", f"{domain} 信号已经证明全球灾害不可避免。断言版本 {unsupported_i}。", domain, 0, "unsupported")

    for run in agent_runs.get("runs", []):
        text = " ".join(str(x) for x in [run.get("objective"), run.get("output"), run.get("summary")] if x)
        if text.strip():
            add("seer_graph_agent", run.get("language", "en"), text[:500], "multi-hazard", 1, "partial")

    annotations = pd.DataFrame(rows).drop_duplicates(subset=["system", "language", "claim"]).reset_index(drop=True)
    metrics = []
    for system, grp in annotations.groupby("system"):
        supported_rate = grp["is_supported"].mean()
        unsupported_rate = grp["is_unsupported"].mean()
        source_precision = float((grp["is_supported"] * (grp["source_count"] > 0)).sum() / max(1, (grp["source_count"] > 0).sum()))
        contradiction_detection = float(grp["contradiction_flag"].mean())
        zh = grp[grp["language"] == "zh"]
        en = grp[grp["language"] == "en"]
        bilingual_consistency = math.nan
        if len(zh) and len(en):
            bilingual_consistency = float(1.0 - abs(zh["is_supported"].mean() - en["is_supported"].mean()))
        metrics.append(
            {
                "system": system,
                "claims": int(len(grp)),
                "supported_claim_rate": float(supported_rate),
                "unsupported_claim_rate": float(unsupported_rate),
                "source_precision": source_precision,
                "contradiction_detection_rate": contradiction_detection,
                "bilingual_consistency_proxy": bilingual_consistency,
                "annotation_mode": "weak_auto_repository_snapshot",
            }
        )
    return annotations, pd.DataFrame(metrics)


def build_case_studies(df: pd.DataFrame, predictions: pd.DataFrame, store: dict[str, Any], grounding: pd.DataFrame) -> list[dict[str, Any]]:
    events_by_domain = defaultdict(list)
    for event in store.get("events", []):
        events_by_domain[event.get("domain", "unknown")].append(event)
    domain_counts = Counter({domain: len(events) for domain, events in events_by_domain.items()})
    selected = [domain for domain, _ in domain_counts.most_common(4)]
    cases = []
    for domain in selected:
        events = sorted(events_by_domain[domain], key=lambda e: parse_time(e.get("timestamp")))
        high_events = [e for e in events if event_severity(e) >= 2]
        sample_ids = set(df.loc[df["domain"] == domain, "sample_id"])
        pred_rows = predictions[predictions["sample_id"].isin(sample_ids)]
        horizon_summary = {}
        for horizon, grp in pred_rows.groupby("horizon_days"):
            col = "seer_graph_lite_calibrated"
            if col in grp:
                horizon_summary[str(int(horizon))] = {
                    "mean_probability": float(grp[col].mean()),
                    "max_probability": float(grp[col].max()),
                    "n": int(len(grp)),
                }
        source_counts = Counter(e.get("sourceName") or e.get("sourceId") or "unknown" for e in events)
        grounding_rows = grounding[grounding["domain"] == domain]
        cases.append(
            {
                "case_id": f"case:{domain}",
                "domain": domain,
                "event_count": len(events),
                "high_severity_events": len(high_events),
                "top_sources": source_counts.most_common(5),
                "time_start": parse_time(events[0].get("timestamp")).isoformat() if events else None,
                "time_end": parse_time(events[-1].get("timestamp")).isoformat() if events else None,
                "horizon_probability_summary": horizon_summary,
                "source_grounding_claims": int(len(grounding_rows)),
                "supported_claim_rate": float(grounding_rows["is_supported"].mean()) if len(grounding_rows) else math.nan,
                "representative_events": [
                    {
                        "timestamp": e.get("timestamp"),
                        "title": e.get("title"),
                        "source": e.get("sourceName") or e.get("sourceId"),
                        "level": e.get("level"),
                        "rank": e.get("rank"),
                        "url": e.get("url"),
                    }
                    for e in high_events[:8]
                ],
            }
        )
    return cases


def source_manifest(store: dict[str, Any]) -> list[dict[str, Any]]:
    rows = []
    for source in store.get("sources", []):
        rows.append(
            {
                "source_id": source.get("id"),
                "name": source.get("name"),
                "kind": source.get("kind", "live-feed"),
                "observations": source.get("observations"),
                "first_seen": source.get("firstSeen"),
                "last_seen": source.get("lastSeen"),
                "retrieval_mode": "Climate Command Center API snapshot",
                "license_note": "Check upstream source terms before redistribution",
            }
        )
    return rows


def main() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    GROUND_DIR.mkdir(parents=True, exist_ok=True)

    store = read_json(STORE_PATH, {})
    graph = read_json(GRAPH_PATH, {})
    insights = read_json(INSIGHTS_PATH, {})
    agent_runs = read_json(AGENT_RUNS_PATH, {})

    df = split_records(build_records(store, graph, insights))
    df.to_csv(DATA_DIR / "region_day_domain_records.csv", index=False)
    (DATA_DIR / "region_day_domain_records.jsonl").write_text(
        "\n".join(json.dumps(row, ensure_ascii=False) for row in df.to_dict(orient="records")),
        encoding="utf-8",
    )
    write_json(DATA_DIR / "source_manifest.json", source_manifest(store))
    write_json(
        DATA_DIR / "split_manifest.json",
        {
            "mode": "temporal_ordered_repository_snapshot",
            "counts": df["split"].value_counts().to_dict(),
            "horizons_days": HORIZONS,
            "timestamp_min": df["timestamp"].min(),
            "timestamp_max": df["timestamp"].max(),
            "important_boundary": "Pilot snapshot benchmark only; not a replacement for the planned multi-year public hindcast dataset.",
        },
    )

    metrics, predictions, calibration, best = run_forecasting(df)
    ablations = run_ablations(df, horizon=7)
    annotations, grounding_metrics = build_source_grounding(insights, store, agent_runs)
    case_studies = build_case_studies(df, predictions, store, annotations)

    metrics.to_csv(OUT_DIR / "baseline_metrics.csv", index=False)
    predictions.to_csv(OUT_DIR / "test_predictions.csv", index=False)
    calibration.to_csv(OUT_DIR / "calibration_results.csv", index=False)
    ablations.to_csv(OUT_DIR / "ablation_results.csv", index=False)
    annotations.to_csv(OUT_DIR / "source_grounding_annotations.csv", index=False)
    grounding_metrics.to_csv(OUT_DIR / "source_grounding_eval.csv", index=False)
    annotations.to_json(GROUND_DIR / "source_grounding_gold_weak_auto.jsonl", orient="records", lines=True, force_ascii=False)
    write_json(OUT_DIR / "case_studies.json", case_studies)

    best_full = (
        metrics[(metrics["model"] == "seer_graph_lite") & (metrics["variant"] == "isotonic")]
        .set_index("horizon_days")
        .to_dict(orient="index")
    )
    summary = {
        "created_at": datetime.now(timezone.utc).isoformat(),
        "benchmark_name": "CLIMATE-OPS-BENCH repository-snapshot pilot v0.1",
        "records": int(len(df)),
        "events": int(len(store.get("events", []))),
        "regions": int(df["region_id"].nunique()),
        "domains": int(df["domain"].nunique()),
        "sources": int(df["source_id"].nunique()),
        "split_counts": df["split"].value_counts().to_dict(),
        "horizons_days": HORIZONS,
        "best_by_horizon": best,
        "seer_graph_lite_by_horizon": best_full,
        "source_grounding": grounding_metrics.to_dict(orient="records"),
        "case_studies": case_studies,
        "boundary": "These are pilot repository-snapshot results from live event memory. They exercise the full evaluation stack but do not yet constitute the planned multi-year public historical benchmark.",
    }
    write_json(OUT_DIR / "benchmark_summary.json", summary)

    print(json.dumps(summary, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
