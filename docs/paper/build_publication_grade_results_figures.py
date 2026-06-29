from __future__ import annotations

import json
from collections import Counter
from datetime import UTC, datetime
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
FIG_DIR = ROOT / "docs" / "paper" / "figures"
OUT_DIR = ROOT / "outputs" / "benchmark"
DPI = 300
FS = 14

MODEL_LABELS = {
    "climatology": "Climatology",
    "threshold_rules": "Rules",
    "persistence": "Persistence",
    "report_text_proxy": "Report text",
    "logistic_regression": "Logistic",
    "random_forest": "Random forest",
    "temporal_mlp": "Temporal MLP",
    "spatiotemporal_gnn_proxy": "ST-GNN proxy",
    "seer_graph_lite": "SEER-lite",
}

SYSTEM_LABELS = {
    "llm_without_evidence_constraints": "LLM\n(no evidence)",
    "retrieval_only": "Retrieval\nonly",
    "seer_graph_agent": "SEER-Graph\nagent",
}

BLUE = "#1f77b4"
ORANGE = "#ff7f0e"
GREEN = "#2ca02c"
RED = "#d62728"
PURPLE = "#9467bd"
CYAN = "#17becf"
GRAY = "#6b6b6b"
DARK = "#1b2a34"


def setup() -> None:
    plt.rcParams.update(
        {
            "font.family": "DejaVu Serif",
            "mathtext.fontset": "dejavuserif",
            "font.size": FS,
            "axes.labelsize": FS,
            "xtick.labelsize": FS,
            "ytick.labelsize": FS,
            "legend.fontsize": FS - 1,
            "axes.linewidth": 1.2,
            "axes.grid": False,
            "figure.dpi": DPI,
            "savefig.dpi": DPI,
            "pdf.fonttype": 42,
            "ps.fonttype": 42,
            "legend.frameon": False,
        }
    )


def full_box(ax) -> None:
    ax.grid(False)
    for spine in ax.spines.values():
        spine.set_visible(True)
        spine.set_linewidth(1.2)
        spine.set_color("black")
    ax.tick_params(direction="out", length=4, width=1.0, colors="black")


def panel_label(ax, label: str) -> None:
    ax.text(-0.13, 1.05, label, transform=ax.transAxes, fontsize=FS, va="bottom", ha="left")


def save(fig: plt.Figure, filename: str) -> None:
    FIG_DIR.mkdir(parents=True, exist_ok=True)
    path = FIG_DIR / filename
    fig.savefig(path, dpi=DPI, facecolor="white", bbox_inches="tight", pad_inches=0.05)
    fig.savefig(path.with_suffix(".pdf"), dpi=DPI, facecolor="white", bbox_inches="tight", pad_inches=0.05)
    plt.close(fig)


def read_json(relative: str):
    return json.loads((ROOT / relative).read_text(encoding="utf-8"))


def label_model(name: str) -> str:
    return MODEL_LABELS.get(name, name.replace("_", " "))


def reliability_curve(y_true: np.ndarray, y_prob: np.ndarray, bins: int = 5):
    edges = np.linspace(0, 1, bins + 1)
    xs, ys, ns = [], [], []
    for lo, hi in zip(edges[:-1], edges[1:]):
        mask = (y_prob >= lo) & (y_prob < hi if hi < 1 else y_prob <= hi)
        if mask.any():
            xs.append(float(y_prob[mask].mean()))
            ys.append(float(y_true[mask].mean()))
            ns.append(int(mask.sum()))
    return np.array(xs), np.array(ys), ns


def fig07_forecasting_results() -> dict:
    metrics = pd.read_csv(ROOT / "outputs/benchmark/baseline_metrics.csv")
    raw = metrics[(metrics["variant"] == "raw") & (metrics["horizon_days"] == 7)].copy()
    order = raw.sort_values("auprc", ascending=True)

    fig = plt.figure(figsize=(10, 7.4), dpi=DPI)
    gs = fig.add_gridspec(2, 2, hspace=0.46, wspace=0.42)
    ax1 = fig.add_subplot(gs[0, 0])
    ax2 = fig.add_subplot(gs[0, 1])
    ax3 = fig.add_subplot(gs[1, 0])
    ax4 = fig.add_subplot(gs[1, 1])

    y = np.arange(len(order))
    colors = [GREEN if m == "random_forest" else BLUE if m != "seer_graph_lite" else RED for m in order["model"]]
    ax1.barh(y, order["auprc"], color=colors, edgecolor="black", linewidth=0.9)
    ax1.set_yticks(y)
    ax1.set_yticklabels([label_model(m) for m in order["model"]], fontsize=11)
    ax1.set_xlabel("AUPRC")
    ax1.set_xlim(0, 0.85)
    full_box(ax1)
    panel_label(ax1, "a")

    order_brier = raw.sort_values("brier", ascending=False)
    y2 = np.arange(len(order_brier))
    colors_brier = [GREEN if m == "random_forest" else ORANGE if m != "seer_graph_lite" else RED for m in order_brier["model"]]
    ax2.barh(y2, order_brier["brier"], color=colors_brier, edgecolor="black", linewidth=0.9)
    ax2.set_yticks(y2)
    ax2.set_yticklabels([label_model(m) for m in order_brier["model"]], fontsize=11)
    ax2.set_xlabel("Brier score")
    ax2.set_xlim(0, max(0.65, float(order_brier["brier"].max()) * 1.08))
    full_box(ax2)
    panel_label(ax2, "b")

    selected = ["random_forest", "persistence", "threshold_rules", "seer_graph_lite"]
    for model, color, marker in zip(selected, [GREEN, BLUE, ORANGE, RED], ["o", "s", "^", "D"]):
        rows = metrics[(metrics["variant"] == "raw") & (metrics["model"] == model)].sort_values("horizon_days")
        ax3.plot(rows["horizon_days"], rows["auprc"], marker=marker, color=color, linewidth=2.2, markersize=6, label=label_model(model))
    ax3.set_xlabel("Forecast horizon (days)")
    ax3.set_ylabel("AUPRC")
    ax3.set_xticks([1, 3, 7])
    ax3.set_ylim(0, 0.85)
    ax3.legend(loc="lower right", fontsize=10)
    full_box(ax3)
    panel_label(ax3, "c")

    summary = read_json("outputs/benchmark/benchmark_summary.json")
    split = summary.get("split_counts", {})
    split_labels = ["train", "validation", "test"]
    ax4.bar(split_labels, [split.get(k, 0) for k in split_labels], color=[GRAY, PURPLE, CYAN], edgecolor="black", linewidth=0.9)
    ax4.set_ylabel("Records (n)")
    full_box(ax4)
    panel_label(ax4, "d")

    save(fig, "fig07_pilot_forecasting_results.png")
    best = raw.sort_values("auprc", ascending=False).iloc[0].to_dict()
    return {"figure": "fig07_pilot_forecasting_results", "best_7d_raw_model": best["model"], "best_7d_raw_auprc": float(best["auprc"])}


def fig08_calibration_ablation() -> dict:
    preds = pd.read_csv(ROOT / "outputs/benchmark/test_predictions.csv")
    metrics = pd.read_csv(ROOT / "outputs/benchmark/baseline_metrics.csv")
    calib = pd.read_csv(ROOT / "outputs/benchmark/calibration_results.csv")
    ablation = pd.read_csv(ROOT / "outputs/benchmark/ablation_results.csv")

    fig = plt.figure(figsize=(10, 7.6), dpi=DPI)
    gs = fig.add_gridspec(2, 2, hspace=0.48, wspace=0.42)
    ax1 = fig.add_subplot(gs[0, 0])
    ax2 = fig.add_subplot(gs[0, 1])
    ax3 = fig.add_subplot(gs[1, 0])
    ax4 = fig.add_subplot(gs[1, 1])

    h7 = preds[preds["horizon_days"] == 7]
    for model, column, color, marker in [
        ("Random forest", "random_forest", GREEN, "o"),
        ("Logistic", "logistic_regression", BLUE, "s"),
        ("SEER-lite", "seer_graph_lite", RED, "^"),
    ]:
        xs, ys, ns = reliability_curve(h7["y_true"].to_numpy(), h7[column].to_numpy(), bins=5)
        if len(xs):
            ax1.plot(xs, ys, color=color, marker=marker, linewidth=2.2, markersize=6, label=model)
    ax1.plot([0, 1], [0, 1], color="black", linestyle=":", linewidth=1.4)
    ax1.set_xlabel("Predicted probability")
    ax1.set_ylabel("Observed frequency")
    ax1.set_xlim(0, 1)
    ax1.set_ylim(0, 1)
    ax1.legend(loc="upper left", fontsize=10)
    full_box(ax1)
    panel_label(ax1, "a")

    selected_models = ["random_forest", "logistic_regression", "report_text_proxy", "seer_graph_lite"]
    rows = calib[(calib["horizon_days"] == 7) & (calib["model"].isin(selected_models))].copy()
    x = np.arange(len(rows))
    width = 0.36
    ax2.bar(x - width / 2, rows["raw_brier"], width, color=GRAY, edgecolor="black", linewidth=0.9, label="Raw")
    ax2.bar(x + width / 2, rows["calibrated_brier"], width, color=ORANGE, edgecolor="black", linewidth=0.9, label="Isotonic")
    ax2.set_xticks(x)
    ax2.set_xticklabels([label_model(m) for m in rows["model"]], rotation=25, ha="right", fontsize=10)
    ax2.set_ylabel("Brier score")
    ax2.legend(loc="upper right", fontsize=10)
    full_box(ax2)
    panel_label(ax2, "b")

    variants = ablation.copy()
    variants["short"] = variants["variant"].str.replace("full_seer_graph_lite", "full", regex=False).str.replace("no_", "no ", regex=False).str.replace("_", " ", regex=False)
    ax3.barh(np.arange(len(variants)), variants["delta_auprc"], color=PURPLE, edgecolor="black", linewidth=0.9)
    ax3.axvline(0, color="black", linewidth=1.0)
    ax3.set_yticks(np.arange(len(variants)))
    ax3.set_yticklabels(variants["short"], fontsize=10)
    ax3.set_xlabel("Delta AUPRC vs full")
    ax3.set_xlim(-0.055, 0.055)
    full_box(ax3)
    panel_label(ax3, "c")

    rows_err = metrics[(metrics["horizon_days"] == 7) & (metrics["variant"] == "raw") & (metrics["model"].isin(["threshold_rules", "logistic_regression", "random_forest", "seer_graph_lite"]))].copy()
    x = np.arange(len(rows_err))
    ax4.bar(x - width / 2, rows_err["false_alarm_rate"], width, color=PURPLE, edgecolor="black", linewidth=0.9, label="False alarm")
    ax4.bar(x + width / 2, rows_err["missed_event_rate"], width, color=CYAN, edgecolor="black", linewidth=0.9, label="Missed event")
    ax4.set_xticks(x)
    ax4.set_xticklabels([label_model(m) for m in rows_err["model"]], rotation=20, ha="right", fontsize=10)
    ax4.set_ylabel("Rate")
    ax4.set_ylim(0, 1.0)
    ax4.legend(loc="upper left", fontsize=10)
    full_box(ax4)
    panel_label(ax4, "d")

    save(fig, "fig08_pilot_calibration_ablation.png")
    return {"figure": "fig08_pilot_calibration_ablation", "ablation_rows": int(len(ablation))}


def fig09_grounding_cases() -> dict:
    grounding = pd.read_csv(ROOT / "outputs/benchmark/source_grounding_eval.csv")
    cases = read_json("outputs/benchmark/case_studies.json")

    fig = plt.figure(figsize=(10, 7.6), dpi=DPI)
    gs = fig.add_gridspec(2, 2, hspace=0.47, wspace=0.42)
    ax1 = fig.add_subplot(gs[0, 0])
    ax2 = fig.add_subplot(gs[0, 1])
    ax3 = fig.add_subplot(gs[1, 0])
    ax4 = fig.add_subplot(gs[1, 1])

    labels = [SYSTEM_LABELS.get(s, s) for s in grounding["system"]]
    x = np.arange(len(grounding))
    ax1.bar(x, grounding["supported_claim_rate"], color=GREEN, edgecolor="black", linewidth=0.9, label="Supported")
    ax1.bar(x, grounding["unsupported_claim_rate"], bottom=grounding["supported_claim_rate"], color=RED, edgecolor="black", linewidth=0.9, label="Unsupported")
    ax1.set_xticks(x)
    ax1.set_xticklabels(labels)
    ax1.set_ylabel("Claim fraction")
    ax1.set_ylim(0, 1.05)
    ax1.legend(loc="center right", fontsize=10)
    full_box(ax1)
    panel_label(ax1, "a")

    ax2.bar(x, grounding["claims"], color=BLUE, edgecolor="black", linewidth=0.9)
    ax2.set_xticks(x)
    ax2.set_xticklabels(labels)
    ax2.set_ylabel("Annotated claims (n)")
    full_box(ax2)
    panel_label(ax2, "b")

    domains = [case["domain"] for case in cases]
    all_counts = [case["event_count"] for case in cases]
    high_counts = [case["high_severity_events"] for case in cases]
    y = np.arange(len(domains))
    ax3.barh(y, all_counts, color=ORANGE, edgecolor="black", linewidth=0.9, label="All")
    ax3.barh(y, high_counts, color=RED, edgecolor="black", linewidth=0.9, label="High severity")
    ax3.set_yticks(y)
    ax3.set_yticklabels(domains)
    ax3.set_xlabel("Events (n)")
    ax3.legend(loc="lower right", fontsize=10)
    full_box(ax3)
    panel_label(ax3, "c")

    heatmap = np.zeros((len(domains), 3))
    for i, case in enumerate(cases):
        for j, h in enumerate(["1", "3", "7"]):
            heatmap[i, j] = case.get("horizon_probability_summary", {}).get(h, {}).get("mean_probability", 0)
    im = ax4.imshow(heatmap, cmap="YlOrRd", vmin=0, vmax=1, aspect="auto")
    ax4.set_xticks([0, 1, 2])
    ax4.set_xticklabels(["1 d", "3 d", "7 d"])
    ax4.set_yticks(np.arange(len(domains)))
    ax4.set_yticklabels(domains)
    ax4.set_xlabel("Forecast horizon")
    cbar = fig.colorbar(im, ax=ax4, fraction=0.045, pad=0.025, extend="max")
    cbar.set_label("Mean probability")
    full_box(ax4)
    panel_label(ax4, "d")

    save(fig, "fig09_pilot_grounding_cases.png")
    return {"figure": "fig09_pilot_grounding_cases", "grounding_systems": int(len(grounding)), "case_studies": int(len(cases))}


def fig12_llm_response_evaluation() -> dict:
    grounding = pd.read_csv(ROOT / "outputs/benchmark/source_grounding_eval.csv")
    annotations = pd.read_csv(ROOT / "outputs/benchmark/source_grounding_annotations.csv")
    agent_runs = read_json("server/data/agent-runs.json").get("runs", [])
    memory = read_json("server/data/chat-memory.json")
    messages = memory.get("messages", [])
    assistant = [m for m in messages if m.get("role") == "assistant"]

    fig = plt.figure(figsize=(10, 7.8), dpi=DPI)
    gs = fig.add_gridspec(2, 2, hspace=0.48, wspace=0.52)
    ax1 = fig.add_subplot(gs[0, 0])
    ax2 = fig.add_subplot(gs[0, 1])
    ax3 = fig.add_subplot(gs[1, 0])
    ax4 = fig.add_subplot(gs[1, 1])

    labels = [SYSTEM_LABELS.get(s, s).replace("\n", " ") for s in grounding["system"]]
    y = np.arange(len(grounding))
    height = 0.34
    ax1.barh(y - height / 2, grounding["supported_claim_rate"], height, color=GREEN, edgecolor="black", linewidth=0.9, label="Supported")
    ax1.barh(y + height / 2, grounding["source_precision"], height, color=BLUE, edgecolor="black", linewidth=0.9, label="Source precision")
    ax1.set_yticks(y)
    ax1.set_yticklabels(labels, fontsize=10)
    ax1.set_xlabel("Score")
    ax1.set_xlim(0, 1.05)
    ax1.legend(loc="lower right", fontsize=9)
    full_box(ax1)
    panel_label(ax1, "a")

    support_counts = annotations.groupby(["system", "support_label"]).size().unstack(fill_value=0)
    systems = list(grounding["system"])
    left = np.zeros(len(systems))
    colors = {"strong": GREEN, "partial": ORANGE, "unsupported": RED, "background": GRAY}
    for label in ["strong", "partial", "background", "unsupported"]:
        vals = np.array([support_counts.get(label, pd.Series()).get(system, 0) for system in systems])
        if vals.sum() == 0:
            continue
        ax2.barh(y, vals, left=left, color=colors.get(label, GRAY), edgecolor="black", linewidth=0.7, label=label)
        left += vals
    ax2.set_yticks(y)
    ax2.set_yticklabels(labels, fontsize=10)
    ax2.set_xlabel("Claims (n)")
    ax2.legend(loc="lower right", fontsize=9)
    full_box(ax2)
    panel_label(ax2, "b")

    run_times = sorted(datetime.fromisoformat(r["createdAt"].replace("Z", "+00:00")) for r in agent_runs if r.get("createdAt"))
    if run_times:
        dates = pd.Series(run_times).dt.strftime("%m-%d\n%H:%M")
        counts = np.arange(1, len(run_times) + 1)
        ax3.plot(range(len(run_times)), counts, color=PURPLE, marker="o", linewidth=2.2, markersize=5)
        step = max(1, len(run_times) // 5)
        ax3.set_xticks(range(0, len(run_times), step))
        ax3.set_xticklabels([dates.iloc[i] for i in range(0, len(run_times), step)], fontsize=9)
    ax3.set_ylabel("Cumulative agent runs")
    ax3.set_xlabel("Run time")
    full_box(ax3)
    panel_label(ax3, "c")

    model_counts = Counter(m.get("model", "unknown") for m in assistant)
    offline_counts = Counter("offline" if m.get("offline") else "online" for m in assistant)
    rows = [("assistant messages", len(assistant)), ("online", offline_counts.get("online", 0)), ("offline fallback", offline_counts.get("offline", 0)), ("models used", len(model_counts))]
    ax4.barh([r[0] for r in rows], [r[1] for r in rows], color=[BLUE, GREEN, RED, GRAY], edgecolor="black", linewidth=0.9)
    ax4.set_xlabel("Count")
    full_box(ax4)
    panel_label(ax4, "d")

    save(fig, "fig12_llm_response_evaluation.png")
    return {
        "figure": "fig12_llm_response_evaluation",
        "agent_runs": len(agent_runs),
        "assistant_messages": len(assistant),
        "offline_assistant_messages": offline_counts.get("offline", 0),
    }


def fig13_model_performance_summary() -> dict:
    metrics = pd.read_csv(ROOT / "outputs/benchmark/baseline_metrics.csv")
    preds = pd.read_csv(ROOT / "outputs/benchmark/test_predictions.csv")

    fig = plt.figure(figsize=(10, 7.6), dpi=DPI)
    gs = fig.add_gridspec(2, 2, hspace=0.48, wspace=0.42)
    ax1 = fig.add_subplot(gs[0, 0])
    ax2 = fig.add_subplot(gs[0, 1])
    ax3 = fig.add_subplot(gs[1, 0])
    ax4 = fig.add_subplot(gs[1, 1])

    raw = metrics[metrics["variant"] == "raw"]
    selected = ["random_forest", "persistence", "threshold_rules", "logistic_regression", "seer_graph_lite"]
    for model, color, marker in zip(selected, [GREEN, BLUE, ORANGE, PURPLE, RED], ["o", "s", "^", "D", "v"]):
        rows = raw[raw["model"] == model].sort_values("horizon_days")
        ax1.plot(rows["horizon_days"], rows["auroc"], marker=marker, color=color, linewidth=2.2, markersize=6, label=label_model(model))
    ax1.set_xlabel("Forecast horizon (days)")
    ax1.set_ylabel("AUROC")
    ax1.set_xticks([1, 3, 7])
    ax1.set_ylim(0.45, 1.02)
    ax1.legend(loc="lower right", fontsize=9)
    full_box(ax1)
    panel_label(ax1, "a")

    h7 = raw[(raw["horizon_days"] == 7) & (raw["model"].isin(selected))].copy().sort_values("f1", ascending=False)
    ax2.bar(np.arange(len(h7)), h7["f1"], color=[GREEN if m == "random_forest" else BLUE if m == "persistence" else ORANGE if m == "threshold_rules" else PURPLE if m == "logistic_regression" else RED for m in h7["model"]], edgecolor="black", linewidth=0.9)
    ax2.set_xticks(np.arange(len(h7)))
    ax2.set_xticklabels([label_model(m) for m in h7["model"]], rotation=25, ha="right", fontsize=10)
    ax2.set_ylabel("F1 score")
    ax2.set_ylim(0, 1.0)
    full_box(ax2)
    panel_label(ax2, "b")

    h7_preds = preds[preds["horizon_days"] == 7]
    for model, color, marker in [("random_forest", GREEN, "o"), ("threshold_rules", ORANGE, "^"), ("seer_graph_lite", RED, "s")]:
        positive = h7_preds[h7_preds["y_true"] == 1][model]
        negative = h7_preds[h7_preds["y_true"] == 0][model]
        ax3.scatter(np.full(len(negative), selected.index(model) - 0.09), negative, color=color, alpha=0.28, s=20, edgecolors="none")
        ax3.scatter(np.full(len(positive), selected.index(model) + 0.09), positive, color=color, alpha=0.85, s=36, edgecolors="black", linewidths=0.4)
    ax3.set_xticks([selected.index(m) for m in ["random_forest", "threshold_rules", "seer_graph_lite"]])
    ax3.set_xticklabels([label_model(m) for m in ["random_forest", "threshold_rules", "seer_graph_lite"]], rotation=20, ha="right", fontsize=10)
    ax3.set_ylabel("Predicted probability")
    ax3.set_ylim(-0.03, 1.03)
    full_box(ax3)
    panel_label(ax3, "c")

    corr_cols = ["threshold_rules", "persistence", "report_text_proxy", "logistic_regression", "random_forest", "temporal_mlp", "spatiotemporal_gnn_proxy", "seer_graph_lite"]
    corr = h7_preds[corr_cols].corr().to_numpy()
    im = ax4.imshow(corr, cmap="RdBu_r", vmin=-1, vmax=1, aspect="auto")
    ax4.set_xticks(np.arange(len(corr_cols)))
    ax4.set_xticklabels([label_model(c).replace(" ", "\n") for c in corr_cols], rotation=45, ha="right", fontsize=8)
    ax4.set_yticks(np.arange(len(corr_cols)))
    ax4.set_yticklabels([label_model(c) for c in corr_cols], fontsize=8)
    cbar = fig.colorbar(im, ax=ax4, fraction=0.045, pad=0.025, extend="both")
    cbar.set_label("Correlation")
    full_box(ax4)
    panel_label(ax4, "d")

    save(fig, "fig13_model_performance_summary.png")
    return {"figure": "fig13_model_performance_summary", "models": len(corr_cols), "prediction_rows": int(len(preds))}


def main() -> None:
    setup()
    summaries = [
        fig07_forecasting_results(),
        fig08_calibration_ablation(),
        fig09_grounding_cases(),
        fig12_llm_response_evaluation(),
        fig13_model_performance_summary(),
    ]
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    out = {
        "generatedAt": datetime.now(UTC).isoformat().replace("+00:00", "Z"),
        "figures": summaries,
        "boundary": "Repository-snapshot pilot figures. They validate the evaluation and visualization pipeline but are not final multi-year hindcast evidence.",
    }
    (OUT_DIR / "publication_grade_results_figure_summary.json").write_text(json.dumps(out, indent=2), encoding="utf-8")
    print(json.dumps(out, indent=2))


if __name__ == "__main__":
    main()
