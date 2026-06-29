# SEER-Graph Architecture and Method Details

## Purpose

This document defines the technical architecture behind the Sustainable Energy and Environment Q1 paper. It should be used to turn the current app into a reproducible research system without changing the app's current user-facing behavior.

## Method Name

**SEER-Graph**

Full name:

**Source-grounded Environmental Event Reasoning Graph**

Core principle:

> Predictions come from structured event memory, physical diagnostics, graph propagation and calibrated forecasting. LLM agents are used for source-grounded explanation, not as the primary forecasting model.

## System Layers

```text
Layer 0: Public and historical data streams
Layer 1: Event normalization and source registry
Layer 2: Spatiotemporal event memory
Layer 3: Heterogeneous threat knowledge graph
Layer 4: Physical and environmental diagnostic features
Layer 5: Country-level geospatial analytics and reduced-order flow features
Layer 6: Physics-ML surrogate field model
Layer 7: Temporal graph forecasting model
Layer 8: Calibration and uncertainty layer
Layer 9: Source-grounded bilingual explanation layer
Layer 10: Web/mobile Climate Command Center deployment
Operational V1: live hybrid predictive baseline exposed through /api/predictions
```

## Layer 0 - Data Streams

Live and historical streams:

- ERA5 and ERA5-Land for meteorological reanalysis.
- GloFAS historical, reforecast and forecast river-discharge products.
- GDACS for global disaster alerts and reports.
- NASA EONET for natural event metadata.
- USGS for seismic events.
- NOAA IBTrACS for tropical cyclone best-track records.
- OpenAQ for air-quality measurements.
- EM-DAT and ReliefWeb for disaster impacts and narrative reports.
- National weather and emergency-management feeds where available.
- Current app feeds and persisted local event snapshots.
- Natural Earth 110m Admin 0 country polygons for country-level sampling.
- NASA GIBS VIIRS true-color and MODIS Terra cloud-fraction raster overlays for satellite GIS context.
- Open-Meteo pressure-level variables at 250/300 hPa for upper-air jet-stream proxies.
- Country-specific public news/RSS retrieval metadata for source-grounding.

## Layer 1 - Event Normalization

Every incoming record should be converted into a canonical event:

```json
{
  "id": "event:source:region:domain:timestamp",
  "kind": "observation | forecast | alert | report | anomaly | impact | claim",
  "title": "human readable title",
  "timestamp": "ISO-8601",
  "sourceId": "source identifier",
  "sourceName": "source label",
  "regionId": "region identifier",
  "lat": 0.0,
  "lon": 0.0,
  "gridCell": "optional spatial cell",
  "level": "green | yellow | orange | red | unknown",
  "rank": 0,
  "domain": "heat | hydrology | storm | fire | air-quality | geophysical | cryosphere | multi-hazard",
  "url": "source URL",
  "attributes": {
    "score": 0,
    "description": "short source-grounded description",
    "globalEffect": "optional broader implication",
    "raw": {}
  },
  "firstSeen": "ISO-8601",
  "lastSeen": "ISO-8601",
  "observations": 1
}
```

The current repository already stores similar records in `server/data/event-store.json`.

## Layer 2 - Event Memory

Event memory stores:

- events;
- regions;
- sources;
- anomalies;
- impact vectors;
- model runs;
- temporal windows;
- benchmark metadata.

Research additions needed:

- deterministic export to CSV/Parquet;
- schema validation;
- event deduplication rules;
- source versioning;
- temporal split assignment;
- weak-label provenance;
- license/access metadata.

## Layer 3 - Threat Knowledge Graph

Node types:

- `source`;
- `event`;
- `hazard`;
- `anomaly`;
- `claim`;
- `region`;
- `grid_cell`;
- `city`;
- `basin`;
- `impact_domain`;
- `physical_mechanism`;
- `exposure_asset`;
- `model_run`;
- `briefing`.

Edge types:

- `observed_by`;
- `reported_by`;
- `located_in`;
- `near`;
- `affects`;
- `co_occurs_with`;
- `supports`;
- `contradicts`;
- `propagates_to`;
- `increases_pressure_on`;
- `generated_from`;
- `cites`.

Example:

```text
source:noaa-nws -> observed_by -> event:flood-alert
event:flood-alert -> located_in -> region:texas-coast
event:flood-alert -> affects -> domain:hydrology
domain:hydrology -> increases_pressure_on -> impact:infrastructure
briefing:run-123 -> cites -> event:flood-alert
```

The current repository already persists a graph in `server/data/knowledge-graph.json` and visualizes it in the app.

## Layer 4 - Physical Diagnostics

Physical diagnostics turn raw observations into interpretable climate-risk features.

### Heat

Inputs:

- maximum temperature;
- minimum temperature;
- apparent temperature;
- relative humidity;
- wet-bulb proxy;
- consecutive hot days;
- nighttime cooling deficit;
- population or infrastructure exposure.

Features:

```text
heat_anomaly = T_current - climatological_percentile_90(region, day_of_year)
heat_persistence = count(days_above_threshold in last 7 days)
cooling_stress_proxy = apparent_temperature * heat_persistence * exposure_weight
```

### Hydrology

Inputs:

- precipitation accumulation;
- river discharge;
- discharge return-period proxy;
- runoff and soil-moisture proxy;
- basin or urban drainage exposure.

Features:

```text
discharge_anomaly = Q_current / median(Q_history, same_day_window)
rainfall_accumulation_3d = sum(precipitation over last 3 days)
flood_pressure = f(discharge_anomaly, rainfall_accumulation, exposure, source_agreement)
```

### Air Quality and Smoke

Inputs:

- PM2.5;
- PM10;
- ozone where available;
- smoke/dust event labels;
- wind direction and speed;
- persistence.

Features:

```text
pm_anomaly = PM_current - seasonal_baseline(region, day_of_year)
smoke_transport_alignment = cosine(wind_vector, source_to_receptor_vector)
air_burden = f(pm_anomaly, persistence, exposure)
```

### Storm and Wind

Inputs:

- sustained wind;
- gust;
- cyclone track distance;
- pressure;
- landfall timing;
- storm reports.

Features:

```text
wind_pressure = max(gust_threshold_score, cyclone_distance_score, pressure_drop_score)
landfall_window = days_until_nearest_track_intersection
```

### Compound Infrastructure Pressure

Inputs:

- heat pressure;
- hydrology pressure;
- air-quality burden;
- storm/wind stress;
- source agreement;
- temporal persistence;
- exposure.

Feature:

```text
compound_pressure = 1 - product(1 - normalized_domain_pressure_d)
```

This is not a collapse probability. It is a signal-pressure feature for decision support and ranking.

## Layer 5 - Country Geospatial Analytics and Reduced-Order Flow

Operational V1 adds a clickable country-polygon layer and country analytics payload:

```text
GET /api/countries
GET /api/region-analytics/{ISO3}
```

Country sampling:

- Natural Earth 110m Admin 0 polygon for each ISO3 country;
- centroid plus up to eight polygon-contained hydrology sample points;
- up to 36 polygon-contained coverage points for heat, cloud, wind and upper-air diagnostics;
- strict sample caps to avoid overloading live public APIs;
- bbox, centroid, sample points and feed status stored with every payload.

Satellite GIS layer:

- NASA GIBS VIIRS SNPP corrected reflectance true color;
- NASA GIBS MODIS Terra cloud fraction day;
- raster layers shown directly on the map with time-stamped WMTS URLs;
- visual satellite context only in the current build, not calibrated satellite-pixel segmentation.

Country diagnostics:

```text
heatwave_score = f(apparent_temperature_max, exceedance_count_35C, exceedance_count_40C)
storm_score = f(CAPE, wind_gust, precipitation_intensity, pressure_drop)
cloud_score = f(total_cloud_mean, cloud_max, low_mid_high_cloud, trend)
water_score = f(future_discharge_peak / recent_discharge_median)
wind_score = f(10m_wind, 100m_wind, gust, directional_consistency)
jet_score = f(250/300hPa_wind_max, upper_shear, geopotential_context)
compound_score = weighted_sum(domain_scores)
```

Map-ready vectors:

```text
surface_wind_vector = (lat, lon, wind_speed_10m, wind_direction_10m, gust)
jet_stream_vector = (lat, lon, wind_speed_250_300hPa, wind_direction_250_300hPa, geopotential_height)
water_stream_point = (lat, lon, river_discharge_peak / recent_discharge_median)
```

Reduced-order flow proxy:

```text
thermal_gradient = max(T_app_sample) - min(T_app_sample) over country_bbox_diagonal
advection_index = mean_wind_10m * thermal_gradient
shear_index = abs(mean_wind_100m - mean_wind_10m)
vorticity_proxy = mean_wind_10m * (1 - circular_direction_consistency)
upper_lower_coupling = max_upper_wind_250_300hPa / mean_wind_10m
```

This module uses advection, shear and vorticity concepts, but it is not a trained surrogate or full CFD solver. In the deployed app it should be presented as reduced-order feature extraction. In the paper track, these features become inputs, targets and baselines for FNO, GNO, DeepONet and PINN-regularized surrogate models.

Research role:

- creates country-day-domain benchmark features;
- enables country holdout and region holdout experiments;
- provides interpretable physical features for ablations;
- supports paper case studies with maps, horizon cards and source-grounded news context.

Validation path:

- compare country diagnostic scores against historical event/impact labels;
- evaluate sample-density sensitivity;
- ablate pressure-level fields, flood fields, news grounding and reduced-order flow features;
- ablate the physics-ML surrogate branch against reduced-order-only and graph-only variants;
- report AUROC/AUPRC, Brier score, ECE calibration and lead-time gain for 1/3/7-day horizons.

## Layer 6 - Physics-ML Surrogate Field Model

Purpose:

The surrogate layer provides the main physics-ML route for the paper. It should not depend on OpenFOAM at runtime. The current app exposes reduced-order diagnostics; the research extension trains neural operators, DeepONet and PINN-regularized variants that map environmental forcing fields to regional flow and pressure fields.

Candidate model families:

- **Fourier neural operator (FNO):** gridded operator learning over weather, cloud, hydrology and pressure-level fields.
- **Graph neural operator (GNO):** operator learning on irregular country samples, river points, wind vectors and knowledge-graph-linked regions.
- **DeepONet:** branch/trunk operator learning from forcing functions and spatial coordinates to response fields.
- **PINN-regularized surrogate:** adds advection, smoothness, mass-balance or boundary residual penalties to FNO, GNO or DeepONet outputs.
- **Reduced-order proxy model:** the deployed advection, shear, vorticity and upper-lower coupling indicators, used as an interpretable baseline.

Inputs:

```text
X_grid: gridded ERA5/ERA5-Land weather and pressure-level fields
X_sat: satellite cloud or raster-derived context where validated
X_hydro: GloFAS discharge and river-pressure fields
X_country: country geometry, coverage points and sample masks
X_boundary: scenario or forecast forcings
```

Outputs:

```text
Z_surrogate[t, region, field] = surrogate wind, thermal, moisture/cloud, discharge and coupling fields
R_physics[t, region] = physics-consistency residuals
U_surrogate[t, region] = surrogate uncertainty
```

Training objectives:

```text
L_surrogate = L_field + alpha L_rollout + beta L_residual + gamma L_uncertainty
```

where `L_field` measures field reconstruction or forecast error, `L_rollout` measures multi-step stability, `L_residual` penalizes physically implausible advection/shear/mass-balance patterns, and `L_uncertainty` supports calibrated downstream forecasts.

Research role:

- upgrades the work from static proxy diagnostics to evaluated physics-ML modelling;
- supports region-wise scenario sweeps without running high-cost CFD jobs for every user query;
- provides ablation hooks against reduced-order proxies, ordinary GNNs and tabular baselines;
- keeps high-fidelity CFD, WRF or LES simulations as optional training/validation sources rather than required platform dependencies.

## Layer 7 - Forecasting Model

Recommended model family:

- typed temporal graph neural network;
- relational message passing;
- temporal encoder over rolling windows;
- surrogate-field encoder that consumes `Z_surrogate`, `R_physics` and `U_surrogate`;
- horizon-specific decoders for 1, 3 and 7 days;
- calibration layer.

Input tensor groups:

```text
X_event: event features
X_source: source reliability and type features
X_region: region and exposure features
X_physics: physical diagnostics
X_surrogate: physics-ML surrogate fields, residuals and uncertainty
X_text: report-language anomaly embeddings or extracted features
E_graph: typed graph edges
T_window: temporal window indicators
```

Output:

```text
Y_hat[horizon, region, domain] = probability or severity score
```

Operational V1 already implemented in the app:

```text
Y_live[horizon, region, domain] =
  f(weather_thresholds,
    river_surge,
    drought_stress,
    active_event_persistence,
    anomaly_persistence,
    recent_seismic_secondary_watch,
    source_availability)
```

The live implementation is a transparent hybrid baseline rather than the final SEER-Graph model. It should be exported as model-run rows, replayed on historical benchmark windows and compared against climatology, persistence, tabular ML, temporal deep learning and graph models. Its purpose is to make the current app predictive and auditable while the paper develops calibrated historical evidence.

Loss:

```text
L = L_forecast + lambda_1 L_rank + lambda_2 L_calibration + lambda_3 L_graph_regularization + lambda_4 L_surrogate
```

Example loss terms:

- binary cross entropy for event occurrence;
- ordinal cross entropy for level prediction;
- pairwise ranking loss for top-domain ordering;
- Brier loss for calibration;
- graph regularization to penalize unsupported edge attention;
- surrogate residual and rollout losses for the physics-ML branch.

## Layer 8 - Calibration and Uncertainty

Required outputs:

- calibrated probability;
- confidence interval or uncertainty band;
- reliability curve;
- expected calibration error;
- source confidence;
- data availability flag.

Recommended calibration methods:

- temperature scaling for neural outputs;
- isotonic regression for tabular or graph model probabilities;
- beta calibration if validation data is sufficient;
- conformal prediction for set-valued or thresholded warnings.

Operational threshold selection must be performed on the validation split only.

## Layer 9 - Source-Grounded Explanation Layer

Agent roles:

- **Graph Curator:** selects top graph paths, source agreement and contradiction edges.
- **Anomaly Scientist:** explains anomaly features and separates seasonal anomalies from year-over-year or location errors.
- **Forecast Sentinel:** summarizes 1/3/7-day impact forecasts and uncertainty.
- **Briefing Synthesizer:** writes public and academic explanations in English or Chinese.
- **Region Climate Modeler:** interprets selected-country heat, storm, cloud, water, wind, jet-stream and compound diagnostics.
- **Flow Physics Checker:** audits reduced-order flow features and prevents overclaiming as validated CFD, neural-operator, DeepONet or PINN outputs.
- **Physics-ML Surrogate Planner:** designs FNO, GNO, DeepONet and PINN-style surrogate experiments, data requirements and validation checks for selected regions.
- **News Grounding Analyst:** checks country diagnostics against public climate/disaster reports.
- **Public Risk Translator:** converts technical region analytics into plain-language public and academic action briefs.

Allowed context:

- selected events;
- graph paths;
- source URLs;
- calibrated outputs;
- uncertainty metrics;
- persistent memory summaries;
- user language preference.

Disallowed behavior:

- inventing sources;
- issuing official warnings;
- presenting weak labels as confirmed impacts;
- hiding contradictory evidence;
- translating risk categories inconsistently between English and Chinese.

## Layer 10 - Deployment

Deployment outputs:

- overview pressure at a glance;
- live map;
- clickable country polygons and country-level geospatial analytics drawer;
- city weather and river diagnostics;
- anomaly claim-checks;
- graph visualization;
- agent reasoning panel;
- actionable impact insights for common people and academics;
- JSON export;
- mobile app wrapper for Android/iOS builds.

Research role:

The deployment demonstrates feasibility, usability and operational integration. The benchmark and hindcast results demonstrate scientific validity.

## Architecture Figure Captions

### Figure 1. End-to-End System Architecture

Multimodal climate and environmental data streams are normalized into event memory, linked through a heterogeneous threat graph, enriched with physical diagnostics and processed by a calibrated temporal graph model. A source-grounded agent layer translates model outputs into bilingual public and academic briefings, which are displayed in the Climate Command Center.

### Figure 2. SEER-Graph Node and Edge Schema

The graph links sources, events, regions, hazards, physical mechanisms, impact domains, claims and briefings. Evidence and contradiction edges allow generated summaries to be audited against source data.

### Figure 3. Hindcast Evaluation Pipeline

Historical records are converted into region-day-domain records, split temporally into train, validation and test sets, evaluated against baselines and ablations, calibrated on validation data and assessed with source-grounding tests.

## Minimum Implementation Checklist

- [ ] Freeze canonical event schema.
- [ ] Export current event store to research tables.
- [ ] Add historical ingestion scripts.
- [ ] Build graph snapshots for historical windows.
- [ ] Add physical diagnostics.
- [ ] Define labels for 1/3/7-day horizons.
- [ ] Train baselines.
- [ ] Train SEER-Graph.
- [ ] Run ablations.
- [ ] Calibrate probabilities.
- [ ] Evaluate source-grounded briefings.
- [ ] Write case studies.
- [ ] Package reproducibility files.
