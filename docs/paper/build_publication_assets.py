from __future__ import annotations

import json
import math
import re
import textwrap
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from docx import Document
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor
from matplotlib import patches


ROOT = Path(__file__).resolve().parents[2]
FIG_DIR = ROOT / "docs" / "paper" / "figures"
OUT_DIR = ROOT / "output" / "doc"
TMP_DIR = ROOT / "tmp" / "docs"

FONT_SIZE = 14
FIG_DPI = 300
BLUE = "#1f77b4"
RED = "#d62728"
GREEN = "#2ca02c"
ORANGE = "#ff7f0e"
PURPLE = "#9467bd"
CYAN = "#17becf"
GRAY = "#6b6b6b"
DARK = "#1b2a34"


FIGURES = [
    {
        "id": "Figure 1",
        "path": FIG_DIR / "fig01_seer_graph_architecture.png",
        "caption": (
            "Figure 1. SEER-Graph architecture. Multimodal climate, hazard, hydrology, air-quality and report "
            "streams are normalized into event memory, linked through a heterogeneous threat graph, enriched "
            "with physically motivated diagnostics, decoded into 1/3/7-day impact-forecast outputs and translated "
            "into source-grounded bilingual briefings for the Climate Command Center deployment. Calibration and "
            "forecast skill must be demonstrated in the completed hindcast."
        ),
        "insert_after": "## Graphical Abstract Concept",
    },
    {
        "id": "Figure 2",
        "path": FIG_DIR / "fig02_live_deployment_snapshot.png",
        "caption": (
            "Figure 2. Live deployment snapshot derived from the local repository data. Panels summarize event "
            "domains, source contributions, knowledge-graph node types, impact-pressure indices and repository "
            "uncertainty-band fields. This figure demonstrates deployment state and schema richness; it is not a historical "
            "forecast-skill result."
        ),
        "insert_after": "## 3.2 Deployment Layer and Snapshot Boundary",
    },
    {
        "id": "Figure 3",
        "path": FIG_DIR / "fig03_benchmark_design.png",
        "caption": (
            "Figure 3. CLIMATE-OPS-BENCH design. The benchmark combines source-domain coverage, temporal "
            "train/validation/test splits, 1/3/7-day prediction tasks and a metric matrix covering discrimination, "
            "calibration, ranking, source grounding and usability."
        ),
        "insert_after": "## 4.2 Data Sources",
    },
    {
        "id": "Figure 4",
        "path": FIG_DIR / "fig04_physical_diagnostics.png",
        "caption": (
            "Figure 4. Physically motivated diagnostic layer used to define interpretable features before graph forecasting. "
            "The curves are model-design functions for heat, hydrology, air-quality and compound pressure; "
            "their parameters must be fitted or validated in the historical hindcast experiments before "
            "publication as performance evidence."
        ),
        "insert_after": "## 5.2 Physically Motivated Diagnostic Layer",
    },
    {
        "id": "Figure 5",
        "path": FIG_DIR / "fig05_agent_insight_layer.png",
        "caption": (
            "Figure 5. Source-grounded agent and insight layer from the live repository snapshot. Panels show "
            "agent evidence volume by domain, public and academic action availability, source agreement versus "
            "insight score and a planned source-grounding annotation schema."
        ),
        "insert_after": "## 5.5 LLM and Agent Layer",
    },
    {
        "id": "Figure 6",
        "path": FIG_DIR / "fig06_reproducibility_package.png",
        "caption": (
            "Figure 6. Reproducibility package and paper-readiness map. The workflow separates schema freezing, "
            "historical ingestion, split generation, baseline training, SEER-Graph training, calibration, "
            "source-grounding evaluation and deployment reporting. The readiness panel is derived from current "
            "repository file availability and separates present prototype assets from experiments still needed "
            "before journal submission."
        ),
        "insert_after": "## 9. Reproducibility Package",
    },
    {
        "id": "Figure 7",
        "path": FIG_DIR / "fig07_pilot_forecasting_results.png",
        "caption": (
            "Figure 7. Repository-snapshot pilot forecasting results. The pilot benchmark uses the current "
            "Climate Command Center event memory to exercise the full evaluation stack. The result is useful "
            "as a reproducibility smoke test, not as final multi-year forecast evidence."
        ),
        "insert_after": "## 7.1 Pilot Forecasting Results",
    },
    {
        "id": "Figure 8",
        "path": FIG_DIR / "fig08_pilot_calibration_ablation.png",
        "caption": (
            "Figure 8. Repository-snapshot pilot calibration and ablation analysis. Calibration and feature-removal "
            "results show that graph features are not yet consistently beneficial in the pilot snapshot, motivating "
            "the planned multi-year hindcast and cleaner graph construction."
        ),
        "insert_after": "## 7.2 Pilot Calibration and Ablation Results",
    },
    {
        "id": "Figure 9",
        "path": FIG_DIR / "fig09_pilot_grounding_cases.png",
        "caption": (
            "Figure 9. Repository-snapshot pilot source-grounding and case-study diagnostics. Weak automatic "
            "annotations test the evaluation pipeline and identify candidate case-study domains; final publication "
            "claims require human or expert-checked annotations."
        ),
        "insert_after": "## 7.3 Pilot Source-Grounding and Case Studies",
    },
]


def setup_matplotlib() -> None:
    plt.rcParams.update(
        {
            "font.family": "DejaVu Serif",
            "mathtext.fontset": "dejavuserif",
            "font.size": FONT_SIZE,
            "axes.labelsize": FONT_SIZE,
            "xtick.labelsize": FONT_SIZE,
            "ytick.labelsize": FONT_SIZE,
            "legend.fontsize": FONT_SIZE,
            "axes.linewidth": 1.2,
            "figure.dpi": FIG_DPI,
            "savefig.dpi": FIG_DPI,
            "pdf.fonttype": 42,
            "ps.fonttype": 42,
            "axes.grid": False,
            "legend.frameon": False,
        }
    )


def load_json(relative: str, required_keys: tuple[str, ...] = ()):
    path = ROOT / relative
    if not path.exists():
        raise FileNotFoundError(f"Required repository data file is missing: {relative}")
    data = json.loads(path.read_text(encoding="utf-8"))
    missing = [key for key in required_keys if not data.get(key)]
    if missing:
        raise ValueError(f"Required repository data field(s) missing or empty in {relative}: {', '.join(missing)}")
    return data


def save_figure(fig: plt.Figure, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(path, dpi=FIG_DPI, facecolor="white", bbox_inches="tight", pad_inches=0.05)
    fig.savefig(path.with_suffix(".pdf"), dpi=FIG_DPI, facecolor="white", bbox_inches="tight", pad_inches=0.05)
    plt.close(fig)


def full_box(ax) -> None:
    ax.grid(False)
    for spine in ax.spines.values():
        spine.set_visible(True)
        spine.set_linewidth(1.2)
        spine.set_color("black")
    ax.tick_params(direction="out", length=4, width=1.0, colors="black")


def panel_label(ax, label: str) -> None:
    ax.text(-0.14, 1.06, label, transform=ax.transAxes, fontsize=FONT_SIZE, va="bottom", ha="left")


def style_colorbar(cbar, label: str, ticks: list[float] | None = None) -> None:
    cbar.ax.set_title("")
    cbar.set_label(label, fontsize=FONT_SIZE - 2, labelpad=7)
    if ticks is not None:
        cbar.set_ticks(ticks)
    cbar.ax.tick_params(labelsize=FONT_SIZE, length=3.5, width=1.0)
    cbar.outline.set_linewidth(1.0)
    cbar.outline.set_edgecolor("black")


def wrap_labels(labels, width=16):
    return ["\n".join(textwrap.wrap(str(label), width=width)) for label in labels]


def short_source(label: str) -> str:
    text = str(label or "unknown")
    replacements = {
        "NOAA / NWS": "NOAA/NWS",
        "Open-Meteo / GloFAS": "Open-Meteo\nGloFAS",
        "Open-Meteo / GloFAS pattern scan": "GloFAS\nscan",
        "Open-Meteo Air Quality": "Open-Meteo\nAir quality",
        "Open-Meteo Air Quality pattern scan": "Air-quality\nscan",
        "Open-Meteo Historical / Polar claim check": "Polar\nclaim check",
        "Reported Antarctic station observation": "Antarctic\nstation",
    }
    return replacements.get(text, text.replace(" / ", "/"))


def compact_counts(counter: Counter, top_n: int):
    items = counter.most_common()
    top = items[:top_n]
    other = sum(v for _, v in items[top_n:])
    if other:
        top.append(("Other", other))
    return top


def level_color(level: str) -> str:
    value = (level or "").lower()
    if "red" in value:
        return RED
    if "orange" in value:
        return ORANGE
    if "yellow" in value:
        return "#c49c00"
    if "green" in value:
        return GREEN
    return GRAY


def fig01_architecture() -> None:
    fig, ax = plt.subplots(figsize=(10, 7.4), dpi=FIG_DPI)
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 9.0)
    ax.set_xticks([])
    ax.set_yticks([])
    full_box(ax)

    boxes = [
        (0.65, 7.45, 8.7, 0.96, "Data streams\nERA5, GloFAS, EONET, GDACS, USGS, IBTrACS\nOpenAQ, EM-DAT and reports"),
        (0.65, 6.25, 8.7, 0.96, "Event memory\nsource, timestamp, region, grid cell, domain, level\nuncertainty and URL"),
        (0.65, 5.05, 8.7, 0.96, "Threat graph\nsource, event, hazard, anomaly and claim\nregion, impact and evidence"),
        (0.65, 3.85, 8.7, 0.96, "Physically motivated diagnostics\nheat, hydrology, air quality, storm and fire\ncompound infrastructure pressure"),
        (0.65, 2.65, 8.7, 0.96, "Temporal graph forecasting\ntyped message passing and 1/3/7-day horizon decoders"),
        (0.65, 1.45, 8.7, 0.96, "Calibration and uncertainty\nBrier score, ECE, reliability curves, uncertainty bands"),
        (0.65, 0.25, 8.7, 0.96, "Source-grounded bilingual outputs\npublic guidance, academic diagnostics\nweb and mobile deployment"),
    ]

    colors = ["#dceef7", "#e4f3e4", "#f3ead8", "#f8e3de", "#e3ecfa", "#f4f0d6", "#e8f4f4"]
    for (x, y, w, h, text), color in zip(boxes, colors):
        rect = patches.Rectangle((x, y), w, h, linewidth=1.2, edgecolor="black", facecolor=color)
        ax.add_patch(rect)
        ax.text(x + w / 2, y + h / 2, text, ha="center", va="center", fontsize=13)

    for current, next_box in zip(boxes[:-1], boxes[1:]):
        _, y_current, _, _, _ = current
        _, y_next, _, h_next, _ = next_box
        ax.annotate(
            "",
            xy=(5.0, y_next + h_next + 0.03),
            xytext=(5.0, y_current - 0.03),
            arrowprops=dict(arrowstyle="->", linewidth=1.4, color=DARK),
        )

    save_figure(fig, FIG_DIR / "fig01_seer_graph_architecture.png")


def fig02_deployment_snapshot(event_store, graph, insights) -> None:
    events = event_store.get("events", [])
    nodes = graph.get("nodes", [])
    vectors = event_store.get("impact_vectors", []) or insights.get("insights", [])

    domain_counts = Counter(e.get("domain", "unknown") for e in events)
    source_counts = Counter(e.get("sourceName") or e.get("sourceId", "unknown") for e in events)
    node_counts = Counter(n.get("type", "unknown") for n in nodes)

    fig, axes = plt.subplots(2, 2, figsize=(10, 8.2), dpi=FIG_DPI)
    fig.subplots_adjust(left=0.12, right=0.96, bottom=0.09, top=0.96, wspace=0.46, hspace=0.44)

    ax = axes[0, 0]
    items = domain_counts.most_common()
    labels = [k for k, _ in items]
    vals = [v for _, v in items]
    ypos = np.arange(len(labels))
    ax.barh(ypos, vals, color=BLUE, edgecolor="black", linewidth=0.8)
    ax.set_yticks(ypos, wrap_labels(labels, 12))
    ax.invert_yaxis()
    ax.set_xlabel("Event count (n)")
    ax.set_ylabel("Domain")
    full_box(ax)
    panel_label(ax, "a")

    ax = axes[0, 1]
    items = compact_counts(source_counts, 5)
    labels = [short_source(k) for k, _ in items]
    vals = [v for _, v in items]
    ypos = np.arange(len(labels))
    ax.barh(ypos, vals, color=GREEN, edgecolor="black", linewidth=0.8)
    ax.set_yticks(ypos, wrap_labels(labels, 13))
    ax.invert_yaxis()
    ax.set_xlabel("Event count (n)")
    ax.set_ylabel("Source")
    full_box(ax)
    panel_label(ax, "b")

    ax = axes[1, 0]
    items = node_counts.most_common()
    labels = [k.replace("_", " ") for k, _ in items]
    vals = [v for _, v in items]
    ypos = np.arange(len(labels))
    ax.barh(ypos, vals, color=PURPLE, edgecolor="black", linewidth=0.8)
    ax.set_yticks(ypos, wrap_labels(labels, 12))
    ax.invert_yaxis()
    ax.set_xlabel("Node count (n)")
    ax.set_ylabel("Node type")
    full_box(ax)
    panel_label(ax, "c")

    ax = axes[1, 1]
    clean_vectors = []
    for item in vectors:
        domain = item.get("domain", "unknown")
        pressure = item.get("pressure", item.get("score", 0))
        band = item.get("uncertaintyBand") or {}
        low = high = None
        if "low" in band and "high" in band:
            low = max(0, min(100, float(band["low"]) * 100))
            high = max(0, min(100, float(band["high"]) * 100))
        clean_vectors.append((domain, float(pressure), low, high, item.get("level", "")))
    clean_vectors = sorted(clean_vectors, key=lambda x: x[1], reverse=True)[:8]
    labels = [x[0] for x in clean_vectors]
    vals = np.array([x[1] for x in clean_vectors])
    ypos = np.arange(len(labels))
    colors = [level_color(x[4]) for x in clean_vectors]
    ax.barh(ypos, vals, color=colors, edgecolor="black", linewidth=0.8, alpha=0.82)
    for y, item in zip(ypos, clean_vectors):
        low, high = item[2], item[3]
        if low is None or high is None:
            continue
        left, right = sorted((low, high))
        ax.hlines(y, left, right, color="black", linewidth=1.2, zorder=4)
        ax.plot([left, right], [y, y], linestyle="none", marker="|", color="black", markersize=9, zorder=5)
    ax.set_xlim(0, 105)
    ax.set_yticks(ypos, wrap_labels(labels, 12))
    ax.invert_yaxis()
    ax.set_xlabel("Pressure index (0-100)")
    ax.set_ylabel("Impact domain")
    full_box(ax)
    panel_label(ax, "d")

    save_figure(fig, FIG_DIR / "fig02_live_deployment_snapshot.png")


def fig03_benchmark_design() -> None:
    domains = ["Heat", "Hydrology", "Air", "Storm", "Fire", "Geo", "Compound"]
    sources = ["ERA5", "GloFAS", "GDACS", "EONET", "USGS", "IBTrACS", "OpenAQ", "EM-DAT", "Event store"]
    coverage = np.array(
        [
            [1.0, 0.4, 0.4, 0.6, 0.2, 0.5, 0.3],
            [0.2, 1.0, 0.3, 0.1, 0.1, 0.1, 0.4],
            [0.4, 0.5, 0.8, 0.7, 0.2, 0.6, 0.8],
            [0.3, 0.4, 0.8, 0.5, 0.2, 0.7, 0.8],
            [0.1, 0.1, 0.1, 0.1, 1.0, 0.1, 0.2],
            [0.3, 0.2, 0.4, 0.9, 0.2, 1.0, 0.6],
            [0.1, 0.1, 0.1, 0.2, 0.1, 0.2, 0.5],
            [0.3, 0.4, 0.5, 0.6, 0.3, 0.3, 0.8],
            [0.7, 0.7, 0.7, 0.7, 0.7, 0.7, 1.0],
        ]
    )

    fig, axes = plt.subplots(2, 2, figsize=(10, 8.2), dpi=FIG_DPI)
    fig.subplots_adjust(left=0.12, right=0.96, bottom=0.11, top=0.96, wspace=0.50, hspace=0.47)

    ax = axes[0, 0]
    im = ax.imshow(coverage, cmap="YlGnBu", vmin=0, vmax=1, aspect="auto")
    ax.set_xticks(np.arange(len(domains)), domains, rotation=45, ha="right")
    ax.set_yticks(np.arange(len(sources)), sources)
    ax.set_xlabel("Impact domain")
    ax.set_ylabel("Data source")
    cbar = fig.colorbar(im, ax=ax, shrink=0.60, pad=0.03, extend="both")
    style_colorbar(cbar, "Coverage", ticks=[0, 0.5, 1])
    full_box(ax)
    panel_label(ax, "a")

    ax = axes[0, 1]
    split_rows = [("Train", 2015, 2022, BLUE), ("Validation", 2023, 2023, ORANGE), ("Test", 2024, 2025, GREEN), ("Online", 2026, 2026, PURPLE)]
    for i, (label, start, end, color) in enumerate(split_rows):
        ax.broken_barh([(start, end - start + 1)], (i - 0.33, 0.66), facecolors=color, edgecolors="black", linewidth=0.8)
    ax.set_xlim(2014.7, 2026.8)
    ax.set_ylim(-0.8, len(split_rows) - 0.2)
    ax.set_yticks(range(len(split_rows)), [x[0] for x in split_rows])
    ax.set_xticks([2015, 2018, 2021, 2024, 2026])
    ax.set_xlabel("Calendar year")
    ax.set_ylabel("Protocol split")
    full_box(ax)
    panel_label(ax, "b")

    ax = axes[1, 0]
    tasks = ["Anomaly", "Impact", "Ranking", "Briefing"]
    horizons = ["t", "+1 d", "+3 d", "+7 d"]
    task_matrix = np.array([[1.0, 0.0, 0.0, 0.0], [0.0, 1.0, 1.0, 1.0], [0.0, 1.0, 1.0, 1.0], [1.0, 0.7, 0.7, 0.7]])
    im = ax.imshow(task_matrix, cmap="PuBuGn", vmin=0, vmax=1, aspect="auto")
    ax.set_xticks(np.arange(len(horizons)), horizons)
    ax.set_yticks(np.arange(len(tasks)), tasks)
    ax.set_xlabel("Prediction horizon")
    ax.set_ylabel("Task")
    cbar = fig.colorbar(im, ax=ax, shrink=0.60, pad=0.03, extend="both")
    style_colorbar(cbar, "Task use", ticks=[0, 0.5, 1])
    full_box(ax)
    panel_label(ax, "c")

    ax = axes[1, 1]
    metrics = ["AUROC", "AUPRC", "Brier", "ECE", "Lead", "Ground"]
    models = ["Rules", "Climatology", "Persistence", "XGBoost", "TFT", "GNN", "SEER"]
    metric_matrix = np.array(
        [
            [1, 1, 0.5, 0.2, 1, 0],
            [1, 1, 1, 0.6, 0.5, 0],
            [1, 1, 1, 0.6, 1, 0],
            [1, 1, 1, 1, 1, 0],
            [1, 1, 1, 1, 1, 0],
            [1, 1, 1, 1, 1, 0.4],
            [1, 1, 1, 1, 1, 1],
        ]
    )
    im = ax.imshow(metric_matrix, cmap="OrRd", vmin=0, vmax=1, aspect="auto")
    ax.set_xticks(np.arange(len(metrics)), metrics, rotation=45, ha="right")
    ax.set_yticks(np.arange(len(models)), models)
    ax.set_xlabel("Metric family")
    ax.set_ylabel("")
    cbar = fig.colorbar(im, ax=ax, shrink=0.60, pad=0.03, extend="both")
    style_colorbar(cbar, "Required", ticks=[0, 0.5, 1])
    full_box(ax)
    panel_label(ax, "d")

    save_figure(fig, FIG_DIR / "fig03_benchmark_design.png")


def sigmoid(x, center, scale):
    return 100 / (1 + np.exp(-(x - center) / scale))


def fig04_physical_diagnostics() -> None:
    fig, axes = plt.subplots(2, 2, figsize=(10, 8.0), dpi=FIG_DPI)
    fig.subplots_adjust(left=0.11, right=0.96, bottom=0.10, top=0.96, wspace=0.42, hspace=0.40)

    ax = axes[0, 0]
    x = np.linspace(-2, 12, 120)
    y = sigmoid(x, 4.5, 1.5)
    ax.plot(x, y, color=RED, linewidth=2.2)
    ax.set_xlabel("Apparent-temperature anomaly (degC)")
    ax.set_ylabel("Heat pressure index (0-100)")
    ax.set_xlim(-2, 12)
    ax.set_ylim(0, 105)
    full_box(ax)
    panel_label(ax, "a")

    ax = axes[0, 1]
    x = np.linspace(0.5, 4.0, 120)
    y = 100 * (1 - np.exp(-1.05 * np.maximum(0, x - 1.0)))
    ax.plot(x, y, color=BLUE, linewidth=2.2)
    ax.set_xlabel("Discharge anomaly ratio (Q/Qclim)")
    ax.set_ylabel("Hydrology pressure index (0-100)")
    ax.set_xlim(0.5, 4.0)
    ax.set_ylim(0, 105)
    full_box(ax)
    panel_label(ax, "b")

    ax = axes[1, 0]
    x = np.linspace(0, 160, 120)
    for persistence, color, marker in [(1, GRAY, None), (3, ORANGE, None), (7, PURPLE, None)]:
        y = 100 * (1 - np.exp(-(x / 55) * math.sqrt(persistence)))
        ax.plot(x, y, color=color, linewidth=2.0, label=f"{persistence} day")
    ax.set_xlabel(r"PM$_{2.5}$ concentration ($\mu$g m$^{-3}$)")
    ax.set_ylabel("Air-quality burden index (0-100)")
    ax.set_xlim(0, 160)
    ax.set_ylim(0, 105)
    ax.legend(frameon=False, loc="lower right")
    full_box(ax)
    panel_label(ax, "c")

    ax = axes[1, 1]
    heat = np.linspace(0, 100, 80)
    hydro = np.linspace(0, 100, 80)
    H, Q = np.meshgrid(heat, hydro)
    compound = 100 * (1 - (1 - H / 100) * (1 - Q / 100))
    im = ax.contourf(H, Q, compound, levels=np.linspace(0, 100, 13), cmap="viridis", extend="both")
    ax.contour(H, Q, compound, levels=[25, 50, 75], colors="black", linewidths=0.8)
    ax.set_xlabel("Heat pressure index (0-100)")
    ax.set_ylabel("Hydrology pressure index (0-100)")
    cbar = fig.colorbar(im, ax=ax, shrink=0.60, pad=0.035, extend="both")
    style_colorbar(cbar, "Compound pressure", ticks=[0, 50, 100])
    full_box(ax)
    panel_label(ax, "d")

    save_figure(fig, FIG_DIR / "fig04_physical_diagnostics.png")


def fig05_agent_insight_layer(insights) -> None:
    rows = insights.get("insights", [])
    fig, axes = plt.subplots(2, 2, figsize=(10, 8.0), dpi=FIG_DPI)
    fig.subplots_adjust(left=0.12, right=0.98, bottom=0.10, top=0.96, wspace=0.55, hspace=0.42)

    ax = axes[0, 0]
    labels = [x.get("domain", "unknown") for x in rows]
    evidence = [len(x.get("agentEvidence") or []) for x in rows]
    ypos = np.arange(len(labels))
    ax.barh(ypos, evidence, color=CYAN, edgecolor="black", linewidth=0.8)
    ax.set_yticks(ypos, wrap_labels(labels, 12))
    ax.invert_yaxis()
    ax.set_xlabel("Evidence snippets (n)")
    ax.set_ylabel("Domain")
    full_box(ax)
    panel_label(ax, "a")

    ax = axes[0, 1]
    public_actions = [len(x.get("commonActions") or []) for x in rows]
    academic_actions = [len(x.get("academicActions") or []) for x in rows]
    ypos = np.arange(len(labels))
    height = 0.36
    ax.barh(ypos - height / 2, public_actions, height, color=GREEN, edgecolor="black", linewidth=0.8, label="Public")
    ax.barh(ypos + height / 2, academic_actions, height, color=PURPLE, edgecolor="black", linewidth=0.8, label="Academic")
    ax.set_yticks(ypos, wrap_labels(labels, 12))
    ax.invert_yaxis()
    ax.set_xlabel("Action count (n)")
    ax.set_ylabel("Domain")
    ax.legend(frameon=False, loc="upper right")
    full_box(ax)
    panel_label(ax, "b")

    ax = axes[1, 0]
    agreement = np.array([float(x.get("sourceAgreement", 0)) for x in rows])
    score = np.array([float(x.get("score", 0)) for x in rows])
    sizes = 60 + 18 * np.array([len(x.get("agentEvidence") or []) for x in rows])
    scatter = ax.scatter(agreement, score, s=sizes, c=score, cmap="cividis", vmin=0, vmax=100, edgecolors="black", linewidths=0.8)
    for lab, xval, yval in zip(labels, agreement, score):
        ax.text(xval + 0.01, yval + 1.2, lab, fontsize=10)
    ax.set_xlabel("Source agreement (fraction)")
    ax.set_ylabel("Insight score (0-100)")
    ax.set_xlim(-0.04, 0.50)
    ax.set_ylim(0, 105)
    cbar = fig.colorbar(scatter, ax=ax, shrink=0.60, pad=0.03, extend="both")
    style_colorbar(cbar, "Insight score", ticks=[0, 50, 100])
    full_box(ax)
    panel_label(ax, "c")

    ax = axes[1, 1]
    categories = ["Supported", "Partial", "Contradicted", "Unsupported"]
    languages = ["English", "Chinese"]
    matrix = np.array([[1.0, 0.8, 0.7, 1.0], [1.0, 0.8, 0.7, 1.0]])
    im = ax.imshow(matrix, cmap="Greens", vmin=0, vmax=1, aspect="auto")
    ax.set_xticks(np.arange(len(categories)), wrap_labels(categories, 10), rotation=45, ha="right")
    ax.set_yticks(np.arange(len(languages)), languages)
    ax.set_xlabel("Claim annotation")
    ax.set_ylabel("Briefing language")
    cbar = fig.colorbar(im, ax=ax, shrink=0.60, pad=0.03, extend="both")
    style_colorbar(cbar, "Target", ticks=[0, 0.5, 1])
    full_box(ax)
    panel_label(ax, "d")

    save_figure(fig, FIG_DIR / "fig05_agent_insight_layer.png")


def path_has_content(relative: str) -> bool:
    path = ROOT / relative
    if path.is_file():
        return path.stat().st_size > 0
    if path.is_dir():
        return any(item.is_file() and item.stat().st_size > 0 for item in path.rglob("*"))
    return False


def fig06_reproducibility_package() -> None:
    fig, axes = plt.subplots(1, 2, figsize=(10, 6.2), dpi=FIG_DPI)
    fig.subplots_adjust(left=0.09, right=0.96, bottom=0.13, top=0.94, wspace=0.42)

    ax = axes[0]
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 9)
    ax.set_xticks([])
    ax.set_yticks([])
    full_box(ax)
    steps = [
        ("Freeze schema", 2.1, 7.65),
        ("Historical ingest", 2.1, 6.55),
        ("Fixed splits", 2.1, 5.45),
        ("Baselines", 2.1, 4.35),
        ("SEER-Graph", 2.1, 3.25),
        ("Calibration", 2.1, 2.15),
        ("Grounding eval", 2.1, 1.05),
    ]
    for label, x, y in steps:
        rect = patches.Rectangle((x, y), 5.8, 0.72, facecolor="#e8f0f6", edgecolor="black", linewidth=1.1)
        ax.add_patch(rect)
        ax.text(x + 2.9, y + 0.36, label, ha="center", va="center", fontsize=13)
    for _, x, y in steps[:-1]:
        ax.annotate("", xy=(5.0, y - 0.23), xytext=(5.0, y - 0.38), arrowprops=dict(arrowstyle="->", linewidth=1.2, color=DARK))
    ax.set_xlabel("Reproducibility workflow")
    panel_label(ax, "a")

    ax = axes[1]
    items = [
        ("Live event store", path_has_content("server/data/event-store.json")),
        ("Threat graph", path_has_content("server/data/knowledge-graph.json")),
        ("Insight layer", path_has_content("server/data/actionable-insights.json")),
        ("Paper draft", path_has_content("docs/paper/sustainable-energy-environment-q1-paper.md")),
        ("Historical benchmark", path_has_content("data/processed/climate_ops_bench_v0_1")),
        ("Baselines", path_has_content("outputs/baseline_results_sample.json")),
        ("Ablations", path_has_content("outputs/ablation_results.json")),
        ("Calibration", path_has_content("outputs/calibration_results.json")),
        ("Grounding eval", path_has_content("outputs/source_grounding_eval.json")),
    ]
    labels = [x[0] for x in items]
    vals = [int(x[1]) for x in items]
    colors = [GREEN if v else ORANGE for v in vals]
    ypos = np.arange(len(items))
    ax.barh(ypos, vals, color=colors, edgecolor="black", linewidth=0.8)
    ax.set_yticks(ypos, wrap_labels(labels, 14))
    ax.set_xlim(0, 1.05)
    ax.set_xticks([0, 1], ["Needed", "Present"])
    ax.set_xlabel("Current repository component status")
    ax.set_ylabel("Component")
    ax.invert_yaxis()
    full_box(ax)
    panel_label(ax, "b")

    save_figure(fig, FIG_DIR / "fig06_reproducibility_package.png")


def load_benchmark_table(name: str) -> pd.DataFrame:
    path = ROOT / "outputs" / "benchmark" / name
    if not path.exists():
        raise FileNotFoundError(f"Run benchmark/run_snapshot_benchmark.py before building publication assets: missing {path}")
    return pd.read_csv(path)


def fig07_pilot_forecasting_results() -> None:
    metrics = load_benchmark_table("baseline_metrics.csv")
    rows = metrics[(metrics["horizon_days"] == 7) & (metrics["variant"] == "isotonic")].copy()
    order = [
        "climatology",
        "persistence",
        "threshold_rules",
        "report_text_proxy",
        "logistic_regression",
        "random_forest",
        "temporal_mlp",
        "spatiotemporal_gnn_proxy",
        "seer_graph_lite",
    ]
    rows["model"] = pd.Categorical(rows["model"], categories=order, ordered=True)
    rows = rows.sort_values("model")
    short_names = {
        "climatology": "Clim.",
        "persistence": "Pers.",
        "threshold_rules": "Rules",
        "report_text_proxy": "Text",
        "logistic_regression": "Logit",
        "random_forest": "RF",
        "temporal_mlp": "MLP",
        "spatiotemporal_gnn_proxy": "ST-GNN",
        "seer_graph_lite": "SEER",
    }
    labels = [short_names.get(str(x), str(x)) for x in rows["model"]]

    fig, axes = plt.subplots(2, 2, figsize=(10, 8.0), dpi=FIG_DPI)
    fig.subplots_adjust(left=0.13, right=0.97, bottom=0.12, top=0.96, wspace=0.42, hspace=0.43)

    ax = axes[0, 0]
    ypos = np.arange(len(rows))
    ax.barh(ypos, rows["auprc"], color=BLUE, edgecolor="black", linewidth=0.8)
    ax.set_yticks(ypos, labels)
    ax.invert_yaxis()
    ax.set_xlabel("AUPRC")
    ax.set_ylabel("Model")
    ax.set_xlim(0, 1.02)
    full_box(ax)
    panel_label(ax, "a")

    ax = axes[0, 1]
    ax.barh(ypos, rows["brier"], color=ORANGE, edgecolor="black", linewidth=0.8)
    ax.set_yticks(ypos, labels)
    ax.invert_yaxis()
    ax.set_xlabel("Brier score")
    ax.set_ylabel("Model")
    full_box(ax)
    panel_label(ax, "b")

    ax = axes[1, 0]
    horizons = sorted(metrics["horizon_days"].unique())
    selected = metrics[(metrics["variant"] == "isotonic") & (metrics["model"].isin(["logistic_regression", "spatiotemporal_gnn_proxy", "seer_graph_lite"]))]
    for model, color, marker in [
        ("logistic_regression", BLUE, "o"),
        ("spatiotemporal_gnn_proxy", GREEN, "s"),
        ("seer_graph_lite", RED, "^"),
    ]:
        grp = selected[selected["model"] == model].sort_values("horizon_days")
        ax.plot(grp["horizon_days"], grp["auprc"], color=color, marker=marker, linewidth=2.0, markersize=7, label=short_names.get(model, model))
    ax.set_xlabel("Forecast horizon (days)")
    ax.set_ylabel("AUPRC")
    ax.set_xticks(horizons)
    ax.set_ylim(0.55, 0.86)
    ax.legend(frameon=False, fontsize=11, loc="lower right")
    full_box(ax)
    panel_label(ax, "c")

    ax = axes[1, 1]
    split_path = ROOT / "data" / "processed" / "climate_ops_bench_v0_1" / "split_manifest.json"
    split = json.loads(split_path.read_text(encoding="utf-8"))
    split_counts = split.get("counts", {})
    split_labels = ["train", "validation", "test"]
    split_vals = [split_counts.get(label, 0) for label in split_labels]
    ax.bar(split_labels, split_vals, color=[GRAY, PURPLE, CYAN], edgecolor="black", linewidth=0.8)
    ax.set_xlabel("Temporal split")
    ax.set_ylabel("Records (n)")
    full_box(ax)
    panel_label(ax, "d")

    save_figure(fig, FIG_DIR / "fig07_pilot_forecasting_results.png")


def reliability_points(y: np.ndarray, prob: np.ndarray, bins: int = 8) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    edges = np.linspace(0, 1, bins + 1)
    xs, ys, ns = [], [], []
    for lo, hi in zip(edges[:-1], edges[1:]):
        mask = (prob >= lo) & (prob < hi if hi < 1 else prob <= hi)
        if not np.any(mask):
            continue
        xs.append(float(np.mean(prob[mask])))
        ys.append(float(np.mean(y[mask])))
        ns.append(int(np.sum(mask)))
    return np.asarray(xs), np.asarray(ys), np.asarray(ns)


def fig08_pilot_calibration_ablation() -> None:
    predictions = load_benchmark_table("test_predictions.csv")
    calibration = load_benchmark_table("calibration_results.csv")
    ablations = load_benchmark_table("ablation_results.csv")
    metrics = load_benchmark_table("baseline_metrics.csv")

    fig, axes = plt.subplots(2, 2, figsize=(10, 8.0), dpi=FIG_DPI)
    fig.subplots_adjust(left=0.12, right=0.97, bottom=0.11, top=0.96, wspace=0.42, hspace=0.42)

    ax = axes[0, 0]
    subset = predictions[predictions["horizon_days"] == 7]
    y = subset["y_true"].to_numpy()
    for model, color, marker in [
        ("logistic_regression_calibrated", BLUE, "o"),
        ("spatiotemporal_gnn_proxy_calibrated", GREEN, "s"),
        ("seer_graph_lite_calibrated", RED, "^"),
    ]:
        if model not in subset:
            continue
        x, obs, ns = reliability_points(y, subset[model].to_numpy())
        ax.plot(x, obs, color=color, marker=marker, linewidth=2.0, markersize=7, label=model.replace("_calibrated", "").replace("_", " "))
    ax.plot([0, 1], [0, 1], color="black", linewidth=1.0, linestyle=":")
    ax.set_xlabel("Predicted probability")
    ax.set_ylabel("Observed frequency")
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.legend(frameon=False, fontsize=10, loc="upper left")
    full_box(ax)
    panel_label(ax, "a")

    ax = axes[0, 1]
    seer = calibration[calibration["model"] == "seer_graph_lite"].sort_values("horizon_days")
    width = 0.36
    x = np.arange(len(seer))
    ax.bar(x - width / 2, seer["raw_brier"], width, color=GRAY, edgecolor="black", linewidth=0.8, label="Raw")
    ax.bar(x + width / 2, seer["calibrated_brier"], width, color=ORANGE, edgecolor="black", linewidth=0.8, label="Isotonic")
    ax.set_xticks(x, [f"{int(h)} d" for h in seer["horizon_days"]])
    ax.set_xlabel("Forecast horizon")
    ax.set_ylabel("Brier score")
    ax.legend(frameon=False, loc="upper left", bbox_to_anchor=(0.0, 1.04), ncol=2, fontsize=10)
    full_box(ax)
    panel_label(ax, "b")

    ax = axes[1, 0]
    rows = ablations.copy()
    rows = rows[rows["variant"] != "full_seer_graph_lite"]
    labels = [v.replace("no_", "no ").replace("_", "\n") for v in rows["variant"]]
    y_pos = np.arange(len(rows))
    colors = [GREEN if v > 0 else RED for v in rows["delta_auprc"]]
    ax.barh(y_pos, rows["delta_auprc"], color=colors, edgecolor="black", linewidth=0.8)
    ax.axvline(0, color="black", linewidth=1.0)
    ax.set_yticks(y_pos, labels)
    ax.invert_yaxis()
    ax.set_xlabel(r"$\Delta$AUPRC vs full")
    ax.set_ylabel("Ablation")
    full_box(ax)
    panel_label(ax, "c")

    ax = axes[1, 1]
    rows = metrics[(metrics["variant"] == "isotonic") & (metrics["horizon_days"] == 7)]
    rows = rows[rows["model"].isin(["logistic_regression", "spatiotemporal_gnn_proxy", "seer_graph_lite", "threshold_rules"])]
    x = np.arange(len(rows))
    ax.bar(x - width / 2, rows["false_alarm_rate"], width, color=PURPLE, edgecolor="black", linewidth=0.8, label="False alarm")
    ax.bar(x + width / 2, rows["missed_event_rate"], width, color=CYAN, edgecolor="black", linewidth=0.8, label="Missed event")
    short_names = {
        "threshold_rules": "Rules",
        "logistic_regression": "Logit",
        "spatiotemporal_gnn_proxy": "ST-GNN",
        "seer_graph_lite": "SEER",
    }
    ax.set_xticks(x, [short_names.get(m, m) for m in rows["model"]], rotation=0)
    ax.set_xlabel("Model")
    ax.set_ylabel("Rate")
    ax.legend(frameon=False, loc="upper right")
    full_box(ax)
    panel_label(ax, "d")

    save_figure(fig, FIG_DIR / "fig08_pilot_calibration_ablation.png")


def fig09_pilot_grounding_cases() -> None:
    grounding = load_benchmark_table("source_grounding_eval.csv")
    cases = json.loads((ROOT / "outputs" / "benchmark" / "case_studies.json").read_text(encoding="utf-8"))
    system_names = {
        "llm_without_evidence_constraints": "LLM\n(no evidence)",
        "retrieval_only": "Retrieval",
        "seer_graph_agent": "SEER\nagent",
    }

    fig, axes = plt.subplots(2, 2, figsize=(10, 8.0), dpi=FIG_DPI)
    fig.subplots_adjust(left=0.12, right=0.97, bottom=0.12, top=0.96, wspace=0.42, hspace=0.42)

    ax = axes[0, 0]
    labels = [system_names.get(s, s.replace("_", "\n")) for s in grounding["system"]]
    x = np.arange(len(grounding))
    width = 0.36
    ax.bar(x - width / 2, grounding["supported_claim_rate"], width, color=GREEN, edgecolor="black", linewidth=0.8, label="Supported")
    ax.bar(x + width / 2, grounding["unsupported_claim_rate"], width, color=RED, edgecolor="black", linewidth=0.8, label="Unsupported")
    ax.set_xticks(x, labels)
    ax.set_ylabel("Claim fraction")
    ax.set_ylim(0, 1.05)
    ax.legend(frameon=False, loc="center right")
    full_box(ax)
    panel_label(ax, "a")

    ax = axes[0, 1]
    ax.bar(x, grounding["claims"], color=BLUE, edgecolor="black", linewidth=0.8)
    ax.set_xticks(x, labels)
    ax.set_ylabel("Annotated claims (n)")
    full_box(ax)
    panel_label(ax, "b")

    ax = axes[1, 0]
    case_labels = [c["domain"] for c in cases]
    y_pos = np.arange(len(cases))
    ax.barh(y_pos, [c["event_count"] for c in cases], color=ORANGE, edgecolor="black", linewidth=0.8, label="All")
    ax.barh(y_pos, [c["high_severity_events"] for c in cases], color=RED, edgecolor="black", linewidth=0.8, label="High")
    ax.set_yticks(y_pos, case_labels)
    ax.invert_yaxis()
    ax.set_xlabel("Events (n)")
    ax.set_ylabel("Case domain")
    ax.legend(frameon=False, loc="lower right")
    full_box(ax)
    panel_label(ax, "c")

    ax = axes[1, 1]
    heatmap = []
    for c in cases:
        row = []
        for h in ["1", "3", "7"]:
            row.append(c.get("horizon_probability_summary", {}).get(h, {}).get("mean_probability", math.nan))
        heatmap.append(row)
    im = ax.imshow(np.asarray(heatmap, dtype=float), cmap="YlOrRd", vmin=0, vmax=1, aspect="auto")
    ax.set_xticks(np.arange(3), ["1 d", "3 d", "7 d"])
    ax.set_yticks(np.arange(len(case_labels)), case_labels)
    ax.set_xlabel("Forecast horizon")
    ax.set_ylabel("Case domain")
    cbar = fig.colorbar(im, ax=ax, shrink=0.60, pad=0.03, extend="both")
    style_colorbar(cbar, "Mean probability", ticks=[0, 0.5, 1])
    full_box(ax)
    panel_label(ax, "d")

    save_figure(fig, FIG_DIR / "fig09_pilot_grounding_cases.png")


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    tc_pr.append(shd)


def set_repeat_table_header(row):
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tbl_header.set(qn("w:val"), "true")
    tr_pr.append(tbl_header)


def apply_doc_styles(doc: Document) -> None:
    section = doc.sections[0]
    section.top_margin = Inches(0.7)
    section.bottom_margin = Inches(0.7)
    section.left_margin = Inches(0.75)
    section.right_margin = Inches(0.75)

    normal = doc.styles["Normal"]
    normal.font.name = "DejaVu Serif"
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), "DejaVu Serif")
    normal.font.size = Pt(10.5)

    for name, size, color in [
        ("Title", 20, "0B1F33"),
        ("Heading 1", 15, "12324A"),
        ("Heading 2", 13, "1A4C66"),
        ("Heading 3", 11, "245B73"),
    ]:
        style = doc.styles[name]
        style.font.name = "DejaVu Serif"
        style._element.rPr.rFonts.set(qn("w:eastAsia"), "DejaVu Serif")
        style.font.size = Pt(size)
        style.font.color.rgb = RGBColor.from_string(color)
        style.font.bold = False

    if "Code Block" not in [s.name for s in doc.styles]:
        style = doc.styles.add_style("Code Block", 1)
        style.font.name = "Courier New"
        style._element.rPr.rFonts.set(qn("w:eastAsia"), "Courier New")
        style.font.size = Pt(8.5)
        style.font.color.rgb = RGBColor(30, 30, 30)


def add_hyperlink(paragraph, text, url):
    part = paragraph.part
    r_id = part.relate_to(
        url,
        "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink",
        is_external=True,
    )
    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), r_id)
    new_run = OxmlElement("w:r")
    r_pr = OxmlElement("w:rPr")
    color = OxmlElement("w:color")
    color.set(qn("w:val"), "0563C1")
    r_pr.append(color)
    underline = OxmlElement("w:u")
    underline.set(qn("w:val"), "single")
    r_pr.append(underline)
    new_run.append(r_pr)
    text_el = OxmlElement("w:t")
    text_el.text = text
    new_run.append(text_el)
    hyperlink.append(new_run)
    paragraph._p.append(hyperlink)


def add_inline_text(paragraph, text):
    url_re = re.compile(r"(https?://\S+)")
    marker_re = re.compile(r"(`[^`]+`|\*\*[^*]+\*\*)")
    pieces = marker_re.split(text)
    for piece in pieces:
        if not piece:
            continue
        if piece.startswith("`") and piece.endswith("`"):
            run = paragraph.add_run(piece[1:-1])
            run.font.name = "Courier New"
            run._element.rPr.rFonts.set(qn("w:eastAsia"), "Courier New")
            run.font.size = Pt(9)
            continue
        if piece.startswith("**") and piece.endswith("**"):
            run = paragraph.add_run(piece[2:-2])
            run.font.bold = False
            continue
        last = 0
        for m in url_re.finditer(piece):
            if m.start() > last:
                paragraph.add_run(piece[last : m.start()])
            raw = m.group(1)
            url = raw.rstrip(").,")
            suffix = raw[len(url) :]
            add_hyperlink(paragraph, url, url)
            if suffix:
                paragraph.add_run(suffix)
            last = m.end()
        if last < len(piece):
            paragraph.add_run(piece[last:])


def add_metadata_table(doc: Document, rows):
    table = doc.add_table(rows=0, cols=2)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = "Table Grid"
    for key, value in rows:
        cells = table.add_row().cells
        cells[0].text = key
        cells[1].text = value
        set_cell_shading(cells[0], "EAF4F8")
        for cell in cells:
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            for p in cell.paragraphs:
                for r in p.runs:
                    r.font.size = Pt(9)


def parse_markdown_table(lines, start):
    table_lines = []
    i = start
    while i < len(lines) and lines[i].strip().startswith("|") and lines[i].strip().endswith("|"):
        table_lines.append(lines[i].strip())
        i += 1
    rows = []
    for line in table_lines:
        cells = [c.strip() for c in line.strip("|").split("|")]
        if all(re.fullmatch(r":?-{3,}:?", c or "") for c in cells):
            continue
        rows.append(cells)
    return rows, i


def add_figure(doc: Document, figure):
    if not figure["path"].exists():
        return
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run()
    run.add_picture(str(figure["path"]), width=Inches(6.8))
    cap = doc.add_paragraph()
    cap.alignment = WD_ALIGN_PARAGRAPH.LEFT
    add_inline_text(cap, figure["caption"])


def add_markdown(doc: Document, markdown: str, figure_map: dict[str, dict] | None = None, title_override=None):
    figure_map = figure_map or {}
    lines = markdown.splitlines()
    i = 0
    in_code = False
    code_buf = []
    while i < len(lines):
        raw = lines[i]
        line = raw.strip()

        if line.startswith("```"):
            if in_code:
                for code_line in code_buf:
                    p = doc.add_paragraph(style="Code Block")
                    p.paragraph_format.left_indent = Inches(0.15)
                    p.add_run(code_line)
                code_buf = []
                in_code = False
            else:
                in_code = True
            i += 1
            continue

        if in_code:
            code_buf.append(raw)
            i += 1
            continue

        if not line:
            i += 1
            continue

        if line.startswith("|") and line.endswith("|"):
            rows, i = parse_markdown_table(lines, i)
            if rows:
                col_count = max(len(r) for r in rows)
                table = doc.add_table(rows=len(rows), cols=col_count)
                table.style = "Table Grid"
                table.alignment = WD_TABLE_ALIGNMENT.CENTER
                for r_idx, row in enumerate(rows):
                    if r_idx == 0:
                        set_repeat_table_header(table.rows[r_idx])
                    for c_idx in range(col_count):
                        cell = table.cell(r_idx, c_idx)
                        cell.text = row[c_idx] if c_idx < len(row) else ""
                        if r_idx == 0:
                            set_cell_shading(cell, "DDEEF5")
                        for p in cell.paragraphs:
                            for run in p.runs:
                                run.font.name = "DejaVu Serif"
                                run.font.size = Pt(8)
                                run.font.bold = False
                doc.add_paragraph()
            continue

        if line.startswith("#"):
            hashes = len(line) - len(line.lstrip("#"))
            text = line[hashes:].strip()
            original_heading = f"{'#' * hashes} {text}"
            if title_override and hashes == 1:
                text = title_override
            level = min(max(hashes, 1), 3)
            doc.add_heading(text, level=level)
            if original_heading in figure_map:
                add_figure(doc, figure_map[original_heading])
            i += 1
            continue

        if line.startswith("- "):
            p = doc.add_paragraph(style="List Bullet")
            add_inline_text(p, line[2:])
            i += 1
            continue

        number_match = re.match(r"^(\d+)\.\s+(.*)$", line)
        if number_match:
            p = doc.add_paragraph(style="List Number")
            add_inline_text(p, number_match.group(2))
            i += 1
            continue

        para_lines = [line]
        j = i + 1
        while j < len(lines):
            nxt = lines[j].strip()
            if (
                not nxt
                or nxt.startswith("#")
                or nxt.startswith("- ")
                or nxt.startswith("```")
                or (nxt.startswith("|") and nxt.endswith("|"))
                or re.match(r"^\d+\.\s+", nxt)
            ):
                break
            para_lines.append(nxt)
            j += 1
        p = doc.add_paragraph()
        add_inline_text(p, " ".join(para_lines))
        i = j


def add_figure_list(doc: Document):
    doc.add_heading("Figure Captions", level=1)
    for fig in FIGURES:
        p = doc.add_paragraph()
        add_inline_text(p, fig["caption"])


def build_docx() -> Path:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    doc = Document()
    apply_doc_styles(doc)

    title = "CLIMATE-OPS-BENCH and SEER-Graph for Reproducible Source-Grounded Climate-Impact Forecasting"
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(title)
    run.font.size = Pt(20)
    run.font.color.rgb = RGBColor(11, 31, 51)
    run.font.bold = False
    doc.add_paragraph()
    add_metadata_table(
        doc,
        [
            ("Document type", "Full paper draft with publication-style figures and appendices"),
            ("Primary target", "Sustainable Cities and Society"),
            ("Backup targets", "Sustainable Energy Technologies and Assessments; Energy and AI; Journal of Environmental Management"),
            ("Method", "CLIMATE-OPS-BENCH benchmark plus SEER-Graph reference method"),
            ("Figure style", "DejaVu Serif, 14 pt plotting text, no grid lines, full border boxes"),
            ("Prepared", datetime.now().strftime("%Y-%m-%d")),
        ],
    )

    figure_map = {fig["insert_after"]: fig for fig in FIGURES}
    main_md = (ROOT / "docs" / "paper" / "sustainable-energy-environment-q1-paper.md").read_text(encoding="utf-8")
    add_markdown(doc, main_md, figure_map=figure_map)
    add_figure_list(doc)

    architecture_md = (ROOT / "docs" / "paper" / "sustainable-energy-environment-architecture.md").read_text(encoding="utf-8")
    add_markdown(doc, architecture_md, title_override="Appendix A. SEER-Graph Architecture and Method Details")

    protocol_md = (ROOT / "docs" / "paper" / "hindcast-benchmark-protocol.md").read_text(encoding="utf-8")
    add_markdown(doc, protocol_md, title_override="Appendix B. CLIMATE-OPS-BENCH Hindcast Benchmark Protocol")

    revision_md = (ROOT / "docs" / "paper" / "manuscript-revision-brief.md").read_text(encoding="utf-8")
    add_markdown(doc, revision_md, title_override="Appendix C. Agent-Guided Manuscript Revision Brief")

    out = OUT_DIR / "sustainable-energy-environment-q1-paper.docx"
    doc.save(out)
    return out


def main() -> None:
    setup_matplotlib()
    FIG_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TMP_DIR.mkdir(parents=True, exist_ok=True)

    event_store = load_json("server/data/event-store.json", required_keys=("events", "impact_vectors"))
    graph = load_json("server/data/knowledge-graph.json", required_keys=("nodes",))
    insights = load_json("server/data/actionable-insights.json", required_keys=("insights",))

    fig01_architecture()
    fig02_deployment_snapshot(event_store, graph, insights)
    fig03_benchmark_design()
    fig04_physical_diagnostics()
    fig05_agent_insight_layer(insights)
    fig06_reproducibility_package()
    fig07_pilot_forecasting_results()
    fig08_pilot_calibration_ablation()
    fig09_pilot_grounding_cases()
    out = build_docx()
    print(out)
    for fig in FIGURES:
        print(fig["path"])


if __name__ == "__main__":
    main()
