# Academic Search Evidence Brief

Task scope: literature, dataset, benchmark, and evaluation evidence for strengthening
`docs/paper/sustainable-energy-environment-q1-paper.md` toward a Q1 sustainable
energy / environment submission. This brief does not edit the manuscript. Other
agents are working in parallel in `docs/paper/agent-outputs/`; do not revert their
edits or overwrite their deliverables.

Date: 2026-06-16

Workflow note: used the `nature-academic-search` multi-source-search workflow. The
session did not expose the named academic-search MCP tools, so I used the skill's
T1-first logic with official dataset pages, DOI/publisher records, and the
stdlib OpenAlex fallback. Preflight checks for PubMed E-utilities, CrossRef REST,
and arXiv API were reachable.

## Executive Takeaways

The paper is directionally viable for Sustainable Cities and Society / Sustainable
Energy Technologies and Assessments / Energy and AI only if the dashboard is
framed as deployment and the scientific contribution is a reproducible hindcast
benchmark plus calibrated impact forecasting.

The strongest evidence path is:

1. Build CLIMATE-OPS-BENCH from public historical data with fixed temporal,
   regional, basin, event, and source-holdout splits.
2. Use ERA5/ERA5-Land, GloFAS, IBTrACS, USGS, CAMS/OpenAQ, EM-DAT, ReliefWeb,
   EONET, and carefully selected exposure/energy-outage layers.
3. Compare against transparent rules, climatology, persistence, XGBoost, LSTM/GRU,
   Temporal Fusion Transformer, and at least one spatiotemporal GNN.
4. Report calibration at every horizon and domain, not just AUROC/AUPRC.
5. Evaluate the LLM layer separately using attribution/source-grounding metrics
   and bilingual consistency annotation.

Do not submit claims of forecast skill until hindcast results exist. Live event
counts and graph counts support feasibility only.

## High-Value Sources Grouped By Topic

### Climate Risk, Reanalysis, and Weather Benchmarks

1. **IPCC AR6 WGI, Chapter 11: Weather and Climate Extreme Events in a Changing
   Climate**. Use for climate-extreme framing and physical hazard categories.
   Link: https://www.ipcc.ch/report/ar6/wg1/chapter/chapter-11/

2. **IPCC AR6 WGII Summary for Policymakers**. Use for climate-resilient
   development, adaptation, urban/infrastructure vulnerability, and risk framing.
   Link: https://www.ipcc.ch/report/ar6/wg2/

3. **ERA5 reanalysis**. Use as the main meteorological hindcast backbone:
   temperature, wind, precipitation, pressure, humidity, heat, storm, and anomaly
   features. Official data page:
   https://cds.climate.copernicus.eu/datasets/reanalysis-era5-single-levels
   Core paper: Hersbach et al., "The ERA5 global reanalysis", QJRMS, 2020,
   DOI: https://doi.org/10.1002/qj.3803

4. **ERA5-Land**. Use for land-surface variables, soil moisture, runoff,
   evaporation, snow, and land hazard proxies. Official data page:
   https://cds.climate.copernicus.eu/datasets/reanalysis-era5-land
   Core paper: Munoz-Sabater et al., ESSD, 2021,
   DOI: https://doi.org/10.5194/essd-13-4349-2021

5. **WeatherBench 2**. Use as the benchmark-design exemplar for standardized
   data-driven weather evaluation, not as the same target task. Rasp et al.,
   JAMES, 2024, DOI: https://doi.org/10.1029/2023MS004019
   Code/site: https://github.com/google-research/weatherbench2

6. **WeatherBench**. Use to cite the original weather-forecast benchmark idea and
   common evaluation practices. Rasp et al., JAMES, 2020,
   DOI: https://doi.org/10.1029/2020MS002203

7. **GraphCast**. Use in related work as evidence that data-driven weather
   forecasting has matured, while clearly distinguishing SEER-Graph's impact
   forecasting target. Lam et al., Science, 2023,
   DOI: https://doi.org/10.1126/science.adi2336

### Hydrology, Disaster, Cyclone, and Report Evidence

8. **GloFAS / Copernicus Emergency Management Service global flood products**.
   Use for river-discharge hindcast, flood pressure, discharge anomaly, and
   basin-level lead-time experiments. Official portal:
   https://global-flood.emergency.copernicus.eu/
   Reanalysis paper: Harrigan et al., ESSD, 2020,
   DOI: https://doi.org/10.5194/essd-12-2043-2020

9. **NASA EONET**. Use for event metadata on fires, storms, volcanoes, sea/lake
   ice, severe storms, and other natural events; best as event/report evidence,
   not a complete impact label source. API: https://eonet.gsfc.nasa.gov/docs/v3

10. **GDACS**. Use for global disaster alerts and coordination context. Treat as
   a live/near-real-time alert source and case-study evidence unless a stable
   historical export is verified. Link: https://www.gdacs.org/

11. **EM-DAT**. Use for global disaster occurrence and impact labels, especially
   country/event-level stronger labels. Its spatial/temporal granularity is often
   too coarse for daily region-domain labels, so pair with event feeds and reports.
   Link: https://www.emdat.be/

12. **ReliefWeb API**. Use for humanitarian report text, official/NGO source
   snippets, severity language, and source-grounded briefing evaluation. API:
   https://apidoc.reliefweb.int/

13. **IBTrACS**. Use as the canonical global tropical-cyclone best-track source:
   storm track, wind, pressure, landfall proximity, and cyclone history. NOAA page:
   https://www.ncei.noaa.gov/products/international-best-track-archive
   Dataset DOI: https://doi.org/10.25921/82ty-9e16
   Core paper: Knapp et al., BAMS, 2010,
   DOI: https://doi.org/10.1175/2009BAMS2755.1

14. **USGS Earthquake Catalog API**. Use for historical earthquake timing,
   magnitude, depth, location, and geophysical disruption pressure. API:
   https://earthquake.usgs.gov/fdsnws/event/1/

### Air Quality, Smoke, Exposure, and Spatial Units

15. **OpenAQ**. Use for station-based PM2.5/PM10 and air-quality observations.
   Practicality depends on station coverage and API access; it is strongest when
   paired with CAMS or official agency data for sparse regions. Docs:
   https://docs.openaq.org/

16. **CAMS global atmospheric composition reanalysis (EAC4)**. Use for spatially
   complete aerosols, dust/smoke proxies, and atmospheric composition fields when
   OpenAQ station data are sparse. Portal:
   https://ads.atmosphere.copernicus.eu/
   Core paper: Inness et al., ACP, 2019,
   DOI: https://doi.org/10.5194/acp-19-3515-2019

17. **Global Human Settlement Layer (GHSL)**. Use for built-up area, settlement,
   and population exposure features. Link:
   https://human-settlement.emergency.copernicus.eu/

18. **WorldPop**. Use for gridded population exposure and vulnerable-population
   weighting where licensing permits. Link: https://www.worldpop.org/

19. **geoBoundaries**. Use for reproducible administrative boundaries and region
   joins. Link: https://www.geoboundaries.org/
   Paper: Runfola et al., PLOS ONE, 2020,
   DOI: https://doi.org/10.1371/journal.pone.0231866

### Sustainable Energy and Infrastructure Resilience

20. **IEA, Climate Resilience for Energy Security**. Use to justify why energy
   systems need climate-resilience decision support and why extremes matter for
   electricity security. Link:
   https://www.iea.org/reports/climate-resilience-for-energy-security

21. **Panteli and Mancarella, "The Grid: Stronger, Bigger, Smarter?"** Use for
   power-system resilience concepts under extreme weather. IEEE Power and Energy
   Magazine, 2015, DOI: https://doi.org/10.1109/MPE.2015.2397334

22. **Xu et al., "Climate risk assessment of the power sector"**. Use for the
   climate-risk-to-power-sector bridge and to keep the energy-resilience framing
   current. Nature Reviews Electrical Engineering, 2024,
   DOI: https://doi.org/10.1038/s44287-023-00003-8

23. **Event-Correlated Outage Dataset in America**. Use as an optional U.S.-only
   energy-resilience label layer for outage/event coupling; not suitable as a
   global label source. Data.gov page:
   https://catalog.data.gov/dataset/event-correlated-outage-dataset-in-america

### Forecasting and Spatiotemporal Graph Comparators

24. **XGBoost**. Essential tabular ML comparator for physical/source/text/graph
   feature tables. Chen and Guestrin, KDD, 2016,
   DOI: https://doi.org/10.1145/2939672.2939785

25. **Long Short-Term Memory (LSTM)**. Essential temporal neural baseline. Hochreiter
   and Schmidhuber, Neural Computation, 1997,
   DOI: https://doi.org/10.1162/neco.1997.9.8.1735

26. **Temporal Fusion Transformer**. Essential multi-horizon time-series baseline
   for 1/3/7-day forecasts. Lim et al., International Journal of Forecasting, 2021,
   DOI: https://doi.org/10.1016/j.ijforecast.2021.03.012

27. **DCRNN**. Essential spatiotemporal graph baseline with diffusion convolution
   and recurrent forecasting. Li et al., ICLR, 2018. OpenReview:
   https://openreview.net/forum?id=SJiHXGWAZ

28. **STGCN**. Essential graph-convolution temporal baseline. Yu, Yin, and Zhu,
   IJCAI, 2018, DOI: https://doi.org/10.24963/ijcai.2018/505

29. **Graph WaveNet**. Essential adaptive graph spatiotemporal baseline. Wu et al.,
   IJCAI, 2019, DOI: https://doi.org/10.24963/ijcai.2019/264

### Calibration and Source-Grounded LLM Evaluation

30. **Brier score**. Core probabilistic forecast verification metric. Brier,
   Monthly Weather Review, 1950,
   DOI: https://doi.org/10.1175/1520-0493(1950)078%3C0001:VOFEIT%3E2.0.CO;2

31. **On Calibration of Modern Neural Networks**. Use for temperature scaling,
   reliability diagrams, and ECE discussion. Guo et al., ICML, 2017. PMLR:
   https://proceedings.mlr.press/v70/guo17a.html

32. **Attributable to Identified Sources (AIS)**. Use to define whether generated
   claims are supported by supplied evidence. Rashkin et al., Computational
   Linguistics, 2023, DOI: https://doi.org/10.1162/coli_a_00486

33. **ALCE: Enabling LLMs to Generate Text with Citations**. Use for citation
   precision/recall and reproducible citation-grounded generation evaluation.
   Gao et al., EMNLP, 2023, DOI: https://doi.org/10.18653/v1/2023.emnlp-main.398

34. **FActScore**. Use for fine-grained factual precision of long-form generated
   text via atomic claims. Min et al., EMNLP, 2023,
   DOI: https://doi.org/10.18653/v1/2023.emnlp-main.741

35. **RAGAS**. Use as a practical RAG evaluation reference for faithfulness,
   context precision, and context recall, but pair with human annotation for this
   high-stakes domain. Es et al., EACL, 2024,
   DOI: https://doi.org/10.18653/v1/2024.eacl-demo.16

## Practical Hindcast Dataset Recommendations

### Tier A: Core Hindcast Inputs

| Dataset | Practical role | Hindcast practicality | Key cautions |
|---|---|---:|---|
| ERA5 | Main weather/climate feature backbone | High | Large files; define variables, grid, aggregation, and retrieval date |
| ERA5-Land | Land surface, runoff/soil moisture proxies | High | Align grid and time aggregation with ERA5 and GloFAS |
| GloFAS historical/reanalysis | River discharge anomaly and flood pressure | High | Basin mapping and lead-time protocol must be fixed before modeling |
| IBTrACS | Tropical cyclone track and intensity | High | Best for cyclone domains only; landfall labels need spatial joins |
| USGS Earthquake Catalog | Geophysical event features | High | Impact labels still require exposure/report linkage |
| CAMS EAC4 | Gridded aerosol/dust/smoke/air composition proxy | Medium-high | Use when OpenAQ stations are sparse; explain product uncertainty |
| geoBoundaries/GHSL/WorldPop | Spatial joins and exposure weighting | High | Track administrative-version and license metadata |

### Tier B: Labels, Reports, and Source-Grounding Evidence

| Source | Practical role | Hindcast practicality | Key cautions |
|---|---|---:|---|
| EM-DAT | Stronger disaster occurrence and impact labels | Medium | Country/event-level granularity; access/licensing conditions |
| ReliefWeb | Report text, evidence snippets, severity language | Medium-high | Text needs deduplication, source type tagging, and retrieval timestamps |
| EONET | Natural event metadata | Medium | Curated event tracker, not exhaustive impact labels |
| GDACS | Disaster alert context and case-study evidence | Medium | Verify stable historical export/API before treating as benchmark backbone |
| OpenAQ | Station PM observations | Medium | Coverage and sensor density vary by region and year |
| Event-Correlated Outage Dataset in America | U.S. energy outage labels | Medium | U.S.-only; useful for an optional energy-resilience subtask |

### Tier C: Optional or Case-Specific Add-ons

| Source family | Use only if | Caution |
|---|---|---|
| National weather/hydrology/air-quality agencies | You need high-confidence local case studies | APIs and licenses differ by country |
| OpenStreetMap infrastructure | You can release derived features under compatible terms | ODbL attribution/share-alike implications |
| News media | Official/report sources are insufficient for a case study | Treat as T3; do not use as primary label source |
| Social media | A specific, approved communication study is added | Avoid for core benchmark due to ethics, access, and reproducibility |

Minimum publishable dataset: 2018-2025 with at least three domains. Stronger
dataset: 2015-2025 with heat, hydrology/flood, air quality/smoke, cyclone/storm,
geophysical, and optional energy-outage subtask.

## Essential Benchmark Papers and Methods

The benchmark should make two separations explicit:

1. **Weather field forecasting is not the target task.** WeatherBench/GraphCast
   justify standardized data-driven weather evaluation and the maturity of ML
   weather models. SEER-Graph should not claim to outperform GraphCast or ECMWF
   on meteorological fields unless it actually runs those tasks.
2. **Impact forecasting is the target task.** Comparators should forecast the
   same region-day-domain labels at 1/3/7-day horizons.

Recommended comparator stack:

| Comparator | Why it is essential | Minimum implementation |
|---|---|---|
| Threshold rules | Transparent operational baseline | Domain thresholds for heat, discharge, PM, wind, magnitude |
| Climatology | Seasonal historical-frequency baseline | Region x domain x day-of-year/month probabilities |
| Persistence | Hard-to-beat short-horizon baseline | Current/rolling max pressure carried to h=1/3/7 |
| Logistic regression | Calibration-friendly linear baseline | L2-regularized model with validation calibration |
| XGBoost | Strong tabular baseline | Physical, source, text-count, and exposure features |
| LSTM/GRU | Temporal sequence baseline | Region-domain sequences without graph edges |
| Temporal Fusion Transformer | Multi-horizon temporal baseline | Same covariates and horizons as SEER-Graph |
| DCRNN/STGCN/Graph WaveNet | Spatiotemporal graph baselines | Region/basin adjacency and temporal windows |
| LLM-only analyst | Negative control against prompt-only claims | Same retrieved text, no structured model, measured separately |
| Retrieval-only briefing | Source-grounding baseline | Summarize supplied evidence without forecast model |
| SEER-Graph | Proposed method | Event memory + graph + physical diagnostics + source agreement + calibration |

Required ablations:

- No graph edges.
- No physical diagnostics.
- No source agreement/contradiction features.
- No report text.
- No calibration layer.
- No LLM/agent explanation layer.
- English-only briefing layer.

Required metrics:

- Anomaly detection: AUROC, AUPRC, F1, precision, recall, missed-event rate,
  false-alarm rate.
- Forecast calibration: Brier score, ECE, NLL, reliability diagrams, calibration
  stratified by horizon/domain/region/source availability.
- Ranking: top-k domain hit rate, NDCG, rank correlation for graded severity.
- Operational usefulness: lead-time gained, false alerts per true event, alert
  burden at fixed recall.
- Source-grounding: supported claim rate, unsupported claim rate, source
  precision/recall, contradiction detection, bilingual consistency, readability,
  actionability.

## Recommended Source Hierarchy

| Topic | T1 sources to prioritize | T2 sources | T3 or avoid unless necessary | Rule for manuscript claims |
|---|---|---|---|---|
| Climate and extremes | IPCC, WMO, ERA5/ERA5-Land docs, peer-reviewed reanalysis papers, WeatherBench papers | National meteorological agencies, domain reviews | Blogs, unsourced climate commentary | Use IPCC for risk framing; use ERA5-style products for features |
| Hydrology/flood | GloFAS/CEMS docs and papers, official hydrology agencies | GRDC or national gauges where accessible | News-only flood reports | Separate discharge anomaly from realized flood impact |
| Disaster impacts | EM-DAT, GDACS, ReliefWeb, official post-event assessments | EONET, HDX datasets, national disaster agencies | News/social media only | Tag label strength and never equate alerts with confirmed impacts |
| Air quality/smoke | OpenAQ, CAMS, official air-quality agencies | Satellite smoke/fire products, peer-reviewed exposure products | Commercial AQI sites without provenance | Report station coverage, missingness, and product uncertainty |
| Energy resilience | IEA, DOE/EIA/NERC/PNNL, peer-reviewed power resilience papers | U.S./regional outage datasets, utility regulatory filings | Anecdotal outage news | Use outages as optional labels; otherwise claim energy-stress proxy only |
| Graph forecasting | Peer-reviewed DCRNN/STGCN/Graph WaveNet/TFT papers and official code | arXiv methods with reproducible code | Blog model descriptions | Compare on identical labels and splits, not only architecture descriptions |
| Calibration | Brier, reliability diagrams, Guo et al., calibration surveys | Domain-specific calibration tutorials | Unvalidated custom confidence scores | Select thresholds/calibration on validation only |
| Source-grounded LLM evaluation | AIS, ALCE, FActScore, RAGAS plus human annotation | Summarization factuality tools | LLM self-grading alone | Evaluate generated briefings separately from forecast performance |

## Evidence Gaps In The Current Paper

These are the gaps that must be filled before the manuscript can support Q1-level
claims:

1. **Dataset summary table is not yet evidence-bearing.** It must include source,
   years used, variables, spatial/temporal resolution, license/access note,
   retrieval date, preprocessing version, and role in labels/features.

2. **The historical benchmark is currently a protocol, not a result.** The paper
   needs a built dataset with fixed splits and an auditable manifest. Do not
   replace this with live event counts.

3. **Impact labels need a defensible hierarchy.** Weak labels, strong labels,
   negative sampling, label strength, and event deduplication must be explicit.

4. **Energy resilience needs concrete evidence.** Either add a U.S. outage subtask
   using the Event-Correlated Outage Dataset or narrow the claim to energy-stress
   proxies such as heat/cooling stress, flood/storm exposure, and infrastructure
   pressure.

5. **Hydrology must distinguish discharge from impact.** GloFAS discharge anomaly
   is a physical pressure feature; confirmed flood impact needs EM-DAT, GDACS,
   ReliefWeb, official reports, or local records.

6. **Air quality coverage must be documented.** OpenAQ station availability varies
   heavily by region/year. CAMS or official agencies should fill spatial gaps.

7. **Baselines must be run on the same target.** WeatherBench/GraphCast are related
   work, not direct comparators unless the manuscript adds a weather-field task.

8. **Calibration cannot be optional.** A climate-risk decision-support paper needs
   reliability diagrams, Brier/ECE/NLL, and validation-only threshold selection.

9. **Source-grounding needs an annotation protocol.** The paper should define claim
   extraction, evidence support labels, contradiction labels, source precision,
   source recall, and bilingual consistency checks.

10. **Bilingual evaluation needs human or expert checks.** Machine translation
    similarity alone is not enough for public-risk communication; annotate meaning
    preservation and risk-severity preservation.

11. **Generalization tests are missing.** Add temporal test years, region holdouts,
    basin holdouts, compound-event holdouts, and source-holdout stress tests.

12. **Uncertainty and governance need stronger framing.** The system is decision
    support, not official warning authority; include false-alarm, missed-event,
    vulnerable-population, and data-bias risks.

13. **Reproducibility package needs source manifests.** Scripts alone are not
    enough; include raw-source URLs, query parameters, retrieval dates, licenses,
    data versions, checksums where available, and fixed split files.

14. **Q1 status should not be claimed in manuscript text.** Journal quartiles and
    impact metrics change; verify JCR/SJR/Scopus immediately before submission.

## Candidate Search Strings For Continuing Work

### Climate, Weather, and Extremes

```text
("ERA5" OR "ERA5-Land") AND (heatwave OR "extreme heat") AND ("electricity demand" OR "cooling demand" OR "energy demand")
("WeatherBench 2" OR WeatherBench) AND ("data-driven weather forecasting" OR "machine learning weather")
("GraphCast" OR "Pangu-Weather" OR "FourCastNet" OR "GenCast") AND benchmark AND weather forecasting
("compound events" OR "multi-hazard") AND ("climate risk" OR "infrastructure resilience") AND review
```

### Hydrology and Flood Impact

```text
("GloFAS" OR "Global Flood Awareness System") AND ("river discharge" OR reanalysis OR reforecast) AND validation
("flood impact" OR "flood damage") AND ("EM-DAT" OR GDACS OR ReliefWeb) AND machine learning
("discharge anomaly" OR "river flow anomaly") AND ("early warning" OR "flood forecasting") AND benchmark
("basin holdout" OR "ungauged basin") AND ("flood forecasting" OR "rainfall-runoff") AND LSTM
```

### Disaster Labels and Event Evidence

```text
("EM-DAT" AND disaster AND impact AND "data quality")
("ReliefWeb API" OR "humanitarian reports") AND ("natural disaster" OR flood OR cyclone) AND "text mining"
("NASA EONET" OR "Earth Observatory Natural Event Tracker") AND wildfire AND event detection
("GDACS" AND "global disaster alert" AND historical data)
```

### Air Quality, Smoke, and Exposure

```text
("OpenAQ" OR "CAMS reanalysis" OR EAC4) AND PM2.5 AND ("wildfire smoke" OR dust OR "air quality burden")
("air quality forecasting" OR "PM2.5 forecasting") AND ("spatiotemporal graph" OR GNN)
("CAMS global reanalysis" AND aerosol AND smoke AND validation)
("GHSL" OR WorldPop OR geoBoundaries) AND exposure AND ("climate risk" OR disaster)
```

### Energy Resilience and Infrastructure

```text
("climate risk assessment" AND "power sector" AND "extreme weather")
("power outage" AND "extreme weather" AND dataset AND United States)
("energy resilience" OR "power system resilience") AND ("heatwave" OR flood OR storm OR wildfire)
("electricity demand" AND heatwave AND "climate change" AND "machine learning")
```

### Graph Forecasting and Temporal Baselines

```text
("spatiotemporal graph neural network" OR "spatio-temporal GNN") AND forecasting AND benchmark
("DCRNN" OR "STGCN" OR "Graph WaveNet") AND "time series forecasting" AND graph
("Temporal Fusion Transformer" AND "multi-horizon forecasting" AND benchmark)
("heterogeneous graph neural network" AND "event forecasting" AND "source reliability")
```

### Calibration and Decision Metrics

```text
("calibrated forecasting" OR "probabilistic forecasting") AND ("Brier score" OR "expected calibration error") AND climate
("reliability diagram" AND "machine learning" AND "early warning")
("temperature scaling" OR "isotonic regression" OR "beta calibration") AND "neural network" AND forecast
("lead time" AND "false alarm rate" AND "early warning system" AND evaluation)
```

### Source-Grounded LLM Evaluation

```text
("Attributable to Identified Sources" OR AIS) AND "natural language generation"
("ALCE" OR "citation evaluation") AND "large language models" AND "source support"
("FActScore" OR "atomic facts") AND factuality AND "long-form generation"
("RAGAS" AND "faithfulness" AND "context precision" AND "retrieval augmented generation")
("bilingual consistency" OR "cross-lingual consistency") AND "risk communication" AND "large language model"
```

## Suggested Use In The Next Manuscript Pass

1. Convert the high-value sources above into a citation map before editing the
   manuscript body.
2. Add a dataset table with exact product versions and licenses before expanding
   the Methods section.
3. Add a "What is evaluated vs what is deployed" paragraph early in the paper.
4. Keep WeatherBench/GraphCast in related work only; keep direct comparators on
   the same CLIMATE-OPS-BENCH target labels.
5. Add a limitations paragraph stating that 2026 live data is deployment evidence,
   not held-out hindcast test evidence.
