# CLIMATE-OPS-BENCH and SEER-Graph for Reproducible Source-Grounded Climate-Impact Forecasting

## Manuscript Type

Full-length benchmark and methods article. The present draft is structured for Q1 journal development, but empirical performance claims remain conditional until the historical hindcast, calibration, ablation and source-grounding experiments are completed.

## Target Journal

Primary target: **Sustainable Cities and Society**.

Backup targets: **Sustainable Energy Technologies and Assessments**, **Energy and AI**, **Journal of Environmental Management**.

## Title

CLIMATE-OPS-BENCH and SEER-Graph for Reproducible Source-Grounded Climate-Impact Forecasting

## Short Title

CLIMATE-OPS-BENCH and SEER-Graph

## Authors

To be added.

## Highlights

- CLIMATE-OPS-BENCH defines a reproducible region-day-domain benchmark for 1/3/7-day climate-impact forecasting.
- SEER-Graph is a source-aware temporal threat-graph reference method designed for benchmark evaluation.
- A physics-ML surrogate branch is specified for FNO, graph neural operator, DeepONet and PINN-regularized regional field learning.
- Forecasting, calibration and source-grounded briefing quality are evaluated as separate scientific tasks.
- A repository-snapshotted Climate Command Center deployment demonstrates live evidence capture and visualization feasibility, not forecast skill.

## Graphical Abstract Concept

A four-layer diagram:

1. Multimodal data streams: ERA5, GloFAS, EONET, GDACS, USGS, IBTrACS, OpenAQ, EM-DAT, ReliefWeb, live alerts and report text.
2. Event memory and knowledge graph: source nodes, hazard nodes, region nodes, anomaly nodes, impact nodes and evidence edges.
3. SEER-Graph reference method: physically motivated diagnostics, physics-ML surrogate fields, source reliability, temporal message passing, horizon decoder and calibration layer.
4. Outputs: 1-day, 3-day and 7-day impact vectors; public guidance; academic diagnostics; bilingual English/Chinese briefings; web and mobile command-center deployment.

## Keywords

Climate resilience; sustainable energy; environmental decision support; climate-impact forecasting; spatiotemporal graph neural networks; disaster forecasting; source-grounded AI; calibrated risk forecasting; knowledge graphs; bilingual risk communication.

## Abstract

Climate extremes increasingly strain energy systems, urban infrastructure, public health and environmental management, but operational hazard dashboards are often optimized for situational awareness rather than reproducible impact-forecast evaluation. This manuscript introduces CLIMATE-OPS-BENCH, a hindcast benchmark that converts multimodal weather, hydrology, air-quality, disaster-report and exposure streams into region-day-domain records for 1/3/7-day impact forecasting and source-grounded briefing evaluation. We pair the benchmark with SEER-Graph, a Source-grounded Environmental Event Reasoning Graph that represents sources, events, regions, hazards, physically motivated diagnostic features, impact domains, claims and briefings in a heterogeneous temporal graph. The reference method is designed to combine event memory, reduced-order diagnostics, physics-ML surrogate fields, source-agreement signals, temporal graph encoding, horizon-specific decoders and validation-selected calibration. The planned surrogate branch evaluates Fourier neural operators, graph neural operators, DeepONet and PINN-regularized variants as fast regional field learners from gridded weather, satellite-context and hydrology inputs. In a repository-snapshot pilot using 691 event-memory records, 207 regions, 8 domains and 11 sources, the best 7-day pilot result was obtained by a spatiotemporal graph proxy (AUROC 0.806, AUPRC 0.799, Brier 0.207), while SEER-Graph-lite reached AUROC 0.713, AUPRC 0.682 and Brier 0.245. Ablation results did not yet support a positive graph-feature effect: removing graph features increased AUPRC by 0.040 in the pilot snapshot, indicating that graph construction requires stronger historical supervision. A weak automatic source-grounding evaluation produced 479 annotated claims; retrieval-only and SEER-Graph-agent outputs were fully supported under the weak labels, while deliberately unconstrained LLM negative controls were fully unsupported. A repository-snapshotted Climate Command Center deployment is used only to demonstrate live evidence capture, graph visualization and bilingual user-facing explanation. The pilot exercises the full evaluation stack, but the manuscript remains bounded by the need for a multi-year public hindcast and trained surrogate evaluation before claims of generalizable forecast skill.

## 1. Introduction

Sustainable energy and environmental systems are increasingly exposed to compound climate hazards. Heatwaves increase electricity demand, cooling stress and public-health burden. Floods disrupt transport, wastewater systems, industrial sites and energy distribution. Storms and high winds create direct infrastructure damage while wildfire smoke and dust degrade air quality over large regions [R01]-[R08]. These hazards are monitored by many public data streams, but scientific decision support requires more than a live alert display.

First, many operational dashboards prioritize situational awareness rather than fixed historical evaluation. They can show what is happening now, but they do not by themselves establish whether a system improves anomaly detection, forecasting or decision quality over transparent baselines [R13], [R14], [R27]-[R29].

Second, recent AI weather systems have advanced meteorological field prediction, but impact-oriented tasks require a different target: translating meteorological, hydrological, air-quality and report signals into region-day-domain impact vectors for sustainable energy, infrastructure, public health and environmental management [R13]-[R18].

Third, large language models can produce fluent explanations, but without source-grounding evaluation they can obscure uncertainty, overstate weak labels or mix verified observations with speculative claims [R24]-[R26]. For public-facing risk communication, the explanation layer must therefore be evaluated separately from the forecasting model.

This paper addresses these gaps by making the historical benchmark the primary scientific object and treating the Climate Command Center as a deployment layer. CLIMATE-OPS-BENCH defines the data products, splits, labels, baselines and metrics needed to test climate-impact forecasting. SEER-Graph is the reference method evaluated on that benchmark. The central empirical question is whether source-aware temporal threat graphs improve calibrated impact forecasting and auditable briefings over simpler baselines.

## 1.1 Research Questions

RQ1. Can multimodal hazard, climate, hydrology, air-quality and report streams be converted into a reproducible benchmark with fixed splits, label-strength metadata and leakage controls?

RQ2. In the repository-snapshot pilot, how do threshold, persistence, climatology, tabular ML, temporal deep-learning, spatiotemporal graph and SEER-Graph-lite baselines compare on 1/3/7-day impact forecasting?

RQ3. Which components contribute measurable value in the pilot and full hindcast: physically motivated diagnostics, physics-ML surrogate fields, graph propagation, source agreement, report-language anomaly features, calibration or agentic explanation?

RQ4. Can the source-grounding evaluation pipeline produce auditable weak annotations for constrained agent briefings, retrieval-only summaries and unconstrained LLM negative controls?

## 1.2 Contributions

The paper makes three contributions.

1. **Benchmark contribution.** We define CLIMATE-OPS-BENCH, a benchmark for historical hindcast anomaly detection and 1/3/7-day impact forecasting from environmental, disaster, exposure and report streams. The benchmark specifies region-day-domain records, weak and strong label metadata, temporal and holdout splits, baseline families, calibration metrics and source-grounding evaluation.

2. **Reference method contribution.** We propose SEER-Graph, a trainable source-aware temporal threat-graph method with event memory, heterogeneous graph propagation, physically motivated diagnostic features, a physics-ML surrogate branch, source-agreement features and validation-selected calibration.

3. **Evaluation and deployment contribution.** We separate predictive modeling from LLM explanation, evaluate generated briefings for support, source precision, contradiction handling and bilingual consistency, and use the live bilingual Climate Command Center only as a feasibility case study for evidence capture, graph visualization and user-facing explanation.

## 2. Related Work

## 2.1 AI Weather and Climate Benchmarks

WeatherBench and WeatherBench 2 demonstrate the value of standardized evaluation for data-driven weather forecasting [R13], [R14]. Recent systems such as Pangu-Weather and GraphCast show that machine-learning weather models can be evaluated rigorously against physical forecasting systems on meteorological variables [R15], [R16]. CLIMATE-OPS-BENCH adopts the same benchmark discipline, but the target is different: region-day-domain impact forecasting rather than meteorological field reconstruction.

## 2.2 Multi-Hazard Disaster Monitoring

GDACS, NASA EONET, USGS, national meteorological services and humanitarian feeds provide near-real-time hazard data [R32]-[R35], [R40]. These systems are essential for monitoring and response coordination, but they are not primarily designed as machine-learning benchmarks with fixed region-day labels, leakage-controlled splits, baselines and calibration metrics. CLIMATE-OPS-BENCH is designed to bridge monitoring data and reproducible hindcast evaluation while preserving source provenance and label strength.

## 2.3 Sustainable Energy and Environmental Decision Support

Sustainable energy and environmental management require decision support under uncertainty. Heatwaves can increase electricity demand and cooling stress [R03]-[R05]. River flooding can impose human and economic losses [R06]. Wildfire smoke and fine-particle pollution can affect respiratory health and large downwind populations [R07], [R08]. A publishable contribution must therefore connect climate signals to decision-relevant impact targets and not only display data streams.

## 2.4 Knowledge Graphs and Spatiotemporal Learning

Graph networks provide a general way to represent relational inductive bias [R21], and spatiotemporal graph neural networks have been used for multi-step forecasting in structured spatial systems [R19], [R20]. Knowledge graphs and retrieval-augmented systems can also preserve links between claims and evidence [R23], [R24]. SEER-Graph uses these ideas as design rationale, but the final manuscript must show through baselines and ablations whether graph structure, source agreement and diagnostic features improve climate-impact forecasting.

## 2.5 LLMs for Risk Briefings

LLMs can synthesize technical signals into public-facing and academic-facing explanations, but hallucination and unsupported citation are persistent risks [R24]-[R26]. In this paper, LLM agents do not produce official warnings and do not define the predictive model. They convert supplied model outputs, graph evidence, source snippets and uncertainty into auditable briefings. Their quality is measured by claim support, source precision and recall, contradiction handling, bilingual consistency, readability and actionability.

## 3. CLIMATE-OPS-BENCH: Benchmark and Problem Definition

## 3.1 Benchmark Scope and Unit of Analysis

CLIMATE-OPS-BENCH is designed as a historical hindcast benchmark, not a live-dashboard score. The basic unit is a region-day-domain record:

```text
(region_id, date, domain, features_until_date, label_at_horizon)
```

The minimum publishable scope is at least five historical years, at least three impact domains and fixed train/validation/test splits. The intended stronger scope is 2015-2025 across heat, hydrology/flood, air-quality/smoke, storm/cyclone, geophysical and compound-infrastructure domains where source coverage and labels permit. Live 2026 data are reserved for deployment demonstration.

## 3.2 Deployment Layer and Snapshot Boundary

The current Climate Command Center is a full-stack React and Express system. It ingests live hazard, weather, hydrology, seismic, anomaly and report streams; stores events and graph state; supports English/Chinese UI selection; runs analyst and graph-curator agents; and visualizes actionable insights.

Local repository snapshot on 2026-06-16:

| Artifact | Repository path | Role |
|---|---|---|
| Event memory | `server/data/event-store.json` | Timestamped evidence and anomaly records |
| Threat graph | `server/data/knowledge-graph.json` | Nodes and edges linking hazards, sources, regions, claims and impacts |
| Agent runs | `server/data/agent-runs.json` | Persistent LLM or fallback reasoning outputs |
| Chat memory | `server/data/chat-memory.json` | Persistent conversational context |
| Actionable insights | `server/data/actionable-insights.json` | Public and academic insight cards derived from event and agent context |
| UI | `src/App.jsx` | Bilingual command-center interface |

The live deployment is used as a feasibility case study. It is not used to claim historical forecast skill. The historical benchmark is the scientific evaluation object.

## 3.3 Event Representation

Each event is represented as:

```text
e_i = (x_i, t_i, s_i, r_i, g_i, d_i, u_i, y_i)
```

where `x_i` is the feature vector, `t_i` is timestamp, `s_i` is source, `r_i` is region, `g_i` is grid cell, `d_i` is domain, `u_i` is uncertainty metadata and `y_i` is the observed or weak impact label.

## 3.4 Heterogeneous Threat Graph

For each time window, the graph is:

```text
G_t = (V_t, E_t, X_t, P_t, S_t)
```

where:

- `V_t` contains source, event, hazard, anomaly, region, grid, impact, claim and mechanism nodes.
- `E_t` contains observed-by, located-in, affects, supports, contradicts, propagates-to and co-occurs-with edges.
- `X_t` contains observed event features.
- `P_t` contains physical and environmental diagnostic features.
- `S_t` contains source reliability and agreement features.

## 3.5 Prediction Task

For region `r`, impact domain `d` and horizon `h` in `{1, 3, 7}` days:

```text
\hat{y}_{r,d}^{(h)} = F_theta(G_{<=t}, X_{<=t}, P_{<=t}, S_{<=t}, h)
```

The target can be binary, ordinal or continuous depending on the label type:

- anomaly occurrence;
- impact-domain exceedance;
- pressure score;
- rank of most important impact domains;
- source-grounded briefing quality.

## 4. Data and Benchmark

## 4.1 Benchmark Name

**CLIMATE-OPS-BENCH**

Full name:

**Climate Operations Benchmark for Source-Grounded Environmental Impact Forecasting**

## 4.2 Data Sources

Every source used in the final benchmark must be released with a manifest containing retrieval date, access route, license/access note, preprocessing version, missingness flags and checksum where redistribution is permitted. The table below is the proposed source manifest for the paper draft.

| Data family | Source | Proposed years | Temporal resolution | Spatial unit | Variables | Role | Access / citation |
|---|---|---:|---|---|---|---|---|
| Weather and climate | ERA5 | 2015-2025 | hourly aggregated to daily | global grid | temperature, precipitation, humidity, wind, pressure | anomaly and hazard features | Copernicus CDS; [R30] |
| Weather and climate | ERA5-Land | 2015-2025 | hourly aggregated to daily | global land grid | runoff, soil moisture, land variables | land-surface and hydrology proxies | Copernicus CDS; [R31] |
| Weather benchmark context | WeatherBench / WeatherBench 2 | product dependent | benchmark dependent | global grid | standardized weather fields | benchmark-design precedent, not target labels | [R13], [R14] |
| Hydrology | GloFAS historical and reforecast products | 2015-2025 where available | daily | river network / grid | discharge, discharge anomaly | hydrology pressure and flood features | Copernicus CEMS; [R09] |
| Disaster events | GDACS | historical/live where API permits | event | global event location | alert class, event type, reports | alert labels and case context | official portal; [R33] |
| Disaster events | EM-DAT | 2015-2025 where license permits | event | country/region | disaster type, deaths, affected, losses | stronger impact labels | CRED; [R12], [R37] |
| Disaster events | NASA EONET | historical/live API | event | global event geometry | natural event type and date | event metadata and source evidence | API; [R32] |
| Reports | ReliefWeb | 2015-2025 where retrievable | report/event | country/region | source text, date, organization, severity phrases | report-language features and grounding snippets | API; [R40] |
| Seismic/geophysical | USGS earthquake catalog | 2015-2025 | event | point geometry | magnitude, depth, location, time | geophysical disruption features | API; [R35] |
| Tropical cyclones | NOAA IBTrACS | 2015-2025 | 3-hourly where available | storm track | position, wind, pressure, storm ID | storm track, landfall proximity, intensity | NOAA; [R11], [R34] |
| Air quality | OpenAQ | station dependent | hourly/daily | station | PM2.5, PM10 and gases | air-quality burden features | API; [R36] |
| Air quality | CAMS EAC4 or comparable product | 2015-2025 where selected | 3-hourly/daily | global grid | aerosol, dust, smoke proxies | gridded air-quality/smoke complement | Copernicus ADS; citation pending final source verification |
| Exposure | GHSL, WorldPop, geoBoundaries | fixed release versions | static / annual | grid or admin unit | population, settlement, boundaries | exposure weighting and spatial joins | license-specific; citations pending final source verification |
| Optional energy label | Event-correlated outage data where license permits | region dependent | event | grid/service area | outage duration, customers affected | optional energy-resilience subtask | Data.gov or official source pending final source verification |
| Live deployment | Climate Command Center event store and knowledge graph | 2026 onward | event/live | mixed | normalized events, graph nodes, claims and insight records | deployment feasibility only | repository archive DOI pending release |

## 4.3 Benchmark Unit

The basic unit is a region-day-domain record:

```text
(region_id, date, domain, features_until_date, label_at_horizon)
```

Recommended spatial units:

- administrative region;
- river basin;
- urban area;
- grid cell;
- facility or infrastructure buffer where legally accessible.

Recommended temporal units:

- daily aggregation for primary benchmark;
- 6-hourly or hourly subtask where data permits;
- rolling windows of 1, 3, 7, 14 and 30 days.

## 4.4 Impact Domains

| Domain | Example target | Example features |
|---|---|---|
| Heat stress | heat-impact exceedance in 1/3/7 days | apparent temperature, wet-bulb proxy, heatwave duration, nighttime temperature |
| Hydrology/flood | river-discharge or flood-impact exceedance | rainfall accumulation, GloFAS discharge anomaly, runoff, soil moisture proxy |
| Air quality | PM2.5/PM10 burden or smoke episode | OpenAQ, smoke reports, wind transport, persistence |
| Storm/wind | wind or storm impact | gust, cyclone track distance, pressure, landfall proximity |
| Fire/smoke | fire-weather and smoke pressure | red-flag alerts, dryness proxy, wind, smoke reports |
| Geophysical | earthquake disruption pressure | magnitude, depth, distance to population/infrastructure |
| Compound infrastructure | multi-hazard pressure score | co-occurrence, exposure, source agreement, cascading signals |

## 4.5 Labels

Weak labels:

- official alert level;
- threshold exceedance;
- disaster event record;
- named storm landfall;
- high PM exceedance;
- discharge anomaly;
- report-language severity phrases.

Stronger labels:

- confirmed disaster impact;
- evacuation, closure or service-disruption record;
- high-confidence flood or storm loss report;
- air-quality health advisory;
- grid or infrastructure outage where available;
- official post-event impact assessment.

## 4.6 Splits

Use temporal splits to prevent leakage.

Recommended initial split:

| Split | Years | Purpose |
|---|---:|---|
| Train | 2015-2022 | Model fitting |
| Validation | 2023 | Hyperparameter tuning and threshold selection |
| Test | 2024-2025 | Main held-out evaluation |
| Online case study | 2026 onward | Deployment demonstration only |

Additional splits:

- region holdout to test geographic generalization;
- basin holdout for hydrological generalization;
- compound-event holdout for major case studies;
- source holdout to test resilience to missing feeds.

## 5. SEER-Graph Reference Method

## 5.1 Overview

SEER-Graph is the proposed reference method for CLIMATE-OPS-BENCH. It has six layers:

1. **Event memory.** Converts raw feeds into normalized timestamped events with source metadata.
2. **Threat graph.** Links sources, events, regions, hazards, anomalies, mechanisms and impact vectors.
3. **Physically motivated diagnostic features.** Adds interpretable anomaly features for heat, hydrology, wind, air quality and infrastructure exposure.
4. **Physics-ML surrogate field model.** Learns regional wind, thermal, cloud/moisture, hydrology and upper-air coupling fields from gridded forcing data using neural operators, DeepONet or PINN-regularized variants.
5. **Forecast model.** Uses temporal graph encoding and calibrated horizon decoders for 1/3/7-day predictions.
6. **Source-grounded explanation.** Converts predictions and graph evidence into bilingual public and academic briefings.

## 5.2 Physically Motivated Diagnostic Layer

Heat stress:

```text
H_t = f(Tmax, Tmin, RH, apparent_temperature, duration, population_exposure)
```

Hydrology pressure:

```text
Q_t = f(precipitation_accumulation, discharge_anomaly, runoff_proxy, soil_moisture, basin_exposure)
```

Air-quality burden:

```text
A_t = f(PM2.5, PM10, smoke_report, wind_transport, persistence, population_exposure)
```

Storm/wind stress:

```text
W_t = f(gust, sustained_wind, cyclone_distance, pressure_drop, landfall_window, exposure)
```

Compound infrastructure pressure:

```text
C_t = f(H_t, Q_t, A_t, W_t, source_agreement, temporal_persistence, exposure)
```

These are not final risk probabilities. They are physically interpretable features passed to the learning model and must be validated through ablation, calibration and case-study error analysis.

## 5.3 Physics-ML Surrogate Field Layer

The surrogate layer is the proposed route for region-wise climate-flow modelling in the journal version of the work. It avoids making OpenFOAM or any single CFD package a platform dependency. Instead, the benchmark should train fast operator-learning models on historical gridded weather, hydrology, satellite-context and pressure-level fields.

The candidate models are:

- Fourier neural operator for regular gridded fields;
- graph neural operator for irregular country sample points, river points and vector layers;
- DeepONet for mapping forcing functions and spatial coordinates to response fields;
- PINN-regularized variants that penalize implausible advection, smoothness, mass-balance or boundary residuals;
- the deployed reduced-order flow proxy as an interpretable baseline.

The surrogate maps input fields to regional latent fields and residual checks:

```text
(Z_{r,t}, R_{r,t}, U_{r,t}) = S_phi(X_grid, X_sat, X_hydro, X_pressure, M_country)
```

where `Z` contains surrogate wind, thermal, cloud/moisture, discharge and upper-air coupling fields, `R` contains physics-consistency residuals, `U` contains uncertainty estimates and `M_country` is the country or basin mask. These outputs are then encoded with the physical diagnostics and graph state for downstream impact forecasting. The repository-snapshot pilot does not yet report surrogate results; final claims require held-out field errors, rollout stability, residual analysis and downstream forecast-gain ablations.

## 5.4 Source Agreement

For each region, domain and time window:

```text
SA_{r,d,t} = agreement(sources, claims, observations, reports)
```

Source agreement uses:

- number of independent sources;
- consistency of event type, location and time;
- contradiction edges;
- source recency;
- source reliability metadata;
- whether the source is observational, forecast, report, model or social/secondary.

## 5.5 Model Architecture

Recommended implementation:

1. Encode each event with a feature encoder:

```text
z_i = Enc_event(x_i, source_i, domain_i, time_i)
```

2. Encode physically motivated diagnostics:

```text
p_{r,d,t} = Enc_phys(P_{r,d,t})
```

3. Encode surrogate fields, when trained:

```text
s_{r,t} = Enc_surrogate(Z_{r,t}, R_{r,t}, U_{r,t})
```

4. Run typed graph message passing:

```text
h_v^{(l+1)} = sigma(W_self h_v^{(l)} + sum_{rel} sum_{u in N_rel(v)} alpha_{u,v,rel} W_rel h_u^{(l)})
```

5. Aggregate over temporal windows with a temporal encoder:

```text
z_{r,d,t} = TemporalEnc(h_{r,d,t-k:t}, p_{r,d,t-k:t}, s_{r,t-k:t}, SA_{r,d,t-k:t})
```

6. Decode each horizon:

```text
\hat{p}_{r,d}^{(h)} = Calibrate(sigmoid(W_h z_{r,d,t} + b_h))
```

Calibration can use temperature scaling, isotonic regression or beta calibration selected on the validation split.

## 5.6 LLM and Agent Layer

The LLM layer should not be treated as the predictive core. It is a constrained explanation layer.

Inputs:

- model forecasts;
- top graph paths;
- source snippets;
- source metadata;
- uncertainty and calibration outputs;
- persistent memory summary.

Outputs:

- public briefing in English or Chinese;
- academic diagnostic summary;
- evidence table;
- uncertainty and next verification steps.

Required constraints:

- every factual claim must be supported by a supplied source, event or graph edge;
- contradictions must be surfaced, not hidden;
- weak labels must be identified as weak labels;
- the system must not claim official warning authority;
- bilingual responses must preserve the same risk meaning.

## 6. Experiments

## 6.1 Baselines

| Baseline | Purpose |
|---|---|
| Threshold rules | Transparent operational benchmark |
| Climatology | Seasonal normal and historical frequency |
| Persistence | Yesterday or recent-window state |
| Logistic regression | Simple calibrated linear baseline |
| Random forest / XGBoost | Strong tabular baseline |
| LSTM / GRU | Temporal sequence baseline |
| Temporal Fusion Transformer | Attention-based temporal baseline |
| Spatiotemporal GNN without physical features | Graph-only baseline |
| Reduced-order flow proxy | Interpretable advection/shear/vorticity baseline |
| FNO / GNO / DeepONet / PINN-regularized surrogate | Physics-ML field-learning baselines and proposed surrogate variants |
| LLM-only analyst | Tests whether text synthesis alone is insufficient |
| SEER-Graph | Proposed method |

## 6.2 Ablations

| Ablation | Removed component | Research question |
|---|---|---|
| No graph | Threat graph edges | Does relational propagation help? |
| No physically motivated diagnostics | Heat/hydrology/air/wind features | Do interpretable physical features help? |
| No surrogate branch | FNO/GNO/DeepONet/PINN field learner | Do learned regional fields improve downstream forecasts? |
| Reduced-order proxy only | Learned surrogate fields | Are learned fields better than current cheap flow diagnostics? |
| No physics residual | PINN-style residual regularization | Do residual penalties improve stability or calibration? |
| No satellite context | Satellite-derived or raster-aligned cloud context | Does satellite context improve cloud/heat/storm targets? |
| No source agreement | Source reliability and contradiction features | Does source structure reduce false alarms? |
| No report text | Report-language anomaly features | Does text add lead-time or severity signal? |
| No calibration | Calibration layer | Are raw neural probabilities reliable? |
| No agent synthesis | LLM briefing layer | Does explanation improve user usefulness without changing forecast score? |
| English only | Chinese output disabled | Does bilingual support preserve meaning and usability? |

## 6.3 Forecasting Metrics

Anomaly detection:

- AUROC;
- AUPRC;
- F1 at operational threshold;
- missed-event rate;
- false-alarm rate.

Probabilistic forecasting:

- Brier score;
- expected calibration error;
- negative log likelihood;
- reliability diagram;
- sharpness;
- continuous ranked probability score where ensemble or continuous labels exist.

Ranking and decision support:

- top-k domain hit rate;
- normalized discounted cumulative gain;
- lead-time gained against official event date;
- alert burden per true event;
- source agreement at alert time.

## 6.4 Source-Grounding Metrics

| Metric | Definition |
|---|---|
| Supported claim rate | Fraction of factual claims supported by supplied evidence |
| Unsupported claim rate | Fraction of claims not traceable to source, event or graph edge |
| Source precision | Fraction of cited sources that support the claim |
| Source recall | Fraction of important evidence items included in the briefing |
| Contradiction detection | Ability to identify conflicting sources or anomaly interpretations |
| Bilingual consistency | Semantic equivalence between English and Chinese briefings |
| Readability | Grade-level or expert-rated clarity for target audience |
| Actionability | Expert/user rating of whether next steps are useful and non-misleading |

## 6.5 Case Studies

Recommended case-study set:

1. Major heatwave with energy-demand stress and public-health burden.
2. Compound flood event with river-discharge anomaly and urban infrastructure impacts.
3. Tropical cyclone or severe storm with power and transport disruption.
4. Wildfire smoke or dust episode with air-quality transport.
5. A disputed climate anomaly claim requiring source-grounded correction.

Each case study should include:

- event timeline;
- data-source availability;
- model forecast at 7, 3 and 1 days before impact;
- graph paths and source agreement;
- baseline comparison;
- public and academic briefings;
- error analysis.

## 6.6 Minimum Publishable Evaluation

The manuscript should not be submitted as a completed Q1 research article until the following minimum evidence package exists:

1. CLIMATE-OPS-BENCH v0.1 contains at least five historical years and at least three impact domains with fixed temporal, geographic/basin, event and source-holdout splits.
2. All forecast targets are reported at 1-day, 3-day and 7-day horizons, stratified by domain and label strength.
3. At least five matched baselines are evaluated, including threshold rules, climatology, persistence, a calibrated linear model, a tabular machine-learning model and a temporal or graph neural baseline.
4. At least five ablations are reported: no graph, no diagnostic features, no source agreement, no report text and no calibration.
5. Calibration is reported by horizon and domain using Brier score, expected calibration error, negative log likelihood and reliability diagrams.
6. Negative labels are matched by season, region type and non-event windows to reduce inflated discrimination scores.
7. At least three historical case studies include timelines, source availability, 7/3/1-day forecasts, graph paths, baseline comparison and error analysis.
8. At least 200 briefing claims are annotated across English/Chinese, public/academic audiences and hazard domains for supported claims, unsupported claims, source precision/recall, contradiction handling and bilingual consistency.
9. The reproducibility package includes source manifests, licenses/access notes, preprocessing versions, fixed split files, environment files, random seeds, model configurations and repository archive DOI.

## 7. Repository-Snapshot Pilot Results

The pilot benchmark was run with `benchmark/run_snapshot_benchmark.py` on the current Climate Command Center event memory. It produced 691 records, 207 regions, 8 domains, 11 sources and temporal splits of 414 training records, 138 validation records and 139 test records. The target was a same-area, same-domain future high-pressure event at 1/3/7-day horizons. The pilot is a full-stack reproducibility test, not the final multi-year public hindcast.

Because the live snapshot contains repeated warning windows, the 1-day, 3-day and 7-day pilot labels were identical in the current run. This is a useful failure mode: the pipeline works, but the snapshot does not yet contain enough independent historical temporal structure to support generalizable lead-time claims.

## 7.1 Pilot Forecasting Results

The strongest pilot discrimination came from a spatiotemporal graph proxy and calibrated logistic regression rather than SEER-Graph-lite. This negative result is important because it shows that the current threat-graph features are not yet sufficient to claim a forecasting advantage.

| Model | AUROC | AUPRC | Brier | ECE | F1 | False-alarm rate | Missed-event rate |
|---|---:|---:|---:|---:|---:|---:|---:|
| Climatology | 0.648 | 0.639 | 0.275 | 0.208 | 0.707 | 0.453 | 0.000 |
| Persistence | 0.671 | 0.648 | 0.274 | 0.258 | 0.777 | 0.281 | 0.022 |
| Threshold rules | 0.660 | 0.661 | 0.261 | 0.257 | 0.785 | 0.266 | 0.022 |
| Report-text proxy | 0.645 | 0.629 | 0.303 | 0.290 | 0.760 | 0.345 | 0.000 |
| Logistic regression | 0.808 | 0.796 | 0.202 | 0.159 | 0.770 | 0.108 | 0.137 |
| Random forest | 0.725 | 0.686 | 0.245 | 0.231 | 0.800 | 0.273 | 0.000 |
| Temporal MLP | 0.721 | 0.706 | 0.233 | 0.163 | 0.607 | 0.065 | 0.281 |
| Spatiotemporal GNN proxy | 0.806 | 0.799 | 0.207 | 0.159 | 0.764 | 0.094 | 0.151 |
| SEER-Graph-lite | 0.713 | 0.682 | 0.245 | 0.234 | 0.798 | 0.245 | 0.022 |

## 7.2 Pilot Calibration and Ablation Results

Calibration was mixed. For SEER-Graph-lite, isotonic calibration worsened Brier score in this snapshot (raw Brier 0.200; calibrated Brier 0.245), suggesting that calibration should be selected and audited by horizon and domain on a larger validation set.

The ablation results also caution against overclaiming. Removing graph features increased AUPRC by 0.040 and improved Brier score by 0.010 relative to the full SEER-Graph-lite pilot. Removing physically motivated diagnostics increased AUPRC by 0.029 and improved Brier score by 0.004. These results indicate that the current graph and diagnostic features need cleaner historical supervision before they can be claimed as performance-improving components.

| Variant | AUROC | AUPRC | Brier | ECE | Delta AUPRC | Delta Brier | Interpretation |
|---|---:|---:|---:|---:|---:|---:|---|
| Full SEER-Graph-lite | 0.713 | 0.682 | 0.245 | 0.234 | 0.000 | 0.000 | Reference pilot method |
| No graph | 0.764 | 0.721 | 0.235 | 0.234 | +0.040 | -0.010 | Graph features were noisy in the pilot |
| No diagnostic features | 0.749 | 0.710 | 0.241 | 0.230 | +0.029 | -0.004 | Diagnostics need historical validation |
| No source agreement | 0.713 | 0.682 | 0.246 | 0.236 | 0.000 | +0.001 | Source agreement had little effect |
| No report text | 0.736 | 0.700 | 0.249 | 0.236 | +0.019 | +0.004 | Text features did not dominate |
| No categorical context | 0.713 | 0.680 | 0.242 | 0.233 | -0.001 | -0.003 | Categorical context was marginal |

## 7.3 Pilot Source-Grounding and Case Studies

The source-grounding pilot produced 479 weak automatic claim annotations. This is not a substitute for human annotation, but it verifies that the evaluation pipeline can separate constrained evidence-bearing text from deliberately unsupported negative controls.

| Briefing system | Claims | Supported claim rate | Unsupported claim rate | Source precision | Contradiction detection | Bilingual consistency proxy |
|---|---:|---:|---:|---:|---:|---:|
| LLM without evidence constraints | 100 | 0.000 | 1.000 | 0.000 | 0.000 | 1.000 |
| Retrieval-only summary | 260 | 1.000 | 0.000 | 1.000 | 0.000 | NA |
| SEER-Graph agent briefing | 119 | 1.000 | 0.000 | 1.000 | 0.050 | 1.000 |

Four pilot case-study domains were selected from the repository snapshot: fire, hydrology, multi-hazard and heat. Hydrology had the largest number of high-severity events, while heat had lower mean SEER-Graph-lite probabilities despite multiple high-severity diagnostics. These cases are suitable for manuscript examples, but final paper claims require declared historical cases chosen before model inspection.

| Case domain | Events | High-severity events | Top sources | Mean 7-day SEER-Graph-lite probability | Supported claim rate |
|---|---:|---:|---|---:|---:|
| Fire | 206 | 13 | GDACS, NASA EONET, NOAA/NWS | 0.804 | 0.480 |
| Hydrology | 205 | 184 | NOAA/NWS, GDACS, GloFAS scan | 0.967 | 0.861 |
| Multi-hazard | 79 | 53 | NOAA/NWS, GDACS | 0.633 | 1.000 |
| Heat | 75 | 41 | NOAA/NWS, Open-Meteo/GloFAS | 0.316 | 1.000 |

## 8. Deployment Case Study

The Climate Command Center provides deployment-feasibility evidence for the proposed workflow. It demonstrates live evidence capture, persistent memory, graph visualization and bilingual explanation in a real interactive system, but it does not demonstrate forecast skill. The current system includes:

- global multi-hazard operational picture;
- signal-pressure diagnostic score as a transparent live indicator;
- live map and monitored-city weather panels;
- river-discharge surge diagnostics;
- Antarctic anomaly claim-checking;
- bilingual English/Chinese UI and analyst responses;
- source health diagnostics;
- agentic reasoning roles using OpenRouter-supported models when available and local fallback summaries otherwise;
- persistent event memory and chat memory;
- threat knowledge graph visualization and JSON export;
- impact-insights section for public and academic users.

This deployment should be presented carefully. It is not an official warning system and not proof of forecast skill. Its research role is to show operational feasibility, human-facing explanation and reproducibility of live evidence capture.

## 9. Reproducibility Package

Recommended repository structure:

```text
benchmark/
  schema/
    event.schema.json
    region.schema.json
    source.schema.json
    label.schema.json
  ingest/
    ingest_era5.py
    ingest_glofas.py
    ingest_gdacs.py
    ingest_eonet.py
    ingest_usgs.py
    ingest_ibtracs.py
    ingest_openaq.py
    ingest_emdat.py
  export/
    export_event_store.py
    build_region_day_table.py
    build_graph_snapshots.py
  splits/
    train_2015_2022.json
    validation_2023.json
    test_2024_2025.json
  models/
    threshold.py
    persistence.py
    xgboost.py
    temporal_model.py
    seer_graph.py
  evaluation/
    metrics.py
    calibration.py
    source_grounding.py
    ablations.py
  notebooks/
    case_study_heatwave.ipynb
    case_study_flood.ipynb
    case_study_storm.ipynb
```

Minimum commands:

```bash
python benchmark/run_snapshot_benchmark.py
python benchmark/export/export_event_store.py --input server/data/event-store.json --output data/processed/live_snapshot
python benchmark/export/build_region_day_table.py --years 2015 2025 --output data/processed/climate_ops_bench_v0_1
python benchmark/models/threshold.py --config configs/threshold.yaml
python benchmark/models/seer_graph.py --config configs/seer_graph.yaml
python benchmark/evaluation/metrics.py --predictions outputs/predictions --split test
python benchmark/evaluation/source_grounding.py --briefings outputs/briefings --gold data/source_grounding_gold.jsonl
```

The repository-snapshot pilot currently writes:

- `data/processed/climate_ops_bench_v0_1/region_day_domain_records.csv`
- `data/processed/climate_ops_bench_v0_1/source_manifest.json`
- `data/processed/climate_ops_bench_v0_1/split_manifest.json`
- `outputs/benchmark/baseline_metrics.csv`
- `outputs/benchmark/ablation_results.csv`
- `outputs/benchmark/calibration_results.csv`
- `outputs/benchmark/source_grounding_eval.csv`
- `outputs/benchmark/source_grounding_annotations.csv`
- `outputs/benchmark/case_studies.json`
- `outputs/benchmark/benchmark_summary.json`

## 10. Limitations

- Live feeds have outages, changing schemas and retrospective corrections.
- Disaster labels are incomplete and biased toward reported events.
- Weak labels may conflate alert issuance with realized impact.
- Some exposure and infrastructure datasets have licensing restrictions.
- Source-grounded LLM summaries can still omit relevant evidence or phrase uncertainty poorly.
- The repository-snapshot pilot has repeated warning windows, identical 1/3/7-day labels in the current run and weak automatic source-grounding labels.
- The system must not replace official meteorological, hydrological, emergency-management or public-health authorities.
- Q1 journal readiness depends on completed experiments, not the app alone.

## 11. Ethics and Governance

The system should be framed as decision support, not official warning authority. The manuscript should discuss:

- false alarms and unnecessary fear;
- missed events and vulnerable populations;
- multilingual risk communication;
- unequal data availability;
- source transparency;
- privacy for user chat memory;
- safe use of LLM agents;
- clear disclaimers and escalation to official authorities.

## 12. Conclusion

This manuscript defines CLIMATE-OPS-BENCH as a reproducible benchmark for climate-impact forecasting and SEER-Graph as a source-aware temporal threat-graph reference method to evaluate on that benchmark. The repository-snapshot pilot shows that the benchmark runner, baseline suite, calibration analysis, ablations, weak source-grounding annotations and case-study extraction are now executable end to end. The pilot also identifies important limitations: SEER-Graph-lite did not outperform simpler spatiotemporal or logistic baselines, graph-feature ablations improved AUPRC, and the live snapshot lacks independent multi-year temporal structure. The Climate Command Center therefore provides a practical deployment case study, while the next scientific step is to replace the pilot snapshot with a multi-year public hindcast and expert-checked source-grounding annotations.

## References and Data Source Notes

This reference list is a provisional working scaffold generated from the academic-search and citation-agent passes. Before submission, every item should be checked against the publisher page or official dataset page, and the final journal's reference style should be applied.

- [R01] IPCC. 2022. Climate Change 2022: Impacts, Adaptation and Vulnerability. Cambridge University Press. DOI: https://doi.org/10.1017/9781009325844
- [R02] Zscheischler, J. et al. 2018. Future climate risk from compound events. Nature Climate Change 8, 469-477. DOI: https://doi.org/10.1038/s41558-018-0156-3
- [R03] van Ruijven, B. J., De Cian, E. and Wing, I. S. 2019. Amplification of future energy demand growth due to climate change. Nature Communications 10, 2762. DOI: https://doi.org/10.1038/s41467-019-10399-3
- [R04] Staffell, I., Pfenninger, S. et al. 2023. A global model of hourly space heating and cooling demand at multiple spatial scales. Nature Energy 8, 1328-1344. DOI: https://doi.org/10.1038/s41560-023-01341-5
- [R05] Auffhammer, M., Baylis, P. and Hausman, C. H. 2017. Climate change is projected to have severe impacts on the frequency and intensity of peak electricity demand across the United States. PNAS 114, 1886-1891. DOI: https://doi.org/10.1073/pnas.1613193114
- [R06] Dottori, F. et al. 2018. Increased human and economic losses from river flooding with anthropogenic warming. Nature Climate Change 8, 781-786. DOI: https://doi.org/10.1038/s41558-018-0257-z
- [R07] Aguilera, R. et al. 2021. Wildfire smoke impacts respiratory health more than fine particles from other sources. Nature Communications 12, 1493. DOI: https://doi.org/10.1038/s41467-021-21708-0
- [R08] Chen, G. et al. 2025. Long-range PM2.5 pollution and health impacts from the 2023 Canadian wildfires. Nature. DOI: https://doi.org/10.1038/s41586-025-09482-1
- [R09] Harrigan, S. et al. 2020. GloFAS-ERA5 operational global river discharge reanalysis 1979-present. Earth System Science Data 12, 2043-2060. DOI: https://doi.org/10.5194/essd-12-2043-2020
- [R10] Sreeparvathy, V. and Srinivas, V. V. 2022. Meteorological flash droughts risk projections based on CMIP6 climate change scenarios. npj Climate and Atmospheric Science 5, 77. DOI: https://doi.org/10.1038/s41612-022-00302-1
- [R11] Knapp, K. R. et al. 2010. The International Best Track Archive for Climate Stewardship (IBTrACS): Unifying tropical cyclone best track data. Bulletin of the American Meteorological Society 91, 363-376. DOI: https://doi.org/10.1175/2009BAMS2755.1
- [R12] Jones, R. L. et al. 2022. Human and economic impacts of natural disasters: can we trust the global data? Scientific Data 9, 572. DOI: https://doi.org/10.1038/s41597-022-01667-x
- [R13] Rasp, S. et al. 2020. WeatherBench: A benchmark dataset for data-driven weather forecasting. Journal of Advances in Modeling Earth Systems 12, e2020MS002203. DOI: https://doi.org/10.1029/2020MS002203
- [R14] Rasp, S. et al. 2024. WeatherBench 2: A benchmark for the next generation of data-driven global weather models. Journal of Advances in Modeling Earth Systems 16, e2023MS004019. DOI: https://doi.org/10.1029/2023MS004019
- [R15] Bi, K. et al. 2023. Accurate medium-range global weather forecasting with 3D neural networks. Nature 619, 533-538. DOI: https://doi.org/10.1038/s41586-023-06185-3
- [R16] Lam, R. et al. 2023. Learning skillful medium-range global weather forecasting. Science 382, 1416-1421. DOI: https://doi.org/10.1126/science.adi2336
- [R17] Orzechowski, P. and Moore, J. H. 2022. Generative and reproducible benchmarks for comprehensive evaluation of machine learning classifiers. Science Advances 8, eabl4747. DOI: https://doi.org/10.1126/sciadv.abl4747
- [R18] Lim, B., Arik, S. O., Loeff, N. and Pfister, T. 2021. Temporal Fusion Transformers for interpretable multi-horizon time series forecasting. International Journal of Forecasting 37, 1748-1764. DOI: https://doi.org/10.1016/j.ijforecast.2021.03.012
- [R19] Li, Y., Yu, R., Shahabi, C. and Liu, Y. 2018. Diffusion Convolutional Recurrent Neural Network: Data-Driven Traffic Forecasting. ICLR 2018. URL: https://openreview.net/forum?id=SJiHXGWAZ
- [R20] Yu, B., Yin, H. and Zhu, Z. 2018. Spatio-Temporal Graph Convolutional Networks: A Deep Learning Framework for Traffic Forecasting. IJCAI 2018. DOI: https://doi.org/10.24963/ijcai.2018/505
- [R21] Battaglia, P. W. et al. 2018. Relational inductive biases, deep learning, and graph networks. arXiv:1806.01261. URL: https://arxiv.org/abs/1806.01261
- [R22] Wu, Z. et al. 2020. A comprehensive survey on graph neural networks. IEEE Transactions on Neural Networks and Learning Systems 32, 4-24. DOI: https://doi.org/10.1109/TNNLS.2020.2978386
- [R23] Wang, S., Yang, H. and Bai, G. 2025. Construction of intelligent decision support systems through integration of retrieval-augmented generation and knowledge graphs. Scientific Reports 15. DOI: https://doi.org/10.1038/s41598-025-19257-3
- [R24] Lewis, P. et al. 2020. Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks. NeurIPS 2020. URL: https://proceedings.neurips.cc/paper/2020/hash/6b493230205f780e1bc26945df7481e5-Abstract.html
- [R25] Ji, Z. et al. 2023. Survey of hallucination in natural language generation. ACM Computing Surveys 55, Article 248. DOI: https://doi.org/10.1145/3571730
- [R26] Manakul, P., Liusie, A. and Gales, M. J. F. 2023. SelfCheckGPT: Zero-Resource Black-Box Hallucination Detection for Generative Large Language Models. EMNLP 2023. DOI: https://doi.org/10.18653/v1/2023.emnlp-main.557
- [R27] Brier, G. W. 1950. Verification of forecasts expressed in terms of probability. Monthly Weather Review 78, 1-3. DOI: https://doi.org/10.1175/1520-0493(1950)078%3C0001:VOFEIT%3E2.0.CO;2
- [R28] Guo, C., Pleiss, G., Sun, Y. and Weinberger, K. Q. 2017. On Calibration of Modern Neural Networks. ICML 2017. URL: https://proceedings.mlr.press/v70/guo17a.html
- [R29] Gneiting, T. and Raftery, A. E. 2007. Strictly proper scoring rules, prediction, and estimation. Journal of the American Statistical Association 102, 359-378. DOI: https://doi.org/10.1198/016214506000001437
- [R30] Hersbach, H. et al. 2020. The ERA5 global reanalysis. Quarterly Journal of the Royal Meteorological Society 146, 1999-2049. DOI: https://doi.org/10.1002/qj.3803
- [R31] Munoz-Sabater, J. et al. 2021. ERA5-Land: a state-of-the-art global reanalysis dataset for land applications. Earth System Science Data 13, 4349-4383. DOI: https://doi.org/10.5194/essd-13-4349-2021
- [R32] NASA Earth Observatory. Earth Observatory Natural Event Tracker (EONET). URL: https://eonet.gsfc.nasa.gov/
- [R33] GDACS. Global Disaster Awareness and Coordination System. URL: https://gdacs.org/
- [R34] NOAA National Centers for Environmental Information. International Best Track Archive for Climate Stewardship (IBTrACS). URL: https://www.ncei.noaa.gov/products/international-best-track-archive
- [R35] USGS Earthquake Hazards Program. Earthquake feeds and archives. URL: https://earthquake.usgs.gov/
- [R36] OpenAQ. OpenAQ Data Platform and API. URL: https://openaq.org/ and https://docs.openaq.org/about/about
- [R37] EM-DAT. Known issues and limitations: specific biases. Centre for Research on the Epidemiology of Disasters. URL: https://doc.emdat.be/docs/known-issues-and-limitations/specific-biases/
- [R38] Molina-Perez, E. 2023. Harnessing the power of decision-support tools to trigger climate action. Nature Computational Science 3, 461-463. DOI: https://doi.org/10.1038/s43588-023-00460-z
- [R39] UNDRR. 2015. Sendai Framework for Disaster Risk Reduction 2015-2030. URL: https://www.undrr.org/publication/sendai-framework-disaster-risk-reduction-2015-2030
- [R40] ReliefWeb. ReliefWeb API. URL: https://reliefweb.int/help/api
- [R41] ReliefWeb API Documentation. URL: https://apidoc.reliefweb.int/
