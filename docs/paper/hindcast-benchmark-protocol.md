# CLIMATE-OPS-BENCH Hindcast Benchmark Protocol

## Purpose

This protocol turns the live Climate Command Center event memory into a historical benchmark suitable for a Q1 sustainable energy and environmental decision-support paper.

The benchmark must prove that the system is more than a live dashboard. It must support:

- historical benchmark dataset construction;
- baselines and ablations;
- calibrated forecasting metrics;
- source-grounding evaluation;
- reproducibility;
- a clear trainable method beyond rules and LLM orchestration.

## Benchmark Name

**CLIMATE-OPS-BENCH v0.1**

Full name:

**Climate Operations Benchmark for Source-Grounded Environmental Impact Forecasting**

## Primary Tasks

## Task 1 - Historical Anomaly Detection

Input:

- all data up to day `t`;
- domain-specific historical climatology;
- source and report features.

Output:

- anomaly label for region `r`, domain `d`, day `t`.

Domains:

- heat;
- hydrology/flood;
- air quality/smoke;
- storm/wind;
- fire;
- geophysical;
- compound infrastructure pressure.

## Task 2 - 1/3/7-Day Impact Forecasting

Input:

- all data up to day `t`.

Output:

- calibrated probability or ordinal level for impact at `t + 1`, `t + 3` and `t + 7`.

Target format:

```text
prediction_id = region_id + date + domain + horizon
y_hat = calibrated probability or severity score
y = observed weak or strong impact label
```

## Task 3 - Top-Domain Ranking

Input:

- all data up to day `t`.

Output:

- ranked list of impact domains requiring attention.

Metrics:

- top-1 accuracy;
- top-3 hit rate;
- NDCG;
- Kendall or Spearman rank correlation where graded labels exist.

## Task 4 - Source-Grounded Briefing

Input:

- forecast output;
- graph paths;
- source snippets;
- source metadata;
- uncertainty values.

Output:

- English public briefing;
- Chinese public briefing;
- academic diagnostic briefing;
- evidence table.

Metrics:

- supported claim rate;
- unsupported claim rate;
- source precision;
- source recall;
- contradiction detection;
- bilingual consistency;
- readability;
- actionability.

## Historical Data Plan

## Data Families

| Family | Data source | Minimum use | Stretch use |
|---|---|---|---|
| Weather/climate | ERA5, ERA5-Land | daily heat, wind, precipitation, humidity features | hourly event windows and spatial interpolation |
| Hydrology | GloFAS historical/reforecast | river-discharge anomaly and flood pressure | basin-level lead-time analysis |
| Satellite/cloud context | NASA GIBS, MODIS/VIIRS or validated cloud products | visual cloud context and cloud-fraction features | calibrated cloud-mask or raster-derived surrogate input tensors |
| Physics-ML surrogate tensors | ERA5/ERA5-Land, pressure levels, GloFAS, country masks | reduced-order proxy baseline | FNO/GNO/DeepONet/PINN operator-learning inputs and target fields |
| Disaster events | GDACS, EM-DAT, NASA EONET | event labels and report metadata | impact severity labels |
| Seismic | USGS | earthquake event label and impact proxy | secondary hazard coupling |
| Tropical cyclones | IBTrACS | track distance, wind and landfall features | advisory text and rapid-intensification language |
| Air quality | OpenAQ | PM2.5/PM10 burden | smoke/dust source-receptor transport |
| Report text | ReliefWeb, official reports, app feeds | severity and contradiction features | source-grounded explanation gold set |
| Deployment | `event-store.json`, `knowledge-graph.json` | schema and live case study | online validation and user-facing evidence |

## Minimum Historical Window

Minimum publishable window:

- 2018-2025.

Stronger window:

- 2015-2025.

Do not use 2026 live data as the primary held-out test set. Use 2026 as deployment demonstration and online monitoring.

## Spatial Units

Use at least two spatial granularities:

1. **Region-day-domain table**
   - country, state/province, city or basin;
   - best for global benchmark reproducibility.

2. **Grid-cell-domain table**
   - ERA5 or WeatherBench-compatible grid;
   - best for physical anomaly features.

If facility or infrastructure datasets are used, keep them as optional add-on exposure layers because licensing and privacy can complicate reproducibility.

## Data Product Tables

## Table A - Event Table

Columns:

- `event_id`;
- `timestamp`;
- `source_id`;
- `source_type`;
- `region_id`;
- `lat`;
- `lon`;
- `domain`;
- `kind`;
- `level`;
- `raw_score`;
- `url`;
- `title`;
- `description`;
- `license`;
- `retrieved_at`.

## Table B - Region-Day-Domain Table

Columns:

- `region_id`;
- `date`;
- `domain`;
- `features_until_t`;
- `physical_features`;
- `source_agreement_features`;
- `text_features`;
- `graph_features`;
- `label_h1`;
- `label_h3`;
- `label_h7`;
- `label_source`;
- `label_strength`.

## Table C - Graph Snapshot Table

Columns:

- `snapshot_id`;
- `timestamp`;
- `node_count`;
- `edge_count`;
- `node_features_path`;
- `edge_features_path`;
- `window_start`;
- `window_end`.

## Table D - Briefing Evaluation Table

Columns:

- `briefing_id`;
- `language`;
- `audience`;
- `forecast_id`;
- `generated_text`;
- `claims`;
- `cited_sources`;
- `gold_sources`;
- `unsupported_claims`;
- `contradictions_found`;
- `readability_score`;
- `expert_actionability_score`.

## Labeling Rules

## Weak Labels

Use weak labels when strong impact labels are unavailable.

Examples:

- official alert issued;
- threshold exceedance;
- disaster event present in GDACS/EONET/EM-DAT;
- cyclone landfall within region/time window;
- high PM exceedance;
- river discharge above selected percentile;
- report text contains severity and impact phrases.

Weak labels must carry `label_strength = weak`.

## Strong Labels

Use strong labels when verified impacts are available.

Examples:

- confirmed casualties or displacement;
- infrastructure outage;
- evacuation order;
- school/road/airport closure;
- hospital/public-health advisory;
- official disaster impact assessment;
- confirmed flood, storm, fire or smoke impact.

Strong labels must carry `label_strength = strong`.

## Negative Labels

For each positive event, sample negatives carefully:

- same region and domain in non-event periods;
- same season to avoid easy seasonal leakage;
- nearby regions outside impact footprint;
- source-holdout negatives when a feed was down.

Avoid random negatives that are too easy.

## Temporal Splits

Recommended split:

```text
Train: 2015-2022
Validation: 2023
Test: 2024-2025
Online deployment: 2026 onward
```

Rules:

- no random row split for main results;
- threshold selection on validation only;
- calibration on validation only;
- test set untouched until final evaluation;
- case-study events must be declared before inspecting proposed-model performance.

## Baseline Models

## Baseline 1 - Threshold Rules

Use transparent domain thresholds:

- heat apparent temperature thresholds;
- precipitation accumulation thresholds;
- GloFAS discharge anomaly ratio;
- PM2.5/PM10 thresholds;
- wind gust thresholds;
- earthquake magnitude/depth thresholds.

## Baseline 2 - Climatology

Predict historical event frequency by:

- region;
- domain;
- day-of-year or month;
- optional ENSO/season group if available.

## Baseline 3 - Persistence

Predict future pressure from the most recent observed pressure:

```text
y_hat(t+h) = y(t)
```

or recent rolling maximum:

```text
y_hat(t+h) = max(y(t-6:t))
```

## Baseline 4 - Logistic Regression

Use normalized feature vectors with L2 regularization. This is a calibration-friendly baseline.

## Baseline 5 - Random Forest or XGBoost

Use tabular features:

- physical diagnostics;
- source counts;
- recent trend;
- report-language counts;
- region/domain metadata.

## Baseline 6 - LSTM/GRU

Use temporal sequences per region-domain.

## Baseline 7 - Temporal Fusion Transformer

Use known future covariates where appropriate and compare against temporal deep-learning best practice.

## Baseline 8 - Spatiotemporal GNN

Use graph structure and temporal windows but remove source-grounding and physical diagnostics.

## Baseline 9 - LLM-Only Analyst

Give the LLM the same retrieved text and ask for risk classification. This is expected to be weaker and less calibrated, but it is important to prove the proposed system is not just prompt orchestration.

## Proposed Model - SEER-Graph

Includes:

- event memory;
- heterogeneous threat graph;
- physical diagnostics;
- physics-ML surrogate fields from FNO, graph neural operator, DeepONet and/or PINN-regularized variants;
- source agreement;
- report-language anomaly features;
- temporal graph forecasting;
- calibration layer;
- source-grounded briefing layer.

## Ablation Matrix

| Variant | Event memory | Graph | Physical diagnostics | Surrogate fields | Text | Source agreement | Calibration | Agents |
|---|---|---|---|---|---|---|---|---|
| Full SEER-Graph | yes | yes | yes | yes | yes | yes | yes | yes |
| No graph | yes | no | yes | yes | yes | yes | yes | yes |
| No physics | yes | yes | no | yes | yes | yes | yes | yes |
| No surrogate | yes | yes | yes | no | yes | yes | yes | yes |
| Reduced-order proxy only | yes | yes | proxy only | no learned surrogate | yes | yes | yes | yes |
| No physics residual | yes | yes | yes | surrogate without PINN-style residual | yes | yes | yes | yes |
| No text | yes | yes | yes | yes | no | yes | yes | yes |
| No source agreement | yes | yes | yes | yes | yes | no | yes | yes |
| No calibration | yes | yes | yes | yes | yes | yes | no | yes |
| No agents | yes | yes | yes | yes | yes | yes | yes | no |
| LLM only | no structured model | no structured graph | no | no | text only | limited | no | yes |

## Metrics

## Anomaly Detection

- AUROC;
- AUPRC;
- F1;
- precision;
- recall;
- false-alarm rate;
- missed-event rate.

## Forecasting

- Brier score;
- expected calibration error;
- negative log likelihood;
- reliability diagram;
- lead-time gained;
- top-k hit rate;
- NDCG for ranked impact domains.

## Calibration

Report calibration by:

- horizon;
- domain;
- region group;
- event severity;
- source availability condition.

Minimum calibration outputs:

- reliability plots;
- ECE table;
- Brier decomposition where feasible;
- threshold sensitivity curves.

## Source-Grounding

Use a gold test set of at least 200 generated briefing claims:

- 100 English claims;
- 100 Chinese claims;
- balanced across public and academic audiences;
- balanced across hazard domains.

Each claim should be annotated as:

- supported;
- unsupported;
- contradicted;
- partially supported;
- source missing;
- uncertainty missing.

## Reproducibility Requirements

Minimum package:

- schema files;
- raw-source manifest;
- processed data export scripts;
- fixed splits;
- feature extraction scripts;
- baseline scripts;
- SEER-Graph training script;
- metric scripts;
- configuration files;
- case-study notebooks;
- environment file;
- seed settings.

Minimum metadata:

- retrieval date;
- source URL;
- license/access note;
- preprocessing version;
- label strength;
- missing-data flags;
- deduplication status.

## Expected Reviewer Objections and Responses

## Objection 1 - "This is just a dashboard."

Response:

The paper evaluates a historical benchmark with fixed splits, baselines, ablations and calibration. The dashboard is a deployment case study, not the scientific evidence.

## Objection 2 - "The LLM is doing the science."

Response:

Forecasts are produced by a structured temporal graph model. LLM agents only explain forecast outputs using constrained source context and are evaluated for grounding.

## Objection 3 - "Labels are noisy."

Response:

The benchmark distinguishes weak and strong labels, reports label-strength stratified results and performs case-study validation against high-confidence historical events.

## Objection 4 - "Climate anomalies do not equal disasters."

Response:

The method forecasts impact vectors and uncertainty, not deterministic disaster outcomes. Physical diagnostics and source agreement prevent direct extrapolation from isolated anomalies.

## Objection 5 - "Results may not generalize."

Response:

The evaluation includes temporal test years, region holdouts, basin holdouts and source-holdout stress tests.

## Minimum Paper-Ready Evidence

The paper should not be submitted until the following exist:

- at least 5 historical years;
- at least 3 hazard domains evaluated;
- at least 5 baselines;
- at least 5 ablations;
- calibrated forecast metrics at 1/3/7 days;
- at least 3 historical case studies;
- source-grounding evaluation in English and Chinese;
- reproducibility scripts and fixed splits;
- clear statement of app limitations.

## First Implementation Sprint

Sprint duration: 2 to 3 weeks.

Deliverables:

1. `benchmark/schema/event.schema.json`
2. `benchmark/export/export_event_store.py`
3. `benchmark/export/build_region_day_table.py`
4. `benchmark/splits/split_manifest.json`
5. `benchmark/baselines/threshold.py`
6. `benchmark/evaluation/metrics.py`
7. `data/processed/climate_ops_bench_v0_1_sample.csv`
8. `outputs/baseline_results_sample.json`

Acceptance criteria:

- current `event-store.json` exports without manual cleanup;
- event rows include source, region, domain and timestamp;
- at least one baseline runs end to end;
- metric script outputs AUROC/AUPRC/Brier/ECE placeholders or computed values;
- missing historical data is clearly marked rather than silently fabricated.
