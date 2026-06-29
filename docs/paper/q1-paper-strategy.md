# Two-Paper Publication Strategy

## Decision

The repository should now focus on one main Q1 manuscript in the sustainable energy, climate resilience and environmental decision-support space. The chemical engineering / AIChE idea should be kept as a separate concept document so the papers do not compete with each other.

## Track A - Main Repository Paper

Working title:

**Source-Grounded Spatiotemporal Threat Graphs for Climate-Resilient Sustainable Energy and Environmental Decision Support**

Short title:

**Climate Command Center: A Source-Grounded Threat Graph for Sustainable Climate Risk Intelligence**

Target journals:

1. **Sustainable Cities and Society** - best fit if the paper emphasizes climate resilience, smart environmental decision support, critical infrastructure, public-facing impact intelligence, AI/ML, bilingual communication and urban or regional sustainability.
2. **Sustainable Energy Technologies and Assessments** - good backup if the paper emphasizes energy-system resilience, energy distribution stress, demand/cooling-load risk, climate adaptation and technology assessment.
3. **Energy and AI** - good backup if the final method is clearly AI-centered, with hybrid physical and data-driven modeling for energy/environment systems.
4. **Journal of Environmental Management** - possible backup if the contribution is framed as environmental management and decision support with strong policy/practice implications.

Not recommended as the first target:

- **Sustainable Production and Consumption** because its scope is life-cycle production/consumption systems, and it explicitly excludes several likely main framings such as risk assessment, resilience, safety and digitalisation unless the paper is rewritten around life-cycle sustainability.
- **Journal of Cleaner Production** unless the work is reframed around cleaner production, life-cycle thinking, industrial sustainability and resource efficiency.

Q1 status must be verified in Scopus/SJR/JCR immediately before submission because quartiles and impact metrics change. The paper should not claim a specific quartile in the manuscript text.

## Track A Core Thesis

The app is the operational deployment layer. The paper's research contribution is the reproducible method and benchmark:

> We introduce a source-grounded spatiotemporal threat-graph framework that converts multimodal climate, hazard, environmental and report streams into calibrated 1/3/7-day impact forecasts and evidence-grounded public and academic briefings for sustainable climate-risk decision support.

The current app supports the paper because it already demonstrates:

- live multi-feed ingestion;
- bilingual English/Chinese interface;
- agentic analyst and graph-curator roles;
- persistent chat memory and agent run memory;
- event memory in `server/data/event-store.json`;
- threat knowledge graph in `server/data/knowledge-graph.json`;
- processed actionable insights in `server/data/actionable-insights.json`;
- graph visualization and JSON export;
- mobile wrapper documentation.

As of the local repository snapshot checked on 2026-06-16, the prototype deployment data contained:

- 1495 stored events;
- 231 regions;
- 13 sources;
- 54 anomaly records;
- 7 impact-vector domains;
- 287 knowledge-graph nodes;
- 518 knowledge-graph edges.

These counts are useful for the deployment case study, but they are not enough for a Q1 paper by themselves.

## Track A Publishable Contribution

The manuscript must include six things that go beyond a dashboard:

1. **Historical benchmark dataset**
   - Turn `event-store.json` into a schema and export pipeline.
   - Add historical ERA5, GloFAS, EONET, GDACS, USGS, IBTrACS, OpenAQ and disaster-impact records.
   - Define temporal splits and event-level labels.

2. **Baselines and ablations**
   - Compare against threshold, climatology, persistence, logistic/XGBoost, LSTM/GRU, Temporal Fusion Transformer, spatiotemporal graph and LLM-only baselines.
   - Run ablations removing graph edges, physical diagnostics, source agreement, text reports, calibration and LLM explanation.

3. **Calibrated forecasting metrics**
   - Report AUROC, AUPRC and F1 for anomaly detection.
   - Report Brier score, expected calibration error, negative log likelihood and reliability curves for 1/3/7-day forecasts.
   - Report lead-time gain and false-alarm rate at operational thresholds.

4. **Source-grounding evaluation**
   - Measure whether generated briefings cite only supplied sources.
   - Evaluate unsupported claim rate, contradiction handling, source precision/recall and bilingual consistency.
   - Keep LLM agents as explanation and synthesis components, not the main predictive model.

5. **Reproducibility package**
   - Provide deterministic data export scripts.
   - Provide fixed benchmark splits.
   - Provide model training and evaluation commands.
   - Provide all model cards, configuration files, metrics and case-study notebooks.

6. **Clear method beyond rules and orchestration**
   - Define a named method, event representation, heterogeneous graph, physical feature layer, forecast model and calibration layer.
   - The proposed method should be a trainable spatiotemporal graph model with source-aware evidence constraints, not only manually written rules plus LLM prompts.

## Track A Recommended Method Name

**SEER-Graph**

Full name:

**Source-grounded Environmental Event Reasoning Graph**

Method definition:

SEER-Graph stores climate, disaster, environmental and report events as timestamped evidence nodes; connects them through a heterogeneous region-hazard-source-impact graph; adds physical anomaly diagnostics for heat, hydrology, air quality, storms and critical infrastructure pressure; predicts calibrated impact vectors at 1/3/7-day horizons; and converts outputs into source-grounded bilingual briefings for public and academic users.

## Track A First Submission Framing

For **Sustainable Cities and Society**, the paper should emphasize:

- climate-resilient cities and regions;
- environmental sustainability and social resilience;
- smart-city decision support;
- AI/ML for critical infrastructure and environmental monitoring;
- public-facing risk communication;
- bilingual accessibility;
- sustainable energy and infrastructure stress as one major impact vector.

For **Sustainable Energy Technologies and Assessments**, the paper should emphasize:

- energy infrastructure under climate extremes;
- cooling-load, heatwave and demand-stress proxies;
- energy distribution and reliability under flood, storm and fire conditions;
- system-level technology assessment and operational readiness.

For **Energy and AI**, the paper should emphasize:

- hybrid data-driven and physical modeling;
- digital twinning and big-data analytics of complex energy/environment systems;
- AI safety, reliability and source-grounded explanation.

## Track A Paper Package To Build

Files prepared for this repository:

- `docs/paper/sustainable-energy-environment-q1-paper.md` - full paper-style manuscript draft.
- `docs/paper/sustainable-energy-environment-architecture.md` - architecture and method details.
- `docs/paper/hindcast-benchmark-protocol.md` - historical benchmark and experiment protocol.
- `output/doc/sustainable-energy-environment-q1-paper.docx` - formatted Word manuscript draft.

## Track B - Separate AIChE / Prof. Chen Paper Concept

Working title:

**Differentiable Graph Surrogates for Climate-Triggered Multiphase Dispersion and Process-Safety Digital Twins**

Purpose:

This should be a separate AIChE-oriented paper idea, not the main repository manuscript. It should connect directly to Prof. Chen's strengths in multiphase flow, particle-fluid systems, graph neural networks, differentiable simulation, reduced-order modeling, neural operators, DeepONet, PINNs and intelligent chemical engineering.

Core idea:

Use climate-triggered extreme events as boundary conditions for process-safety-relevant multiphase dispersion scenarios. Train a differentiable surrogate, such as a graph neural operator, Fourier neural operator, DeepONet or PINN-regularized model, to predict plume, particulate, dust, aerosol or gas-solid dispersion consequences under changing wind, temperature, humidity and facility layout conditions. CFD/CFD-DEM or reduced-order simulations can be optional data generators for selected cases, but the paper's main method should be the fast, validated surrogate.

Expected output:

- `output/doc/aiche-prof-chen-paper-idea.docx`

## Immediate Research Step

The next work should be:

1. Freeze the event schema.
2. Export `event-store.json` to CSV/Parquet.
3. Ingest at least 5 historical years.
4. Build temporal train/validation/test splits.
5. Run hindcast anomaly detection and 1/3/7-day impact forecasting.
6. Compare baselines and ablations.
7. Evaluate source-grounded explanations.

This is what moves the work from a strong system prototype to a plausible Q1 journal paper.

## Source Notes

- Sustainable Cities and Society scope includes environmentally sustainable and socially resilient cities, smart cities, resilient environments, clean energy, climate adaptation, decision-support systems, AI/ML applications and critical infrastructure.
- Sustainable Energy Technologies and Assessments welcomes work on energy generation/utilization technologies, energy efficiency and distribution, environmental issues, system analysis and SDG 7 / SDG 13.
- Energy and AI welcomes AI for energy systems, digital twins, big data analytics, hybrid physical and data-driven modeling, AI safety and sustainable development.
- ERA5 provides hourly reanalysis from 1940 onward.
- WeatherBench 2 provides an open benchmark and evaluation framework for data-driven and physical weather forecasts.
- NASA EONET provides continuously updated near-real-time natural event metadata.
- GDACS provides global disaster awareness and coordination information.
- GloFAS provides global river-discharge forecasts and historical/reforecast products.
- IBTrACS provides a unified global tropical cyclone best-track archive.
- OpenAQ provides open air-quality measurements.
- EM-DAT provides global disaster occurrence and impact records.
