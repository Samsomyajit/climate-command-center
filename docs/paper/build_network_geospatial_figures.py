from __future__ import annotations

import json
import math
from collections import Counter, defaultdict
from pathlib import Path

import matplotlib.pyplot as plt
import networkx as nx
import numpy as np


ROOT = Path(__file__).resolve().parents[2]
FIG_DIR = ROOT / "docs" / "paper" / "figures"
OUT_DIR = ROOT / "outputs" / "benchmark"
DPI = 300
FS = 14

PALETTE = {
    "threat": "#d95f02",
    "region": "#1b9e77",
    "anomaly": "#7570b3",
    "source": "#4d4d4d",
    "domain": "#e7298a",
    "city": "#66a61e",
    "rural_area": "#a6761d",
    "news": "#1f78b4",
    "region_diagnostic": "#17becf",
    "global_effect": "#b15928",
    "other": "#999999",
}

DOMAIN_COLORS = {
    "fire": "#d95f02",
    "hydrology": "#1f78b4",
    "heat": "#e31a1c",
    "geophysical": "#6a3d9a",
    "multi-hazard": "#2b2b2b",
    "drought": "#b15928",
    "air-quality": "#33a02c",
    "cryosphere": "#17becf",
    "storm": "#ff7f00",
    "unknown": "#999999",
}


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


def load_json(relative: str):
    return json.loads((ROOT / relative).read_text(encoding="utf-8"))


def save(fig: plt.Figure, name: str) -> None:
    FIG_DIR.mkdir(parents=True, exist_ok=True)
    path = FIG_DIR / name
    fig.savefig(path, dpi=DPI, facecolor="white", bbox_inches="tight", pad_inches=0.05)
    fig.savefig(path.with_suffix(".pdf"), dpi=DPI, facecolor="white", bbox_inches="tight", pad_inches=0.05)
    plt.close(fig)


def full_box(ax) -> None:
    ax.grid(False)
    for spine in ax.spines.values():
        spine.set_visible(True)
        spine.set_linewidth(1.2)
        spine.set_color("black")
    ax.tick_params(direction="out", length=4, width=1.0, colors="black")


def panel_label(ax, label: str) -> None:
    ax.text(-0.12, 1.05, label, transform=ax.transAxes, fontsize=FS, va="bottom", ha="left")


def short_label(text: str, max_len: int = 22) -> str:
    clean = str(text or "")
    return clean if len(clean) <= max_len else clean[: max_len - 1] + "."


def build_graph(graph_data: dict) -> nx.Graph:
    g = nx.Graph()
    for node in graph_data.get("nodes", []):
        g.add_node(
            node.get("id"),
            label=node.get("label") or node.get("id"),
            type=node.get("type") or "other",
            observations=node.get("observations") or 1,
        )
    for edge in graph_data.get("edges", []):
        source = edge.get("source")
        target = edge.get("target")
        if source in g and target in g:
            g.add_edge(source, target, type=edge.get("type") or "RELATED", observations=edge.get("observations") or 1)
    return g


def important_subgraph(g: nx.Graph, max_nodes: int = 115) -> nx.Graph:
    degree = dict(g.degree())
    keep = set()
    for node, attrs in g.nodes(data=True):
        if attrs.get("type") in {"domain", "source"}:
            keep.add(node)
    ranked = sorted(g.nodes, key=lambda node: (degree.get(node, 0), g.nodes[node].get("observations", 1)), reverse=True)
    keep.update(ranked[: max_nodes - len(keep)])
    return g.subgraph(keep).copy()


def edge_type_matrix(g: nx.Graph) -> tuple[list[str], list[str], np.ndarray]:
    node_types = [item for item, _ in Counter(nx.get_node_attributes(g, "type").values()).most_common(6)]
    edge_types = [item for item, _ in Counter(attrs.get("type", "RELATED") for _, _, attrs in g.edges(data=True)).most_common(6)]
    matrix = np.zeros((len(edge_types), len(node_types)), dtype=float)
    for u, v, attrs in g.edges(data=True):
        edge_type = attrs.get("type", "RELATED")
        if edge_type not in edge_types:
            continue
        for node in (u, v):
            node_type = g.nodes[node].get("type", "other")
            if node_type in node_types:
                matrix[edge_types.index(edge_type), node_types.index(node_type)] += 1
    return edge_types, node_types, matrix


def figure_network() -> dict:
    graph_data = load_json("server/data/knowledge-graph.json")
    g_all = build_graph(graph_data)
    g = important_subgraph(g_all)
    degrees = dict(g_all.degree())
    node_type_counts = Counter(nx.get_node_attributes(g_all, "type").values())
    edge_type_counts = Counter(attrs.get("type", "RELATED") for _, _, attrs in g_all.edges(data=True))

    fig = plt.figure(figsize=(10, 8.9), dpi=DPI)
    gs = fig.add_gridspec(2, 2, height_ratios=[1.18, 0.82], width_ratios=[1.12, 0.88], hspace=0.38, wspace=0.42)
    ax_net = fig.add_subplot(gs[0, :])
    ax_nodes = fig.add_subplot(gs[1, 0])
    ax_matrix = fig.add_subplot(gs[1, 1])

    pos = nx.spring_layout(g, seed=11, k=0.62, iterations=250, weight=None)
    edge_widths = [0.35 + 0.12 * math.log1p(attrs.get("observations", 1)) for _, _, attrs in g.edges(data=True)]
    nx.draw_networkx_edges(g, pos, ax=ax_net, width=edge_widths, edge_color="#9aa8b1", alpha=0.34)

    for node_type, color in PALETTE.items():
        nodes = [node for node, attrs in g.nodes(data=True) if attrs.get("type") == node_type]
        if not nodes:
            continue
        sizes = [28 + 13 * math.sqrt(max(1, degrees.get(node, 1))) for node in nodes]
        nx.draw_networkx_nodes(
            g,
            pos,
            nodelist=nodes,
            node_size=sizes,
            node_color=color,
            linewidths=0.55,
            edgecolors="white",
            alpha=0.92,
            ax=ax_net,
            label=node_type.replace("_", " "),
        )

    label_nodes = [
        node
        for node in sorted(g.nodes, key=lambda node: degrees.get(node, 0), reverse=True)
        if g.nodes[node].get("type") in {"source", "domain", "region"}
    ][:10]
    labels = {node: short_label(g.nodes[node].get("label", node), 16) for node in label_nodes}
    nx.draw_networkx_labels(g, pos, labels=labels, font_size=7.5, font_family="DejaVu Serif", ax=ax_net)
    ax_net.set_xticks([])
    ax_net.set_yticks([])
    full_box(ax_net)
    panel_label(ax_net, "a")
    ax_net.legend(loc="upper right", ncol=4, handletextpad=0.25, columnspacing=0.55, fontsize=9)

    top_nodes = node_type_counts.most_common(9)
    labels_nodes = [label.replace("_", "\n") for label, _ in top_nodes]
    vals_nodes = [value for _, value in top_nodes]
    colors_nodes = [PALETTE.get(label, PALETTE["other"]) for label, _ in top_nodes]
    ax_nodes.bar(range(len(vals_nodes)), vals_nodes, color=colors_nodes, edgecolor="black", linewidth=0.9)
    ax_nodes.set_ylabel("Nodes")
    ax_nodes.set_xticks(range(len(vals_nodes)))
    ax_nodes.set_xticklabels(labels_nodes, rotation=25, ha="right")
    full_box(ax_nodes)
    panel_label(ax_nodes, "b")

    edge_types, node_types, matrix = edge_type_matrix(g_all)
    im = ax_matrix.imshow(matrix, cmap="YlGnBu", aspect="auto")
    ax_matrix.set_xticks(range(len(node_types)))
    node_alias = {
        "threat": "threat",
        "region": "region",
        "anomaly": "anomaly",
        "source": "source",
        "city": "city",
        "domain": "domain",
    }
    edge_alias = {
        "HAS_DOMAIN": "has\ndomain",
        "OBSERVED": "observed",
        "LOCATED_IN": "located\nin",
        "AFFECTS_DOMAIN": "affects\ndomain",
        "DETECTED": "detected",
        "HAS_DIAGNOSTIC": "has\ndiagnostic",
    }
    ax_matrix.set_xticklabels([node_alias.get(label, label.replace("_", "\n")) for label in node_types], rotation=25, ha="right", fontsize=10)
    ax_matrix.set_yticks(range(len(edge_types)))
    ax_matrix.set_yticklabels([edge_alias.get(label, label.replace("_", "\n")) for label in edge_types], fontsize=10)
    for i in range(matrix.shape[0]):
        for j in range(matrix.shape[1]):
            if matrix[i, j] > 0:
                ax_matrix.text(j, i, str(int(matrix[i, j])), ha="center", va="center", fontsize=8)
    cbar = fig.colorbar(im, ax=ax_matrix, fraction=0.038, pad=0.02, extend="max")
    cbar.set_label("Incidence count")
    full_box(ax_matrix)
    panel_label(ax_matrix, "c")

    save(fig, "fig10_knowledge_graph_network.png")
    return {
        "nodes": g_all.number_of_nodes(),
        "edges": g_all.number_of_edges(),
        "subgraph_nodes": g.number_of_nodes(),
        "subgraph_edges": g.number_of_edges(),
        "top_node_types": node_type_counts.most_common(12),
        "top_edge_types": edge_type_counts.most_common(12),
    }


def geometry_rings(geometry: dict):
    if not geometry:
        return
    if geometry.get("type") == "Polygon":
        for ring in geometry.get("coordinates", []):
            yield ring
    elif geometry.get("type") == "MultiPolygon":
        for polygon in geometry.get("coordinates", []):
            for ring in polygon:
                yield ring


def plot_world(ax, countries: dict) -> None:
    for feature in countries.get("features", []):
        for ring in geometry_rings(feature.get("geometry")):
            if len(ring) < 2:
                continue
            arr = np.asarray(ring, dtype=float)
            jumps = np.where(np.abs(np.diff(arr[:, 0])) > 180)[0]
            start = 0
            for jump in list(jumps) + [len(arr) - 1]:
                seg = arr[start : jump + 1]
                if len(seg) > 1:
                    ax.plot(seg[:, 0], seg[:, 1], color="#d2d8d8", linewidth=0.28, zorder=1)
                start = jump + 1


def event_rank(event: dict) -> float:
    rank = event.get("rank")
    try:
        return float(rank)
    except Exception:
        level = str(event.get("level") or "").lower()
        if "red" in level:
            return 3
        if "orange" in level:
            return 2
        if "yellow" in level or "observed" in level:
            return 1
        return 0


def figure_geospatial() -> dict:
    countries = load_json("server/data/countries-110m.geojson")
    store = load_json("server/data/event-store.json")
    events = [e for e in store.get("events", []) if e.get("lat") is not None and e.get("lon") is not None]

    lons = np.array([float(e["lon"]) for e in events])
    lats = np.array([float(e["lat"]) for e in events])
    ranks = np.array([event_rank(e) for e in events])
    domains = [str(e.get("domain") or "unknown") for e in events]
    domain_counts = Counter(domains)

    fig = plt.figure(figsize=(10, 8.2), dpi=DPI)
    gs = fig.add_gridspec(2, 2, height_ratios=[1.2, 0.85], hspace=0.33, wspace=0.38)
    ax_map = fig.add_subplot(gs[0, :])
    ax_domains = fig.add_subplot(gs[1, 0])
    ax_lat = fig.add_subplot(gs[1, 1])

    ax_map.set_facecolor("#f7fbfb")
    plot_world(ax_map, countries)
    for domain, color in DOMAIN_COLORS.items():
        idx = np.array([d == domain for d in domains])
        if not idx.any():
            continue
        ax_map.scatter(
            lons[idx],
            lats[idx],
            s=18 + 18 * ranks[idx],
            c=color,
            alpha=0.68,
            linewidths=0.35,
            edgecolors="white",
            label=domain,
            zorder=3,
        )
    ax_map.set_xlim(-180, 180)
    ax_map.set_ylim(-62, 85)
    ax_map.set_xlabel("Longitude (deg)")
    ax_map.set_ylabel("Latitude (deg)")
    ax_map.set_xticks(np.arange(-180, 181, 60))
    ax_map.set_yticks(np.arange(-60, 91, 30))
    ax_map.legend(loc="lower left", ncol=5, markerscale=1.1, handletextpad=0.3, columnspacing=0.7)
    full_box(ax_map)
    panel_label(ax_map, "a")

    top_domains = domain_counts.most_common()
    labels = [label for label, _ in top_domains]
    values = [value for _, value in top_domains]
    colors = [DOMAIN_COLORS.get(label, DOMAIN_COLORS["unknown"]) for label in labels]
    ax_domains.bar(range(len(values)), values, color=colors, edgecolor="black", linewidth=0.9)
    ax_domains.set_ylabel("Events")
    ax_domains.set_xticks(range(len(values)))
    ax_domains.set_xticklabels([label.replace("-", "\n") for label in labels], rotation=35, ha="right")
    full_box(ax_domains)
    panel_label(ax_domains, "b")

    bins = np.arange(-60, 91, 15)
    bottoms = np.zeros(len(bins) - 1)
    domain_order = [label for label, _ in top_domains[:6]]
    for domain in domain_order:
        idx = np.array([d == domain for d in domains])
        hist, _ = np.histogram(lats[idx], bins=bins)
        centers = (bins[:-1] + bins[1:]) / 2
        ax_lat.barh(centers, hist, height=12.5, left=bottoms, color=DOMAIN_COLORS.get(domain, "#999999"), edgecolor="white", linewidth=0.35, label=domain)
        bottoms += hist
    ax_lat.set_xlabel("Events")
    ax_lat.set_ylabel("Latitude band (deg)")
    ax_lat.set_yticks(np.arange(-60, 91, 30))
    ax_lat.legend(loc="upper right", fontsize=9, handlelength=1.2)
    full_box(ax_lat)
    panel_label(ax_lat, "c")

    save(fig, "fig11_geospatial_event_evidence.png")
    return {
        "geolocated_events": len(events),
        "domains": domain_counts.most_common(),
        "rank_counts": Counter(ranks).most_common(),
        "country_features": len(countries.get("features", [])),
    }


def main() -> None:
    setup()
    network_summary = figure_network()
    geo_summary = figure_geospatial()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    summary = {
        "figures": [
            "docs/paper/figures/fig10_knowledge_graph_network.png",
            "docs/paper/figures/fig10_knowledge_graph_network.pdf",
            "docs/paper/figures/fig11_geospatial_event_evidence.png",
            "docs/paper/figures/fig11_geospatial_event_evidence.pdf",
        ],
        "network": network_summary,
        "geospatial": geo_summary,
    }
    (OUT_DIR / "network_geospatial_figure_summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
