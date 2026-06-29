# Citation Map for SEER-Graph Manuscript

Interactive citation browser from strict CNS-family discovery run:
`/private/tmp/climate-command-center-citations/references.html`

Scope detected for the citation-agent pass: CNS and sister journals where possible, meaning Nature Portfolio, the AAAS Science family, and Cell Press. Because this manuscript depends heavily on operational datasets, benchmark infrastructure, calibration metrics, and ML conference methods, several mandatory sources are outside CNS but should still be cited before submission. Search date: 2026-06-16.

Coordination note: other agents may be working in parallel on manuscript, data, or figure tasks. This map is an additive deliverable only; do not revert or overwrite their edits.

## 1. Section-by-Section Citation Needs

| Manuscript section | Citation needs | Priority targets |
|---|---|---|
| Highlights and abstract | One broad climate-risk source; one compound-events source; one data-driven weather benchmark source; one source-grounded AI / hallucination source; one calibration source. | [R01], [R02], [R05], [R06], [R24], [R25], [R27] |
| 1. Introduction | Claims about climate extremes affecting energy, infrastructure, health, air quality, and environmental management need strong background citations. The three-gap framing needs separate support: dashboards vs benchmarks, meteorological forecasts vs impact forecasts, and LLM fluency vs grounding risk. | [R01]-[R06], [R14]-[R15], [R24]-[R26] |
| 1.1 Research Questions | Mostly internal framing; cite benchmark, calibration, source-grounding, and bilingual evaluation precedents if the RQs are retained as claims. | [R13], [R14], [R25]-[R27], [R31]-[R32] |
| 1.2 Contributions | No external citation required for original contributions, but each contribution should point to the literature gap it extends. Avoid implying novelty over all prior climate-risk systems without a scoped review. | [R13]-[R15], [R24]-[R27] |
| 2. Related Work | This section is under-cited. It needs direct citations for WeatherBench/WeatherBench 2, Pangu-Weather, GraphCast, multi-hazard feeds, energy demand, disaster databases, knowledge graphs, spatiotemporal GNNs, and RAG/hallucination literature. | [R13]-[R18], [R08]-[R12], [R19]-[R23], [R24]-[R26] |
| 3. System and Problem Definition | The repository snapshot is internal evidence, not literature. Cite event/graph modeling and decision-support framing. Any live counts must be tied to a reproducible repository snapshot or removed from formal claims. | [R22]-[R23], [R27], internal repo snapshot |
| 3.2-3.4 Event, graph, prediction task | The event tuple and graph formulation are original definitions. Cite graph-network and spatiotemporal forecasting literature for design rationale, not as proof of SEER-Graph. | [R19]-[R23], [R27]-[R29] |
| 4. Data and Benchmark | Every data source row needs either a dataset paper or official dataset/API page. Weak/strong label logic needs disaster-data bias and EM-DAT limitation citations. Splits need leakage/forecasting protocol support. | [R30]-[R41], [R12], [R29] |
| 4.3-4.6 Units, labels, splits | Cite temporal splitting and leakage as standard evaluation practice; cite disaster-data missingness and EM-DAT bias before asserting label reliability. | [R12], [R29], [R37] |
| 5. Method: SEER-Graph | Cite physical diagnostics per domain, graph-network literature, temporal forecasting baselines, calibration methods, and RAG/source-grounding constraints. Do not cite these as proving SEER-Graph performance. | [R03]-[R07], [R19]-[R29] |
| 5.2 Physical diagnostics | Heat, hydrology, air quality, storm/wind, compound pressure each need domain-specific support. The compound-pressure equation should be framed as a diagnostic design choice unless validated experimentally. | [R03]-[R07], [R09], [R11], [R12] |
| 5.3 Source agreement | Needs citations from data fusion, knowledge graphs, and evidence-grounded decision support. Also cite disaster-data incompleteness because source agreement cannot be treated as ground truth. | [R12], [R22]-[R27], [R37] |
| 5.4 Model architecture | Needs method citations for event encoders, typed graph message passing, temporal encoders, horizon decoding, and calibration. | [R19]-[R23], [R27]-[R29] |
| 5.5 LLM and agent layer | Needs RAG, hallucination, source-grounding, and safety/governance citations. The manuscript should state agents explain supplied evidence, not produce official warnings. | [R24]-[R26], [R38]-[R39] |
| 6. Experiments | Each baseline family should have a canonical source or be described as a standard baseline. Metrics require primary calibration/probabilistic forecast citations. Source-grounding metrics need NLP factuality citations. | [R18]-[R23], [R27]-[R29], [R24]-[R26] |
| 6.5 Case studies | Each final case study needs event-specific official reports and source archive URLs. The current manuscript only defines case-study types; final paper must add dated event evidence. | event-specific official reports TBD, [R32]-[R36], [R40]-[R41] |
| 7. Expected Results Tables | No citation needed for empty planned tables, but do not present placeholder rows as findings. Cite data products in Table 1 notes and metrics in captions. | [R27]-[R41] |
| 8. Deployment Case Study | Cite decision-support and warning-authority boundaries; repository facts require a snapshot hash/date or archived release. Avoid claiming forecast skill from app existence. | [R27], [R38]-[R39], internal release DOI TBD |
| 9. Reproducibility Package | Cite WeatherBench/WeatherBench 2, reproducible benchmark methodology, and dataset provenance standards. Add repository archive DOI before submission. | [R13]-[R15], [R31]-[R41], repository Zenodo DOI TBD |
| 10. Limitations | Support claims about feed outages, label incompleteness, exposure licensing, LLM omissions, and official-authority limits. | [R12], [R24]-[R26], [R37]-[R39] |
| 11. Ethics and Governance | Needs official disaster-risk, emergency-warning, AI safety, privacy, and risk-communication references. At minimum cite Sendai Framework and WMO/official-warning guidance. | [R38]-[R39], additional AI governance source TBD |
| 12. Conclusion | Cite only if repeating broad field claims. Original contribution sentence does not need citation, but "moves beyond dashboard aggregation" must be backed by experiments or softened. | [R01], [R13]-[R15], [R27] |

## 2. Claim-to-Reference Mapping Table

Support grades: strong = direct support for the claim; partial = supports a narrower component; background = supports context; internal = repository evidence required; TBD = source still needed; not supported = soften or remove unless evidence is added.

| Claim ID | Section | Major claim needing support | Suggested placeholder(s) | Support grade | Notes |
|---|---|---|---|---|---|
| C01 | Abstract, 1 | Climate extremes disrupt energy systems, infrastructure, public health, air quality, and environmental management. | [R01][R02][R03][R04][R05][R06][R07] | strong/background mix | Use [R01] for broad impacts, [R02] for compound-event framing, [R03]-[R07] for domain examples. |
| C02 | Abstract, 1 | Live dashboards aggregate alerts but often lack reproducible benchmarks, calibrated lead-time evaluation, and auditable explanation. | [R13][R14][R15][R27][R29] | partial | Need a short related-work paragraph; do not overstate "rarely" unless a dashboard review is added. |
| C03 | Abstract, 1.2 | SEER-Graph converts multimodal feeds into event memory and a heterogeneous spatiotemporal knowledge graph. | [R19][R22][R23] | background | This is mostly the authors' method; citations support design rationale only. |
| C04 | Abstract, 3.4, 5.4 | Trainable temporal graph model forecasts calibrated 1/3/7-day impact vectors. | [R19][R20][R21][R27][R28][R29] | background | Must be validated by the manuscript's own experiments before claiming improvement. |
| C05 | Abstract, 5.5, 6.4 | A constrained agent layer can produce source-grounded bilingual briefings evaluated separately from forecasting. | [R24][R25][R26] plus bilingual eval TBD | partial | RAG/hallucination support exists; bilingual risk-communication evaluation needs added sources. |
| C06 | 1 | Heatwaves increase electricity demand, cooling stress, and public-health burden. | [R03][R04][R05] | strong | Good support available from Nature Communications, Nature Energy, PNAS, and IPCC. |
| C07 | 1 | Floods disrupt transport, wastewater, industrial sites, and energy distribution. | [R01][R06][R09][R33] | partial | [R06] supports flood losses; source for wastewater/industrial-site disruption should be added if retained. |
| C08 | 1 | Storms/high winds cause infrastructure damage. | [R01][R11][R34] | partial | Need a storm impact review or event-specific reports for stronger support. |
| C09 | 1 | Wildfire smoke and dust degrade air quality over large regions and affect public health. | [R07][R08][R36] | strong | [R07] supports health effects; [R08] supports long-range wildfire smoke exposure. |
| C10 | 1 | Many public streams monitor hazards, but scientific value requires reproducible historical evaluation. | [R13][R14][R15][R32]-[R36] | partial | Use dataset/API sources for feeds and benchmark papers for evaluation need. |
| C11 | 2.1 | WeatherBench and WeatherBench 2 demonstrate standardized evaluation for data-driven weather forecasting. | [R13][R14] | strong | Add exact citation after first mention. |
| C12 | 2.1 | Recent AI weather systems are benchmarked against physical weather models. | [R14][R15][R16] | strong | Pangu-Weather and GraphCast are directly relevant. |
| C13 | 2.2 | GDACS, NASA EONET, USGS, national services, and humanitarian feeds provide near-real-time hazard data. | [R32][R33][R34][R35][R40] | strong for data existence | Cite official pages, not just papers. |
| C14 | 2.2 | Monitoring systems are not machine-learning benchmarks with fixed labels, splits, baselines, and calibration metrics. | [R13][R14][R27][R29] | partial | This is a gap claim; soften to "are not primarily designed as..." unless a review is added. |
| C15 | 2.3 | Sustainable energy and environmental management require decision support under uncertainty. | [R01][R03][R04][R27][R38] | background | Add one decision-support/climate-services review if final intro leans heavily on this. |
| C16 | 2.4 | Knowledge graphs provide traceable relations among sources, events, regions, hazards, and impacts. | [R22][R23] | background | General graph-network sources support representation, not domain-specific traceability. |
| C17 | 2.4 | Spatiotemporal GNNs can model propagation across regions and interacting domains. | [R19][R20][R21] | background | Current examples are mostly traffic/weather; state transfer carefully. |
| C18 | 2.5 | LLMs can synthesize technical signals but need retrieved evidence and separate grounding evaluation. | [R24][R25][R26] | strong/partial | Strong for hallucination/RAG; risk-briefing domain validation remains needed. |
| C19 | 3.1 | Current Climate Command Center implementation ingests streams, stores events/graph state, supports bilingual UI, agents, and insight visualization. | internal repo snapshot | internal | Cite release tag, commit hash, or archived repository DOI. |
| C20 | 3.2 | Event tuple with feature, timestamp, source, region, grid, domain, uncertainty, and label is a valid benchmark unit. | [R13][R14][R30][R31] | background | Original schema; cite dataset/benchmark precedents. |
| C21 | 3.3 | Threat graph nodes and edges can represent observed-by, located-in, affects, supports, contradicts, propagates-to, co-occurs-with. | [R22][R23][R24] | background | This is design rationale; actual graph quality is internal. |
| C22 | 3.4 | Targets can be binary, ordinal, or continuous depending on label type. | [R27][R29] | background | Add method citation if using ordinal regression or ranking losses. |
| C23 | 4.2 | ERA5, ERA5-Land, WeatherBench 2, GloFAS, GDACS, EONET, USGS, IBTrACS, OpenAQ, EM-DAT, ReliefWeb are appropriate data families. | [R13][R14][R30]-[R41] | strong | Cite every row in the table. |
| C24 | 4.5 | Weak labels include official alerts, thresholds, disaster records, storm landfall, AQ exceedance, discharge anomaly, and report severity phrases. | [R12][R32]-[R37] | partial | Must label as weak and stratify by label strength. |
| C25 | 4.5, 10 | Disaster labels and databases can be incomplete or biased. | [R12][R37] | strong | Mandatory before any EM-DAT/GDACS label claim. |
| C26 | 4.6 | Temporal splits prevent leakage; 2026 live data should be deployment-only. | [R13][R14][R29] | partial | Add ML temporal validation source if reviewers ask. |
| C27 | 5.2 | Heat, hydrology, air-quality, wind, and compound diagnostics are interpretable features rather than risk probabilities. | [R03]-[R09][R27] | partial | Must be presented as feature engineering until validated. |
| C28 | 5.3 | Source agreement can use independent source count, consistency, contradiction edges, recency, reliability metadata, and source type. | [R22][R24][R25][R37] | partial | Needs annotation protocol and error analysis. |
| C29 | 5.4 | Typed graph message passing is a reasonable architecture for heterogeneous threat graphs. | [R19][R22][R23] | background | Add R-GCN or heterogeneous GNN source if implemented. |
| C30 | 5.4 | Temporal encoders and TFT/LSTM/GRU baselines are appropriate for multi-horizon forecasting. | [R18][R20][R21] | background | Cite TFT if retained as a baseline. |
| C31 | 5.4, 6.3 | Calibration can use temperature scaling, isotonic regression, or beta calibration selected on validation. | [R27][R28][R29] | strong for calibration need; partial for method list | Add isotonic and beta calibration citations if those methods are actually used. |
| C32 | 5.5 | LLM agents should not be predictive core or official warning authority. | [R24][R25][R38][R39] | strong/background | Strongly retain. |
| C33 | 6.1 | Threshold, climatology, persistence, logistic regression, XGBoost, LSTM/GRU, TFT, GNN, and LLM-only are valid baseline families. | [R18]-[R21][R27][R29] plus XGBoost TBD | partial | Add canonical XGBoost and LSTM/GRU references if those baselines are implemented. |
| C34 | 6.3 | AUROC, AUPRC, F1, Brier, ECE, NLL, reliability diagrams, sharpness, CRPS, top-k, NDCG are appropriate metrics. | [R27][R28][R29] plus ranking metrics TBD | partial | Add CRPS/NDCG primary references if used. |
| C35 | 6.4 | Supported claim rate, unsupported claim rate, source precision/recall, contradiction detection, bilingual consistency, readability, and actionability evaluate generated briefings. | [R24][R25][R26] plus human-eval protocol TBD | partial | Needs a gold annotation protocol and inter-annotator agreement. |
| C36 | 6.5 | Proposed case studies cover heatwave, flood, storm, wildfire smoke/dust, and disputed anomaly correction. | event-specific sources TBD | TBD | Add official event reports after selecting actual events. |
| C37 | 8 | Deployment demonstrates feasibility but not forecast skill. | internal repo snapshot, [R27], [R38] | strong/internal | Good framing; keep this exact limitation. |
| C38 | 9 | Reproducibility package with schema, scripts, splits, baselines, evaluation, notebooks is required for a credible benchmark paper. | [R13][R14][R29][R31]-[R37] | background | Add repository DOI and software license before submission. |
| C39 | 10 | Live feeds have outages, changing schemas, and retrospective corrections. | [R32]-[R36][R40]-[R41] | partial | Source-specific documentation should be cited in limitations. |
| C40 | 11 | The system should be decision support, not official warning authority, and should address false alarms, missed events, unequal data, privacy, and safe LLM use. | [R38][R39][R24][R25] | background/strong | Add institutional AI governance source if final ethics section is expanded. |

## 3. Mandatory References Before Submission

These should be non-optional in the final manuscript because they anchor the paper's major claims.

1. Broad climate impacts and climate-risk decision context: [R01].
2. Compound hazards and climate-risk framing: [R02].
3. Energy demand and cooling-load impacts: [R03], [R04], [R05].
4. Flood, wildfire smoke, and air-quality impacts: [R06], [R07], [R08].
5. Weather benchmark and AI weather forecast precedents: [R13], [R14], [R15], [R16].
6. Graph/spatiotemporal method precedents: [R19], [R20], [R21], [R22], [R23].
7. LLM source-grounding and hallucination risk: [R24], [R25], [R26].
8. Calibration and probabilistic forecast evaluation: [R27], [R28], [R29].
9. Core data products and live feeds: [R30]-[R41].
10. Disaster database incompleteness/bias: [R12], [R37].
11. Decision-support / warning-authority boundary: [R38], [R39].
12. Internal repository snapshot or archive DOI for Climate Command Center deployment claims: repository DOI or release archive TBD.

## 4. Statements Currently Too Strong or Unsupported

| Current or planned wording | Risk | Suggested change |
|---|---|---|
| "Real-time dashboards can aggregate alerts, but they rarely provide..." | "Rarely" needs a systematic dashboard review. | "Many operational dashboards prioritize situational awareness; this paper evaluates the additional benchmark, calibration, and source-grounding layers needed for research claims." |
| "A physics-informed graph model forecasts calibrated 1/3/7-day impact vectors..." | Reads as completed performance claim before experiments. | "The proposed model is designed to forecast calibrated 1/3/7-day impact vectors; forecast skill must be demonstrated in the hindcast benchmark." |
| "A live deployment demonstrates operational feasibility..." | Feasibility is defensible, but only if repo snapshot is archived. | "A repository-snapshotted deployment case study demonstrates feasibility of live evidence capture and visualization." |
| "CLIMATE-OPS-BENCH bridges live monitoring and reproducible hindcast evaluation." | Acceptable as a proposed contribution, not yet a proven result. | "CLIMATE-OPS-BENCH is designed to bridge..." until data products and baselines exist. |
| "Source agreement reduces false alarms." | Needs ablation evidence. | "Source agreement is evaluated as a feature intended to reduce false alarms." |
| "Bilingual briefings preserve the same risk meaning." | Needs bilingual evaluation and annotator protocol. | "Bilingual consistency is evaluated as a separate outcome." |
| "LLM-only analyst is expected to be weaker and less calibrated." | Expected result, not evidence. | "LLM-only analyst tests whether text synthesis alone is sufficient." |
| "Catastrophe Pressure Index" | "Catastrophe" may overstate operational authority and risk. | Use "signal-pressure diagnostic" unless validated and carefully defined. |
| "Actionable insights for common people and academic users" | "Actionable" can imply official guidance. | "Decision-support insights with disclaimers and links to official authorities." |
| Any Q1/quartile claim in manuscript text | Journal rankings change and are not scientific evidence. | Keep quartile claims in strategy notes only, not manuscript. |

## 5. Suggested Inline Citation Placeholders

Do not insert citations blindly; these are placement targets for the manuscript author after final source screening.

### Abstract

- After "Climate extremes increasingly disrupt sustainable energy systems, urban infrastructure and environmental management...": [R01][R02][R03][R06][R07]
- After "Real-time dashboards can aggregate alerts...": [R13][R14][R27]
- After "source-grounded bilingual briefings...": [R24][R25][R26]
- After "historical hindcast benchmark...": [R13][R14][R30]-[R41]
- After "calibrated forecasting...": [R27][R28][R29]

### Introduction

- Paragraph 1 climate-hazard examples: [R01][R02][R03][R06][R07][R08]
- Dashboard/benchmark gap: [R13][R14][R27][R29]
- Meteorological-to-impact gap: [R01][R03]-[R07]
- LLM grounding gap: [R24][R25][R26]

### Related Work

- WeatherBench/WeatherBench 2: [R13][R14]
- Pangu-Weather and GraphCast: [R15][R16]
- Multi-hazard monitoring feeds: [R32][R33][R34][R35][R40]
- Energy/environment decision support: [R03][R04][R27][R38]
- Knowledge graphs and spatiotemporal learning: [R19][R20][R21][R22][R23]
- RAG/hallucination/source grounding: [R24][R25][R26]

### Data and Benchmark

- ERA5/ERA5-Land/WeatherBench row: [R30][R31][R13][R14]
- GloFAS row: [R09]
- GDACS/EONET/USGS/IBTrACS row: [R32][R33][R34][R35]
- OpenAQ/EM-DAT/ReliefWeb row: [R36][R12][R37][R40][R41]
- Weak/strong labels and bias caveat: [R12][R37]
- Temporal splits/calibration on validation: [R13][R14][R28][R29]

### Method

- Physical diagnostics: [R03][R04][R05][R06][R07][R08][R09]
- Graph formulation and message passing: [R19][R22][R23]
- Temporal encoders and baselines: [R18][R20][R21]
- Calibration layer: [R27][R28][R29]
- LLM/agent explanation layer: [R24][R25][R26][R38]

### Experiments, Limitations, Ethics

- Forecasting metrics: [R27][R28][R29]
- Source-grounding metrics: [R24][R25][R26]
- Label incompleteness and reporting bias: [R12][R37]
- Decision-support boundary and official warning disclaimer: [R38][R39]
- Reproducibility package: [R13][R14] plus repository archive DOI TBD.

## 6. Provisional Reference List

### Climate impacts, energy, hazards, and decision context

[R01] IPCC. 2022. *Climate Change 2022: Impacts, Adaptation and Vulnerability*. Cambridge University Press. DOI: https://doi.org/10.1017/9781009325844

[R02] Zscheischler, J. et al. 2018. Future climate risk from compound events. *Nature Climate Change* 8, 469-477. DOI: https://doi.org/10.1038/s41558-018-0156-3

[R03] van Ruijven, B. J., De Cian, E. and Wing, I. S. 2019. Amplification of future energy demand growth due to climate change. *Nature Communications* 10, 2762. DOI: https://doi.org/10.1038/s41467-019-10399-3

[R04] Staffell, I., Pfenninger, S. et al. 2023. A global model of hourly space heating and cooling demand at multiple spatial scales. *Nature Energy* 8, 1328-1344. DOI: https://doi.org/10.1038/s41560-023-01341-5

[R05] Auffhammer, M., Baylis, P. and Hausman, C. H. 2017. Climate change is projected to have severe impacts on the frequency and intensity of peak electricity demand across the United States. *PNAS* 114, 1886-1891. DOI: https://doi.org/10.1073/pnas.1613193114

[R06] Dottori, F. et al. 2018. Increased human and economic losses from river flooding with anthropogenic warming. *Nature Climate Change* 8, 781-786. DOI: https://doi.org/10.1038/s41558-018-0257-z

[R07] Aguilera, R. et al. 2021. Wildfire smoke impacts respiratory health more than fine particles from other sources. *Nature Communications* 12, 1493. DOI: https://doi.org/10.1038/s41467-021-21708-0

[R08] Chen, G. et al. 2025. Long-range PM2.5 pollution and health impacts from the 2023 Canadian wildfires. *Nature*. DOI: https://doi.org/10.1038/s41586-025-09482-1

[R09] Harrigan, S. et al. 2020. GloFAS-ERA5 operational global river discharge reanalysis 1979-present. *Earth System Science Data* 12, 2043-2060. DOI: https://doi.org/10.5194/essd-12-2043-2020

[R10] Sreeparvathy, V. and Srinivas, V. V. 2022. Meteorological flash droughts risk projections based on CMIP6 climate change scenarios. *npj Climate and Atmospheric Science* 5, 77. DOI: https://doi.org/10.1038/s41612-022-00302-1

[R11] Knapp, K. R. et al. 2010. The International Best Track Archive for Climate Stewardship (IBTrACS): Unifying tropical cyclone best track data. *Bulletin of the American Meteorological Society* 91, 363-376. DOI: https://doi.org/10.1175/2009BAMS2755.1

[R12] Jones, R. L. et al. 2022. Human and economic impacts of natural disasters: can we trust the global data? *Scientific Data* 9, 572. DOI: https://doi.org/10.1038/s41597-022-01667-x

### Weather and ML benchmarks

[R13] Rasp, S. et al. 2020. WeatherBench: A benchmark dataset for data-driven weather forecasting. *Journal of Advances in Modeling Earth Systems* 12, e2020MS002203. DOI: https://doi.org/10.1029/2020MS002203

[R14] Rasp, S. et al. 2024. WeatherBench 2: A benchmark for the next generation of data-driven global weather models. *Journal of Advances in Modeling Earth Systems* 16, e2023MS004019. DOI: https://doi.org/10.1029/2023MS004019

[R15] Bi, K. et al. 2023. Accurate medium-range global weather forecasting with 3D neural networks. *Nature* 619, 533-538. DOI: https://doi.org/10.1038/s41586-023-06185-3

[R16] Lam, R. et al. 2023. Learning skillful medium-range global weather forecasting. *Science* 382, 1416-1421. DOI: https://doi.org/10.1126/science.adi2336

[R17] Orzechowski, P. and Moore, J. H. 2022. Generative and reproducible benchmarks for comprehensive evaluation of machine learning classifiers. *Science Advances* 8, eabl4747. DOI: https://doi.org/10.1126/sciadv.abl4747

[R18] Lim, B., Arik, S. O., Loeff, N. and Pfister, T. 2021. Temporal Fusion Transformers for interpretable multi-horizon time series forecasting. *International Journal of Forecasting* 37, 1748-1764. DOI: https://doi.org/10.1016/j.ijforecast.2021.03.012

### Graph, temporal learning, and source-grounded AI

[R19] Li, Y., Yu, R., Shahabi, C. and Liu, Y. 2018. Diffusion Convolutional Recurrent Neural Network: Data-Driven Traffic Forecasting. *ICLR 2018*. URL: https://openreview.net/forum?id=SJiHXGWAZ

[R20] Yu, B., Yin, H. and Zhu, Z. 2018. Spatio-Temporal Graph Convolutional Networks: A Deep Learning Framework for Traffic Forecasting. *IJCAI 2018*. DOI: https://doi.org/10.24963/ijcai.2018/505

[R21] Battaglia, P. W. et al. 2018. Relational inductive biases, deep learning, and graph networks. arXiv:1806.01261. URL: https://arxiv.org/abs/1806.01261

[R22] Wu, Z. et al. 2020. A comprehensive survey on graph neural networks. *IEEE Transactions on Neural Networks and Learning Systems* 32, 4-24. DOI: https://doi.org/10.1109/TNNLS.2020.2978386

[R23] Wang, S., Yang, H. and Bai, G. 2025. Construction of intelligent decision support systems through integration of retrieval-augmented generation and knowledge graphs. *Scientific Reports* 15. DOI: https://doi.org/10.1038/s41598-025-19257-3

[R24] Lewis, P. et al. 2020. Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks. *NeurIPS 2020*. URL: https://proceedings.neurips.cc/paper/2020/hash/6b493230205f780e1bc26945df7481e5-Abstract.html

[R25] Ji, Z. et al. 2023. Survey of hallucination in natural language generation. *ACM Computing Surveys* 55, Article 248. DOI: https://doi.org/10.1145/3571730

[R26] Manakul, P., Liusie, A. and Gales, M. J. F. 2023. SelfCheckGPT: Zero-Resource Black-Box Hallucination Detection for Generative Large Language Models. *EMNLP 2023*. DOI: https://doi.org/10.18653/v1/2023.emnlp-main.557

### Calibration and forecast evaluation

[R27] Brier, G. W. 1950. Verification of forecasts expressed in terms of probability. *Monthly Weather Review* 78, 1-3. DOI: https://doi.org/10.1175/1520-0493(1950)078%3C0001:VOFEIT%3E2.0.CO;2

[R28] Guo, C., Pleiss, G., Sun, Y. and Weinberger, K. Q. 2017. On Calibration of Modern Neural Networks. *ICML 2017*. URL: https://proceedings.mlr.press/v70/guo17a.html

[R29] Gneiting, T. and Raftery, A. E. 2007. Strictly proper scoring rules, prediction, and estimation. *Journal of the American Statistical Association* 102, 359-378. DOI: https://doi.org/10.1198/016214506000001437

### Data products, monitoring feeds, and governance

[R30] Hersbach, H. et al. 2020. The ERA5 global reanalysis. *Quarterly Journal of the Royal Meteorological Society* 146, 1999-2049. DOI: https://doi.org/10.1002/qj.3803

[R31] Munoz-Sabater, J. et al. 2021. ERA5-Land: a state-of-the-art global reanalysis dataset for land applications. *Earth System Science Data* 13, 4349-4383. DOI: https://doi.org/10.5194/essd-13-4349-2021

[R32] NASA Earth Observatory. Earth Observatory Natural Event Tracker (EONET). URL: https://eonet.gsfc.nasa.gov/

[R33] GDACS. Global Disaster Awareness and Coordination System. URL: https://gdacs.org/

[R34] NOAA National Centers for Environmental Information. International Best Track Archive for Climate Stewardship (IBTrACS). URL: https://www.ncei.noaa.gov/products/international-best-track-archive

[R35] USGS Earthquake Hazards Program. Earthquake feeds and archives. URL: https://earthquake.usgs.gov/

[R36] OpenAQ. OpenAQ Data Platform and API. URL: https://openaq.org/ and https://docs.openaq.org/about/about

[R37] EM-DAT. Known issues and limitations: specific biases. Centre for Research on the Epidemiology of Disasters. URL: https://doc.emdat.be/docs/known-issues-and-limitations/specific-biases/

[R38] Molina-Perez, E. 2023. Harnessing the power of decision-support tools to trigger climate action. *Nature Computational Science* 3, 461-463. DOI: https://doi.org/10.1038/s43588-023-00460-z

[R39] UNDRR. 2015. Sendai Framework for Disaster Risk Reduction 2015-2030. URL: https://www.undrr.org/publication/sendai-framework-disaster-risk-reduction-2015-2030

[R40] ReliefWeb. ReliefWeb API. URL: https://reliefweb.int/help/api

[R41] ReliefWeb API Documentation. URL: https://apidoc.reliefweb.int/

## 7. Follow-up Source Targets Still Needed

- Canonical XGBoost, logistic regression, LSTM/GRU, isotonic calibration, beta calibration, CRPS, NDCG, and ranking-metric references once the exact implemented methods are frozen.
- Bilingual risk communication and cross-language consistency evaluation references.
- Data license/access references for population grids, OpenStreetMap-derived infrastructure, urban boundaries, river basins, and any energy infrastructure layers.
- Event-specific official reports for final case studies.
- Repository archive DOI or immutable release for the Climate Command Center deployment snapshot.
- Publisher-page screening for any candidate found only by Crossref metadata. The strict CNS discovery run produced several irrelevant metadata-only candidates, so those should not be cited without manual abstract/publisher verification.
