# Implementation Roadmap for the Q1 Sustainable Energy and Environment Paper

## Goal

Turn the Climate Command Center from an impressive live prototype into a publishable Q1 research contribution by building a historical benchmark, running hindcast experiments and evaluating calibrated source-grounded decision support.

## Phase 1 - Freeze Research Schema

Duration: 1 to 2 weeks.

Tasks:

- freeze canonical event schema;
- freeze source schema;
- freeze region and domain taxonomy;
- freeze impact-vector definitions;
- add schema validation;
- document weak-label and strong-label rules.

Deliverables:

```text
benchmark/schema/event.schema.json
benchmark/schema/source.schema.json
benchmark/schema/region.schema.json
benchmark/schema/label.schema.json
```

## Phase 2 - Convert Prototype Data into Research Tables

Duration: 1 to 2 weeks.

Tasks:

- export `server/data/event-store.json` into CSV/Parquet;
- export `server/data/knowledge-graph.json` into node/edge tables;
- export agent and insight outputs for source-grounding evaluation;
- add retrieval timestamps and source URLs;
- mark live deployment rows separately from historical benchmark rows.

Deliverable:

```text
CLIMATE-OPS-BENCH live snapshot export
```

## Phase 3 - Historical Data Ingestion

Duration: 3 to 6 weeks.

Tasks:

- ingest ERA5/ERA5-Land weather and climate fields;
- ingest GloFAS river-discharge data;
- ingest GDACS, EONET, USGS and IBTrACS historical records;
- ingest OpenAQ air-quality data;
- ingest EM-DAT or other impact labels where access permits;
- ingest source text for selected case studies.

Deliverable:

```text
CLIMATE-OPS-BENCH v0.1 historical tables
```

## Phase 3A - Country-Level Geospatial Benchmark Layer

Duration: 2 to 4 weeks.

Tasks:

- freeze Natural Earth ISO3 country geometry version;
- generate country-day sample-point manifests from centroid plus polygon-contained grid samples;
- add NASA GIBS VIIRS true-color and MODIS cloud-fraction raster metadata for satellite GIS context;
- add 36-point country coverage manifests for heat/cloud/wind/upper-air diagnostics;
- ingest historical ERA5/ERA5-Land surface variables for country sample points;
- ingest GloFAS historical and reforecast river-discharge windows;
- ingest 250/300 hPa upper-air winds and geopotential-height proxies;
- add country-specific news/report retrieval metadata;
- store reduced-order advection, shear, vorticity and upper-lower coupling features;
- store surface-wind vectors, jet-stream proxy vectors and modeled water-stream pressure points;
- explicitly label the deployed flow module as reduced-order diagnostics, not a trained physics-ML surrogate or full CFD solver.

Deliverables:

```text
benchmark/geospatial/country_sample_points.parquet
benchmark/geospatial/country_satellite_layers.parquet
benchmark/geospatial/country_coverage_points.parquet
benchmark/geospatial/country_day_diagnostics.parquet
benchmark/geospatial/flow_proxy_features.parquet
```

Research use:

- country-level heatwave, storm, cloud, water, wind and jet-stream benchmark rows;
- satellite GIS context and cloud-fraction visual evidence for case studies;
- 1/3/7-day country-domain hindcast targets;
- ablations for country sampling density, upper-air variables, river discharge and report/news grounding.

## Phase 5A - Physics-ML Surrogate Modelling Extension

Duration: 4 to 8 weeks.

Goal:

Add a publishable regional flow-modelling path without making OpenFOAM or any other external CFD package the runtime core of the platform. The live app keeps the reduced-order GIS diagnostics. The paper extension trains and evaluates physics-ML surrogates that learn operators from gridded weather, satellite-context and hydrology fields to regional risk-relevant flow states.

Candidate surrogate families:

- **Fourier neural operator (FNO):** maps gridded forcing fields such as temperature, cloud cover, pressure, humidity, surface wind and upper-air wind to future gridded diagnostic fields.
- **Graph neural operator (GNO):** operates on irregular country sample points, river points and wind/jet vector nodes where the geometry is not naturally rectangular.
- **DeepONet:** learns an operator from boundary or forcing functions to regional response fields, useful for scenario sweeps over heat, wind, rainfall and river-discharge perturbations.
- **PINN or physics-informed DeepONet:** adds conservation-style residual penalties for smoothness, advection consistency, mass-balance proxies and physically implausible flow reversals.
- **Reduced-order model baseline:** keeps the current advection, shear, vorticity and upper-lower coupling features as a cheap interpretable comparator.

Training data:

- ERA5/ERA5-Land gridded meteorology and pressure-level reanalysis;
- GloFAS historical, reforecast and forecast discharge fields;
- NASA GIBS or MODIS/VIIRS cloud products as visual or quantitative cloud context where licensing and retrieval allow;
- Natural Earth country polygons and country coverage manifests;
- optional high-fidelity WRF, LES, CFD or process-specific simulation outputs if a collaborator later provides them. These are optional training or validation data, not a dependency for the first journal submission.

Outputs:

- regional surrogate fields for wind, thermal gradients, moisture/cloud state, river-discharge pressure and upper-air coupling;
- uncertainty bands from ensembles, conformal prediction or Monte Carlo dropout;
- physics-consistency residuals;
- 1/3/7-day surrogate features passed into SEER-Graph;
- interpretable failure flags when the surrogate is outside the training distribution.

Deliverables:

```text
benchmark/surrogates/surrogate_training_manifest.parquet
benchmark/surrogates/operator_inputs.zarr
benchmark/surrogates/operator_targets.zarr
models/fno_region_surrogate/
models/gno_region_surrogate/
models/deeponet_region_surrogate/
reports/surrogate_validation_table.csv
```

Research use:

- compare physics-ML surrogates against reduced-order flow proxies and non-physics ML baselines;
- test whether surrogate fields improve calibrated 1/3/7-day impact forecasting;
- quantify physics residuals, rollout stability and out-of-region generalization;
- give the paper a clear method beyond rules plus LLM orchestration.

## Phase 4 - Labels and Splits

Duration: 2 to 3 weeks.

Tasks:

- create weak labels from alerts, thresholds and event records;
- create stronger labels from impact reports;
- build region-day-domain rows;
- create train/validation/test split manifests;
- create region-holdout, basin-holdout and source-holdout variants.

Deliverable:

```text
Fixed benchmark splits and label manifest
```

Recommended split:

- Train: 2015-2022
- Validation: 2023
- Test: 2024-2025
- Online deployment: 2026 onward

## Phase 5 - Baselines

Duration: 2 to 4 weeks.

Tasks:

- threshold rules;
- climatology;
- persistence;
- current live hybrid predictive baseline from `/api/predictions`;
- logistic regression;
- XGBoost or random forest;
- LSTM/GRU;
- Temporal Fusion Transformer;
- spatiotemporal GNN;
- LLM-only analyst baseline.

Deliverable:

```text
Baseline result table
```

## Phase 5B - Operational Predictive Baseline V1

Duration: 1 to 2 weeks.

Goal:

Preserve the app's live 24 h, 72 h and 7 d predictive modelling layer as a reproducible operational baseline while avoiding claims that it is the final Q1-paper model. This baseline fuses forecast weather thresholds, river-discharge surge, drought stress, active event persistence, anomaly persistence, recent seismic secondary-impact watches and source availability into transparent probability-like ranking scores.

Tasks:

- freeze the `/api/predictions` payload schema;
- export each live model run into `model_run`, `region_forecast` and `domain_forecast` benchmark tables;
- store model version, feature values, source availability, uncertainty status and timestamp;
- create a deterministic offline replay mode from historical benchmark rows;
- compare the operational baseline against threshold, climatology and persistence baselines;
- use the baseline as a comparator for SEER-Graph, neural-operator, DeepONet and PINN-regularized variants.

Deliverables:

```text
benchmark/schema/model_run.schema.json
benchmark/exports/live_prediction_runs.parquet
reports/operational_baseline_v1_metrics.csv
```

Research use:

- shows that the deployed platform has a concrete predictive modelling component now;
- gives the paper an immediately testable baseline;
- separates transparent operational scoring from the proposed calibrated research model.

## Phase 6 - Proposed Model

Duration: 4 to 8 weeks.

Tasks:

- implement SEER-Graph;
- add typed graph message passing;
- add heat, hydrology, air-quality, storm and compound infrastructure diagnostics;
- add country-level geospatial diagnostics and reduced-order flow proxy features;
- add a physics-ML surrogate branch using FNO, GNO, DeepONet and/or PINN-style residual regularization;
- add source-agreement and contradiction features;
- add report-language anomaly features;
- add horizon decoders for 1, 3 and 7 days;
- add calibration layer;
- train on historical benchmark.
- compare against the frozen operational predictive baseline V1.

Deliverable:

```text
SEER-Graph main performance table
```

## Phase 7 - Ablations and Calibration

Duration: 2 to 4 weeks.

Tasks:

- remove graph layer;
- remove physical diagnostics;
- remove physics-ML surrogate branch;
- replace surrogate branch with reduced-order flow proxies only;
- compare FNO, GNO, DeepONet and PINN-regularized variants where training data support them;
- remove physics residual losses;
- remove source agreement;
- remove text/report features;
- remove calibration;
- remove agentic explanation;
- compare English-only versus bilingual explanations;
- generate reliability diagrams and ECE tables.

Deliverable:

```text
Ablation and calibration tables
```

## Phase 8 - Source-Grounding Evaluation

Duration: 2 to 3 weeks.

Tasks:

- create gold evidence set for generated claims;
- generate English and Chinese briefings;
- annotate supported, unsupported, contradicted and partially supported claims;
- compute source precision and recall;
- evaluate bilingual consistency;
- ask domain experts or graduate students to rate usefulness if available.

Deliverable:

```text
Source-grounding and usability evaluation table
```

## Phase 9 - Case Studies

Duration: 2 to 3 weeks.

Required case studies:

- heatwave with energy-demand or cooling stress;
- flood event with hydrology/infrastructure pressure;
- storm or cyclone with wind and service disruption;
- wildfire smoke or dust air-quality episode;
- disputed climate anomaly claim requiring source-grounded correction.

Deliverable:

```text
Case-study figures and narrative analysis
```

## Phase 10 - Manuscript and Reproducibility Package

Duration: 3 to 5 weeks.

Tasks:

- finalize paper draft;
- add architecture and benchmark figures;
- add all tables;
- write limitations and ethics;
- package code/data manifests;
- create README for reproducibility;
- choose final journal target after results.

Deliverable:

```text
Submission-ready Q1 manuscript package
```

## Recommended First Submission Target

**Sustainable Cities and Society**

Reason:

- strong fit with resilient environments, smart cities, decision support, AI/ML, critical infrastructure, energy and climate adaptation;
- the current app's bilingual public/academic interface is relevant;
- the method can be framed as sustainable environmental intelligence rather than only process safety.

## Backup Target 1

**Sustainable Energy Technologies and Assessments**

Reason:

- strong fit if the experiments emphasize energy-system pressure, heat/cooling demand, energy distribution and climate adaptation technology assessment.

## Backup Target 2

**Energy and AI**

Reason:

- strong fit if SEER-Graph becomes the strongest contribution and the paper leans into hybrid physical/data-driven AI, digital twinning and source-grounded AI safety.

## Do Not Submit Yet If

- there is no historical benchmark;
- there are no baselines;
- there are no ablations;
- calibration is not measured;
- source-grounding is not evaluated;
- the method is mostly rules plus LLM prompts;
- the app is treated as proof of forecast skill.

## Ready-to-Submit Criteria

The paper is credible when all of these are true:

- at least 5 years of historical data;
- at least 3 impact domains;
- at least 5 baselines;
- at least 5 ablations;
- calibrated metrics at 1/3/7 days;
- source-grounding evaluation in English and Chinese;
- at least 3 historical case studies;
- reproducible scripts and split manifests;
- limitations are explicit.

## First Practical Next Step

Create the benchmark export pipeline:

```bash
python benchmark/export/export_event_store.py --input server/data/event-store.json --output data/processed/live_snapshot
python benchmark/export/build_region_day_table.py --years 2015 2025 --output data/processed/climate_ops_bench_v0_1
```

The first sprint is successful when `event-store.json` can be exported into research tables and at least one baseline can run end to end.
