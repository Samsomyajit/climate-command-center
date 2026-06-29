# Datasets and Benchmark Plan

## Benchmark Name

**CLIMATE-OPS-BENCH**

Full name:

**Climate Operations Benchmark for Source-Grounded Environmental Impact Forecasting**

Purpose:

> A benchmark for forecasting climate-driven sustainable energy, environmental and infrastructure impact vectors from multimodal historical and live data streams.

## Why This Benchmark Is Needed

The live Climate Command Center is a strong prototype, but Q1 journal reviewers will ask for reproducible evidence. The benchmark must therefore provide:

- historical data, not only live feeds;
- fixed train/validation/test splits;
- baselines and ablations;
- calibrated 1/3/7-day forecasts;
- source-grounding evaluation;
- reproducible export scripts.

## Core Prediction Tasks

1. **Historical anomaly detection**
   - Input: historical weather, flood, air-quality, storm, seismic and report streams.
   - Output: anomaly label by domain and region.

2. **1/3/7-day impact forecasting**
   - Input: all signals available up to time `t`.
   - Output: calibrated impact vector for `t+1`, `t+3` and `t+7` days.

3. **Top-domain ranking**
   - Input: anomaly features, graph structure, source agreement and exposure features.
   - Output: ranked impact domains requiring attention.

4. **Source reliability and contradiction detection**
   - Input: multiple feeds and report text.
   - Output: agreement score, contradiction flag and evidence trace.

5. **Natural-language risk briefing**
   - Input: forecast output plus sources.
   - Output: public-facing and academic-facing explanations in English and Chinese.

6. **Country-level geospatial forecasting**
   - Input: country polygon sample points, historical gridded meteorology, GloFAS discharge, pressure-level winds and report/news evidence.
   - Output: heatwave, storm, cloud, water, wind, jet-stream and compound scores for 1/3/7-day country-domain horizons.

## Impact Domains

- heat stress;
- hydrology/flood pressure;
- storm/wind stress;
- wildfire/smoke pressure;
- air-quality burden;
- geophysical disruption;
- compound infrastructure and energy-system stress.

## Historical Data Sources

## Weather and Climate

- **ERA5 hourly reanalysis**
  - Use: temperature, wind, precipitation, pressure, humidity, heat stress, storm features and climatological anomaly baselines.
  - Source: https://cds.climate.copernicus.eu/datasets/reanalysis-era5-single-levels

- **ERA5-Land**
  - Use: land-surface temperature, soil moisture, runoff, snow, evaporation and land-surface hazard proxies.
  - Source: https://cds.climate.copernicus.eu/datasets/reanalysis-era5-land

- **WeatherBench 2**
  - Use: standardized ML weather evaluation and comparison with weather forecasting baselines.
  - Source: https://github.com/google-research/weatherbench2
  - Paper: https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2023MS004019

- **Natural Earth 110m Admin 0 Countries**
  - Use: ISO3 country polygons, country bbox/centroid and reproducible country sample-point manifests.
  - Source: https://www.naturalearthdata.com/

- **NASA GIBS**
  - Use: near-real-time and historical satellite GIS layers, including VIIRS true color and MODIS cloud fraction, for cloud/scene context and case-study figure panels.
  - Source: https://earthdata.nasa.gov/gibs

- **ERA5 pressure-level fields**
  - Use: 250/300 hPa wind and geopotential-height context for historical jet-stream proxy features.
  - Source: https://cds.climate.copernicus.eu/

## Flood and Hydrology

- **GloFAS historical and forecast products**
  - Use: river discharge, flood exceedance, discharge anomaly and basin pressure.
  - Source: https://global-flood.emergency.copernicus.eu/

- **GDACS flood events**
  - Use: flood event labels and severity reports.
  - Source: https://gdacs.org/

## Tropical Cyclones and Severe Storms

- **IBTrACS**
  - Use: tropical cyclone track, intensity, wind, pressure and landfall features.
  - Source: https://www.ncei.noaa.gov/products/international-best-track-archive

- **NHC/JTWC archives where available**
  - Use: advisories, storm histories and report text.

## Air Quality, Fire and Smoke

- **OpenAQ**
  - Use: PM2.5, PM10 and other station-based air-quality measurements.
  - Source: https://openaq.org/

- **NASA EONET**
  - Use: wildfire, dust storm, volcano and other natural-event metadata.
  - Source: https://eonet.gsfc.nasa.gov/

## Disaster and Impact Records

- **GDACS**
  - Use: sudden-onset disaster alerts and coordination reports.
  - Source: https://gdacs.org/

- **EM-DAT**
  - Use: disaster occurrence and impact records.
  - Source: https://www.emdat.be/

- **ReliefWeb and official reports**
  - Use: narrative impact reports, source-grounding text and case-study evidence.

## Geophysical

- **USGS earthquake catalogue**
  - Use: magnitude, depth, location and event timing for geophysical disruption pressure.
  - Source: https://earthquake.usgs.gov/

## Exposure and Infrastructure

Use only reproducible and license-compatible layers:

- population grids;
- OpenStreetMap-derived infrastructure where acceptable;
- urban boundaries;
- river basins;
- energy infrastructure or facility layers only if license permits release or derived features.

## Deployment Data Sources

The current repository provides a live deployment sample:

- `server/data/event-store.json`;
- `server/data/knowledge-graph.json`;
- `server/data/agent-runs.json`;
- `server/data/actionable-insights.json`.

These files define the operational schema and deployment case study. They should not be treated as the full historical benchmark.

## Labels

## Weak Labels

- official alert;
- observed disaster record;
- threshold exceedance;
- named storm landfall;
- high AQI exceedance;
- discharge threshold exceedance;
- report-language severity terms.

## Stronger Labels

- confirmed impact report;
- evacuation or shelter order;
- infrastructure or energy outage;
- road, school, airport or port closure;
- flood or storm damage report;
- public-health or air-quality advisory;
- official post-event assessment.

## Feature Families

1. Meteorological:
   - temperature;
   - apparent temperature;
   - precipitation;
   - wind speed/gust;
   - humidity;
   - pressure fields.

2. Hydrological:
   - river discharge;
   - discharge anomaly;
   - rainfall accumulation;
   - runoff/soil moisture proxies.

3. Air quality and smoke:
   - PM2.5;
   - PM10;
   - smoke/dust labels;
   - persistence;
   - wind transport alignment.

4. Storm and geophysical:
   - cyclone distance;
   - wind and pressure;
   - earthquake magnitude/depth;
   - proximity to exposed population or infrastructure.

5. Sustainable energy and infrastructure:
   - heat/cooling-load proxy;
   - grid-demand stress proxy;
   - flood/storm exposure;
   - critical infrastructure proximity.

6. Text:
   - anomaly language;
   - severity phrases;
   - contradiction patterns;
   - source reliability;
   - entity and relation extraction.

7. Graph:
   - node type;
   - edge type;
   - source agreement;
   - temporal persistence;
   - cross-domain propagation.

8. Country geospatial and physics-ML-ready flow:
   - Natural Earth ISO3 country ID;
   - centroid and polygon-contained sample points;
   - NASA GIBS satellite layer ID, date and raster provenance;
   - dense country coverage points for heat/cloud/weather/upper-air diagnostics;
   - 24 h, 72 h and 7 d heat/storm/cloud/water/wind/jet scores;
   - upper-air 250/300 hPa wind maxima and shear;
   - discharge surge ratio versus recent median;
   - surface wind, jet-stream and water-stream map vectors;
   - advection, shear, vorticity and upper-lower coupling proxies;
   - country-specific news/report retrieval metadata.

9. Surrogate modelling targets:
   - regular gridded ERA5/ERA5-Land input tensors for temperature, pressure, humidity, wind, precipitation and cloud variables;
   - pressure-level tensors for 250/300 hPa jet-stream and geopotential-height fields;
   - GloFAS discharge fields and river-network-aligned samples;
   - satellite cloud or cloud-fraction context where calibrated products are available;
   - country masks, sample-point graphs and river/wind vector graphs;
   - held-out target fields for 1, 3 and 7 day surrogate rollout;
   - physics-residual metadata for advection, smoothness and mass-balance proxy checks.

Important notation:

The deployed flow features are reduced-order diagnostics. They should not be described as full CFD, a trained neural operator, DeepONet or a PINN. For the paper, the benchmark should add surrogate-training tensors and evaluate FNO, graph neural operator, DeepONet and PINN-regularized variants against the reduced-order proxy baseline.

## Benchmark Splits

## Temporal Split

Recommended:

- Train: 2015-2022
- Validation: 2023
- Test: 2024-2025
- Online deployment: 2026 onward

Avoid random splitting because leakage across time will inflate performance.

## Regional Split

Hold out selected regions, cities or basins to test geographic generalization.

## Event Split

Hold out major compound events as case studies.

## Source-Holdout Split

Remove one feed family during testing to measure robustness to feed outage.

## Baselines

1. Threshold rules
2. Climatology baseline
3. Persistence baseline
4. Logistic regression
5. Random forest / XGBoost
6. LSTM / GRU
7. Temporal Fusion Transformer
8. Spatiotemporal graph baseline
9. LLM-only analyst baseline
10. Proposed SEER-Graph

## Metrics

## Anomaly Detection

- AUROC;
- AUPRC;
- F1 at operational threshold;
- false-alarm rate;
- missed-event rate.

## Forecasting

- Brier score;
- expected calibration error;
- negative log likelihood;
- lead-time gained;
- top-k hit rate;
- rank correlation for severity ordering.

## Source-Grounding

- supported claim rate;
- unsupported claim rate;
- source precision;
- source recall;
- contradiction detection;
- bilingual consistency;
- readability;
- actionability.

## Minimum Publishable Dataset

For a realistic Q1 paper:

- at least 5 historical years;
- at least 3 impact domains;
- at least 5 baselines;
- at least 5 ablations;
- at least 3 historical case studies;
- source-grounding evaluation in English and Chinese;
- reproducible scripts and fixed splits.
