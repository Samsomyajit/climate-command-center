# Climate Sentinel OPS Wiki

## Project Summary

Climate Sentinel OPS is an experimental climate and disaster situational-awareness platform. It combines public disaster feeds, live weather diagnostics, earthquake monitoring, country-scale geospatial analytics, satellite GIS overlays, hydrology proxies, jet-stream diagnostics, predictive ranking models, LLM agents and a knowledge graph into one operational dashboard.

The platform is not an official warning authority. Its role is to organize signals, expose uncertainty, support research, and help users ask better questions about evolving hazards.

## Architecture

```text
React / Vite dashboard
  |
  |-- Leaflet geospatial map
  |-- dashboard views, account tiers, multilingual UI
  |-- satellite and diagnostic layers
  |
Express API server
  |
  |-- feed normalization and caching
  |-- Open-Meteo / flood / pressure-level diagnostics
  |-- GDACS, EONET, USGS and news connectors
  |-- region analytics and prediction endpoints
  |-- LLM agent orchestration through OpenRouter
  |
Research layer
  |
  |-- event-store benchmark export
  |-- hindcast protocols
  |-- paper figures and diagnostics
  |-- knowledge graph and impact summaries
```

## Core Views

- **Global Overview**: Catastrophe Pressure Index, event feed counts, city diagnostics, anomaly summaries and Antarctic claim checking.
- **Live Hazard Map**: hazards, earthquakes, cities, countries, satellite overlays, coverage layers and region analytics.
- **Climate Diagnostics**: weather, flood, polar and climate context.
- **Predictive Models**: 24 h, 72 h and 7 d hybrid ranking scores for heat, hydrology, drought, storm, geophysical and compound watches.
- **Drought & Rural**: farmer-oriented drought and rainfall-deficit screening with multilingual alert text.
- **AI Analyst**: agentic summaries and operational interpretation.
- **Knowledge Graph**: threat entities, links, evidence and memory context.
- **Impact Insights**: textual and visual synthesis for researchers and non-specialists.
- **Account & Plans**: Free, Pro and Plus subscription UX prototype.
- **Data & Method**: source health, methodology notes and limitations.

## Data Sources In Use

- GDACS humanitarian disaster alerts
- NASA EONET natural-event catalogue
- USGS M4.5+ earthquake feed
- Open-Meteo weather forecasts
- Open-Meteo pressure-level variables for upper-air jet proxies
- GloFAS/Open-Meteo river discharge
- Natural Earth country polygons
- NASA GIBS VIIRS true-color and MODIS cloud-fraction GIS layers
- Google News RSS search context
- WMO, IPCC and Global Tipping Points reports for assessment context

## Database Expansion Roadmap

To strengthen disaster and earthquake prediction research, add redundant source families:

- **Seismic**: USGS ComCat historical archive, ISC Bulletin, GEM Global Active Faults, IRIS/FDSN waveform metadata, EMSC, national seismic networks.
- **Disaster catalogues**: EM-DAT, DesInventar, NOAA/NCEI Storm Events, IBTrACS tropical cyclone tracks, ReliefWeb, Copernicus Emergency Management Service, IFRC GO.
- **Satellite and reanalysis**: Copernicus ERA5, Sentinel-2, Sentinel-3, Sentinel-5P, VIIRS active fires, MODIS land surface temperature, IMERG precipitation, SMAP soil moisture.
- **Hydrology and drought**: GloFAS, Copernicus Global Drought Observatory, GRACE terrestrial water storage, CHIRPS rainfall, FAO WaPOR.
- **Exposure and vulnerability**: WorldPop, GHSL, OpenStreetMap critical infrastructure, night-time lights, crop calendars and administrative boundaries.
- **Reports and social signal**: ReliefWeb, GDACS reports, official CAP feeds, verified agency posts, GDELT and multilingual news connectors.

## Prediction Improvement Path

The current app uses transparent hybrid ranking scores. To make the predictions scientifically stronger:

1. Export live `event-store.json` into a historical benchmark table.
2. Join each event with antecedent weather, hydrology, satellite, reanalysis and news features.
3. Create labelled hindcast targets for anomaly detection and 1/3/7-day impact forecasting.
4. Compare baselines: persistence, climatology, logistic regression, gradient boosting, temporal CNN/Transformer, graph neural network and neural operator surrogate.
5. Calibrate probabilities with reliability diagrams, Brier score, expected calibration error and conformal intervals.
6. Evaluate source grounding and hallucination risk for LLM agent outputs.
7. Publish scripts, frozen data manifests, model cards and reproduction instructions.

## Neural-Operator and CFD-Inspired Direction

The platform should describe current flow diagnostics as reduced-order indicators, not full CFD. The research-grade extension is:

- train Fourier Neural Operator, Graph Neural Operator or DeepONet surrogates on ERA5/GloFAS/weather fields;
- use PINN-style residual checks for mass continuity, advection consistency and hydrology constraints;
- represent countries and watersheds as graphs with wind, river and exposure edges;
- compare surrogate outputs with reanalysis and operational forecasts;
- reserve full CFD/HPC coupling for regional case studies where boundary conditions and terrain data are available.

## Publication Figures

Recommended wiki and manuscript figures:

- platform architecture diagram;
- data-source and model-orchestration graph;
- knowledge graph visualization;
- global hazard pressure time series;
- country-scale geospatial heat/cloud/storm/wind/water/jet panels;
- calibration and reliability plots;
- LLM response quality and grounding metrics;
- ablation study across feed families and agent modules;
- case studies for earthquake, flood, drought and compound heat-storm events.

Generated figure scripts and outputs are maintained under `docs/paper/`.

## Subscription Tiers

- **Free**: limited dashboard, basic map, source health and public context.
- **Pro, $5.50/month**: all major diagnostics, AI analyst, knowledge graph, predictive models and full regional analytics.
- **Plus, $9.99/month**: all Pro features plus future advanced exports, early model updates, deeper agent workflows and premium research features.

Current plan switching is local prototype state. Production monetization must enforce plans on the backend.

## Legal and Operational Notice

Climate Sentinel OPS is proprietary software.

```text
Copyright (c) 2026 Somyajit Chakraborty and Climate Sentinel OPS Ltd.
All rights reserved.
```

Predictions are experimental decision-support signals, not official emergency warnings. Users must follow national meteorological, hydrological, seismic and civil-protection authorities.
