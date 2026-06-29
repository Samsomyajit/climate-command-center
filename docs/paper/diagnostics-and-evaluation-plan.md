# Diagnostics and Evaluation Plan

## Method Name

**SEER-Graph**

Full name:

**Source-grounded Environmental Event Reasoning Graph**

## Evaluation Principle

The evaluation must separate four claims:

1. the historical benchmark is reproducible;
2. the forecasting model improves over baselines;
3. probabilities are calibrated;
4. generated briefings are source-grounded and useful.

The LLM/agent layer should be evaluated as an explanation layer. It should not be presented as the main forecasting model.

## Model Overview

SEER-Graph has five scientific layers:

1. **Event memory**
   - stores timestamped events, sources, regions, grid cells, anomaly domains and labels;
   - implemented in prototype form as `server/data/event-store.json`.

2. **Threat graph**
   - links hazards, sources, reports, regions, impact domains, claims and evidence;
   - implemented in prototype form as `server/data/knowledge-graph.json`.

3. **Physical diagnostic layer**
   - transforms raw climate/environmental streams into interpretable heat, hydrology, air-quality, storm, country-geospatial and infrastructure features.

4. **Physics-ML surrogate layer**
   - learns region-wise wind, thermal, moisture/cloud, discharge and upper-air coupling fields from gridded weather, satellite-context and hydrology inputs using neural operators, DeepONet or PINN-regularized variants.

5. **Operational predictive baseline**
   - the current app's `/api/predictions` endpoint produces transparent 24 h, 72 h and 7 d heat, hydrology, drought, storm, geophysical, anomaly and compound watch scores.

6. **Temporal graph forecasting layer**
   - predicts calibrated 1/3/7-day impact vectors.

7. **Source-grounded explanation layer**
   - converts predictions and graph evidence into English/Chinese public and academic briefings.

## Physical and Environmental Diagnostics

## Heat and Cooling Stress

Purpose:

Estimate heat pressure on public health, cooling demand and sustainable energy systems.

Variables:

- maximum temperature;
- minimum temperature;
- apparent temperature;
- humidity;
- wet-bulb proxy;
- heatwave duration;
- nighttime cooling deficit;
- population or energy-demand exposure.

Diagnostic:

```text
heat_pressure = f(apparent_temperature_anomaly, duration, nighttime_deficit, exposure)
```

## Hydrology and Flood Pressure

Purpose:

Estimate flood and river-discharge pressure on communities, transport, wastewater, buildings and infrastructure.

Variables:

- rainfall accumulation;
- river discharge;
- discharge anomaly;
- runoff/soil-moisture proxy;
- basin or urban drainage exposure;
- flood report text.

Diagnostic:

```text
flood_pressure = f(discharge_anomaly, rainfall_accumulation, persistence, exposure, source_agreement)
```

## Air Quality and Smoke Burden

Purpose:

Estimate smoke, dust and pollution burden affecting public health and environmental quality.

Variables:

- PM2.5;
- PM10;
- smoke/dust event label;
- wind speed and direction;
- persistence;
- population exposure.

Diagnostic:

```text
air_quality_burden = f(pm_anomaly, persistence, wind_transport, exposure)
```

## Storm and Wind Stress

Purpose:

Estimate severe storm and wind impacts on energy distribution, transport and infrastructure.

Variables:

- sustained wind;
- gust;
- pressure;
- tropical cyclone track distance;
- landfall timing;
- official alerts and reports.

Diagnostic:

```text
wind_stress = f(gust, cyclone_distance, pressure_drop, exposure, alert_level)
```

## Compound Infrastructure Pressure

Purpose:

Estimate multi-hazard pressure when heat, flood, storm, fire, smoke or geophysical signals overlap.

Diagnostic:

```text
compound_pressure = 1 - product(1 - normalized_domain_pressure)
```

This score measures current signal pressure. It is not a probability of social collapse, global catastrophe or realized disaster.

## Country Geospatial and Jet-Stream Diagnostics

Purpose:

Estimate country-level heatwave, storm, cloud, water, wind, jet-stream and compound signal pressure from a small, reproducible set of polygon-contained sample points.

Variables:

- Natural Earth ISO3 country polygon, bbox and centroid;
- NASA GIBS VIIRS true-color and MODIS cloud-fraction raster layers;
- surface temperature and apparent temperature;
- precipitation, CAPE and pressure tendency;
- total, low, mid and high cloud cover;
- 10 m and 100 m wind speed/direction and gust;
- 250/300 hPa wind, direction and geopotential height;
- modeled river discharge;
- country-specific news/report evidence.
- map-ready surface wind, jet-stream proxy and modeled water-stream vectors.

Diagnostics:

```text
country_heat = f(max_apparent_temperature, exceedance_count_35C, exceedance_count_40C)
country_storm = f(CAPE, gust, precipitation_intensity, pressure_drop)
country_water = f(future_discharge_peak / recent_discharge_median)
country_jet = f(max_wind_250_300hPa, upper_shear, geopotential_context)
country_compound = weighted_sum(country_domain_scores)
```

Reduced-order flow proxies:

```text
advection_index = mean_wind_10m * thermal_gradient
shear_index = abs(mean_wind_100m - mean_wind_10m)
vorticity_proxy = mean_wind_10m * (1 - circular_direction_consistency)
upper_lower_coupling = max_upper_wind_250_300hPa / mean_wind_10m
```

These features do not solve Navier-Stokes equations and should not be described as a trained model. The deployed platform should describe them as reduced-order diagnostics. The paper can extend them into a validated physics-ML surrogate layer based on Fourier neural operators, graph neural operators, DeepONet and/or PINN-style residual regularization.

## Physics-ML Surrogate Diagnostics

Purpose:

Learn fast region-wise field mappings that are more expressive than scalar proxy rules while remaining cheaper than running high-resolution climate or CFD simulations for every query.

Candidate models:

- Fourier neural operator for regular gridded meteorological and hydrological fields;
- graph neural operator for country sample points, river points and vector-network geometry;
- DeepONet for forcing-function-to-response-field scenario sweeps;
- PINN-regularized FNO/GNO/DeepONet variants using advection, smoothness and mass-balance residuals;
- reduced-order proxy baseline using the current advection, shear, vorticity and upper-lower coupling features.

Inputs:

- ERA5/ERA5-Land weather and pressure-level fields;
- GloFAS river-discharge histories and reforecasts;
- satellite cloud context where calibrated products are available;
- country geometry, coverage points and sample masks;
- forecast boundary conditions for 1/3/7-day horizons.

Outputs:

```text
surrogate_field_error = RMSE/MAE/CRPS over held-out regional fields
rollout_stability = multi-step error growth over 1, 3 and 7 days
physics_residual = advection/smoothness/mass-balance consistency proxy
surrogate_uncertainty = ensemble or conformal uncertainty band
downstream_gain = forecast metric improvement after adding surrogate fields
```

Evaluation:

- compare FNO, graph neural operator, DeepONet, PINN-regularized variants and reduced-order proxies on the same temporal and regional splits;
- report field metrics for wind, thermal, cloud/moisture, discharge and upper-air coupling targets;
- report downstream AUROC/AUPRC, Brier score, ECE and lead-time gain after feeding surrogate outputs into SEER-Graph;
- ablate physics residuals, satellite context, upper-air variables, hydrology variables and country sampling density;
- include out-of-distribution tests for held-out countries, basins and extreme-event case studies.

Satellite evaluation requirement:

- distinguish visual satellite raster overlays from quantitative gridded weather diagnostics;
- if claiming satellite image analysis, add a calibrated cloud-mask or cloud-fraction validation task against an accepted satellite product;
- report satellite-layer availability, timestamp lag and cloud-fraction agreement with forecast-grid cloud diagnostics.

## Equations for Paper Draft

## Event Representation

```text
e_i = (x_i, t_i, s_i, r_i, g_i, d_i, u_i, y_i)
```

where:

- `x_i` is the feature vector;
- `t_i` is timestamp;
- `s_i` is source;
- `r_i` is region;
- `g_i` is grid cell;
- `d_i` is impact domain;
- `u_i` is uncertainty/source metadata;
- `y_i` is observed or weak label.

## Graph

```text
G_t = (V_t, E_t, X_t, P_t, S_t)
```

Nodes:

- source;
- event;
- hazard;
- anomaly;
- claim;
- region;
- grid cell;
- impact domain;
- physical mechanism;
- briefing.

Edges:

- observed by;
- reported by;
- located in;
- supports;
- contradicts;
- affects domain;
- contributes to;
- propagates to;
- cites.

## Impact Forecast

```text
\hat{y}_{r,d}^{(h)} = F_\theta(G_{\le t}, X_{\le t}, P_{\le t}, S_{\le t}, h)
```

where:

- `r` is region;
- `d` is impact domain;
- `h` is forecast horizon: 1, 3 or 7 days;
- `P` is physical diagnostic feature set;
- `S` is source agreement feature set.

## Calibration

Brier score:

```text
BS = 1/N sum_i (p_i - y_i)^2
```

Expected calibration error:

```text
ECE = sum_m |B_m|/N |acc(B_m) - conf(B_m)|
```

## Experimental Tables Needed

## Table 1 - Dataset Summary

Columns:

- data source;
- years;
- variables;
- spatial resolution;
- temporal resolution;
- role in benchmark;
- license/access notes.

## Table 2 - Main Forecasting Performance

Rows:

- threshold;
- climatology;
- persistence;
- operational live hybrid baseline V1;
- logistic regression;
- XGBoost;
- LSTM/GRU;
- Temporal Fusion Transformer;
- spatiotemporal GNN;
- LLM-only analyst;
- SEER-Graph.

Columns:

- AUROC;
- AUPRC;
- F1;
- Brier;
- ECE;
- lead-time gain;
- false alarms per true event.

## Table 3 - Ablation Study

Rows:

- full SEER-Graph;
- no graph;
- no physical diagnostics;
- no source agreement;
- no report text;
- no calibration;
- no agent explanation;
- English-only.

Columns:

- AUROC delta;
- Brier delta;
- ECE delta;
- source-grounding delta;
- interpretation.

## Table 4 - Source-Grounding Evaluation

Rows:

- unconstrained LLM;
- retrieval-only summary;
- SEER-Graph agent briefing.

Columns:

- supported claim rate;
- unsupported claim rate;
- source precision;
- source recall;
- contradiction detection;
- bilingual consistency;
- public readability;
- academic actionability.

## Table 5 - Case Studies

Rows:

- heatwave and energy-demand stress;
- flood and river-discharge pressure;
- storm and infrastructure disruption;
- wildfire smoke or dust air-quality burden;
- disputed climate anomaly claim.

Columns:

- event date;
- location;
- dominant domains;
- 7-day prediction;
- 3-day prediction;
- 1-day prediction;
- final impact label;
- explanation quality.

## Evaluation Workflow

1. Build historical benchmark tables.
2. Freeze train/validation/test splits.
3. Train baselines.
4. Train SEER-Graph.
5. Select thresholds and calibration on validation only.
6. Run held-out test evaluation.
7. Run ablations.
8. Generate source-grounded briefings for test cases.
9. Annotate claims and evidence support.
10. Write case-study analysis.

## Readiness Criteria

The paper becomes credible when all of these are true:

- at least 5 historical years are included;
- at least 3 impact domains are evaluated;
- at least 5 baselines are included;
- ablations show which components matter;
- calibration metrics are reported;
- source-grounding is evaluated in English and Chinese;
- historical case studies are shown;
- code and processed split manifests are reproducible.

## What Not To Claim

Do not claim:

- official warning authority;
- deterministic disaster prediction;
- global collapse probability;
- that an isolated anomaly implies global-scale outcome;
- that LLM text alone is the scientific method;
- that live feed counts prove forecast skill.

## What To Claim

Claim:

- source-grounded environmental event memory;
- calibrated 1/3/7-day impact forecasting;
- traceable graph-based reasoning;
- interpretable physical diagnostics;
- bilingual decision-support explanations;
- reproducible hindcast benchmark and deployment feasibility.
