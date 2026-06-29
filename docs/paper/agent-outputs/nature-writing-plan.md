# Nature-Writing Revision Plan for the Sustainable Energy/Environment Manuscript

Date: 2026-06-16

Scope: This file synthesizes a Nature-style manuscript revision plan for `docs/paper/sustainable-energy-environment-q1-paper.md`. It does not edit the manuscript, figure files, build script or DOCX.

Inputs used:

- `docs/paper/sustainable-energy-environment-q1-paper.md`
- `docs/paper/q1-paper-strategy.md`
- `docs/paper/publication-figures.md`
- `docs/paper/implementation-roadmap.md`
- `docs/paper/datasets-and-benchmark-plan.md`
- `docs/paper/diagnostics-and-evaluation-plan.md`
- `docs/paper/sustainable-energy-environment-architecture.md`
- `docs/paper/hindcast-benchmark-protocol.md`
- `docs/paper/agent-outputs/academic-search-brief.md`
- `docs/paper/agent-outputs/citation-map.md`
- `docs/paper/agent-outputs/nature-reviewer-report.md`

Skill routing used: `paper_type=methods`, `section=title+abstract+intro+method+experiments+discussion+conclusion`, `language=en`, `journal=nature`.

## Binding Reviewer Constraint

The reviewer report is decisive: the current package is a proposal, protocol and deployment-backed framework, not yet a completed results manuscript. The revised manuscript must not claim forecast skill, calibration, source-grounding quality, bilingual equivalence, decision usefulness or reproducibility until the corresponding experiments and artifacts exist.

Use `AUTHOR_INPUT_NEEDED` wherever a claim needs experimental output.

Do not fabricate numbers, effect sizes, statistical significance, baseline rankings, calibration quality, annotation rates, case-study outcomes, dataset size, source coverage or repository archive identifiers.

## Terminology Ledger

| Canonical term | First-use definition | Variants seen or risk | Decision |
|---|---|---|---|
| SEER-Graph | Source-grounded Environmental Event Reasoning Graph (SEER-Graph) | source-grounded threat graph, graph model, framework | Spell out once, then use `SEER-Graph`. |
| CLIMATE-OPS-BENCH | Climate Operations Benchmark for Source-Grounded Environmental Impact Forecasting (CLIMATE-OPS-BENCH) | benchmark, historical benchmark, hindcast benchmark | Spell out once, then use `CLIMATE-OPS-BENCH`. |
| Climate Command Center | Live deployment layer for evidence capture, visualization and bilingual explanation | app, dashboard, deployment, live system | Use only for deployment feasibility. Do not use as proof of forecast skill. |
| impact vector | Multi-domain target over heat, hydrology/flood, air quality/smoke, storm/wind, fire, geophysical and compound infrastructure pressure | risk vector, impact score, pressure score | Define mathematically and operationally before results. |
| region-day-domain record | Benchmark unit indexed by region, date and impact domain | sample, row, benchmark unit | Use consistently as the unit of analysis. |
| physical diagnostic features | Physically motivated heat, hydrology, air-quality, storm/wind and compound-pressure features | physics-informed features | Use `physically motivated diagnostic features` until validation supports stronger wording. |
| source-grounded briefing | Public or academic generated text constrained by supplied sources, graph paths and uncertainty | agent output, LLM briefing, bilingual briefing | Keep separate from forecasting. |
| weak label | Label derived from alerts, thresholds, event records or report-language cues | observed label, impact label | Always tag as weak when not verified impact. |
| strong label | Label derived from verified impacts, closures, outages, advisories or official assessments | confirmed label | Use only when source evidence supports it. |
| calibration | Validation-selected probability calibration and reliability assessment | confidence, uncertainty | Report Brier, ECE, NLL and reliability diagrams before claiming calibration. |

## One-Sentence Argument

Current safe argument:

> In climate-risk decision support, this manuscript defines a reproducible region-day-domain benchmark and a source-grounded threat-graph framework for evaluating 1/3/7-day environmental impact forecasts and auditable public/academic briefings, with deployment evidence limited to feasibility and all performance claims awaiting hindcast, ablation, calibration and source-grounding results.

Final results-ready argument, only after experiments exist:

> In climate-risk decision support, we show that SEER-Graph improves calibrated 1/3/7-day impact forecasting and source-grounded briefing reliability on CLIMATE-OPS-BENCH, supported by held-out benchmark results, ablations, calibration analysis, annotated briefing evaluation and prespecified historical case studies, with scope limited to the evaluated domains, regions, labels and data sources.

## Recommended Primary Framing

Choose a benchmark-first manuscript with SEER-Graph as the reference model.

Primary contribution:

- CLIMATE-OPS-BENCH: a reproducible hindcast benchmark for climate-driven sustainable energy, environmental and infrastructure impact forecasting.

Secondary contribution:

- SEER-Graph: a source-aware temporal threat-graph reference method evaluated on the benchmark.

Tertiary contribution:

- A source-grounded bilingual explanation layer evaluated separately from forecast skill.

Supporting evidence only:

- The live Climate Command Center deployment demonstrates feasibility of evidence capture, visualization, persistence and bilingual interaction. It is not a result proving predictive skill.

This hierarchy avoids the current over-breadth problem where the paper appears to be a benchmark paper, method paper, deployment paper and bilingual LLM paper all at once.

## Revised Title

Use now, before results:

**CLIMATE-OPS-BENCH and SEER-Graph for Reproducible Source-Grounded Climate-Impact Forecasting**

Why: It is concrete, searchable and does not claim improvement.

Use only after empirical improvement is demonstrated:

**Source-Grounded Threat Graphs Improve Calibrated Climate-Impact Forecasting Across Multimodal Hazard Streams**

Condition: This title requires observed held-out improvement over strong baselines, calibration evidence and ablation support. Until then, do not use it.

Avoid:

- "moves climate-risk AI from alert aggregation toward decision support" as a title-level claim.
- "physics-informed" in the title unless the diagnostics are validated and materially improve performance or calibration.
- "bilingual" in the title unless bilingual consistency and source-grounding are a central measured result.

## Revised Abstract

Use this as the safe revised abstract skeleton. Keep `AUTHOR_INPUT_NEEDED` placeholders until experiments exist.

> Climate extremes increasingly strain energy systems, urban infrastructure, public health and environmental management, yet operational hazard dashboards are often optimized for situational awareness rather than reproducible impact-forecast evaluation. This manuscript introduces CLIMATE-OPS-BENCH, a hindcast benchmark that converts multimodal weather, hydrology, air-quality, disaster-report and exposure streams into region-day-domain records for 1/3/7-day impact forecasting and source-grounded briefing evaluation. We pair the benchmark with SEER-Graph, a Source-grounded Environmental Event Reasoning Graph that represents sources, events, regions, hazards, physical diagnostic features, impact domains, claims and briefings in a heterogeneous temporal graph. The reference model is designed to combine event memory, physically motivated diagnostic features, source-agreement signals, temporal graph encoding, horizon-specific decoders and validation-selected calibration. The evaluation protocol compares SEER-Graph against threshold, climatology, persistence, tabular machine-learning, temporal deep-learning, spatiotemporal graph and LLM-only baselines under temporal, geographic, event and source-holdout splits. AUTHOR_INPUT_NEEDED: insert held-out forecasting results by horizon/domain, calibration results, ablation deltas, uncertainty intervals and failure modes. Separately, AUTHOR_INPUT_NEEDED: insert source-grounding results from at least 200 annotated English and Chinese briefing claims, including unsupported-claim rate, source precision/recall, contradiction handling and bilingual consistency. A repository-snapshotted Climate Command Center deployment is used only to demonstrate live evidence capture, graph visualization and bilingual user-facing explanation. Together, the completed study should test whether source-grounded threat graphs provide reproducible, calibrated and auditable climate-impact decision support beyond alert aggregation, within the evaluated data, domain and label boundaries.

Notes for final abstract:

- Replace the two `AUTHOR_INPUT_NEEDED` sentences with actual numeric findings once tables exist.
- If results do not show SEER-Graph improvement, keep the benchmark as the main contribution and report the negative result honestly.
- If source-grounding results are weak, do not claim safer briefings. Report the failure modes.

## Central Claim Hierarchy

| Claim level | Claim | Evidence needed | Current status |
|---|---|---|---|
| 1, safe | The live Climate Command Center can capture, store and visualize evidence streams for a deployment case study. | Repository snapshot, commit hash or archive DOI, event/graph/insight counts, figure caption that labels deployment as feasibility. | Partly supported internally, archive DOI needed. |
| 1, safe | CLIMATE-OPS-BENCH defines a reproducible benchmark protocol with region-day-domain records, fixed temporal splits, baselines, metrics and source-grounding evaluation. | Protocol documents, schema, data-source manifest. | Defined as protocol, not built. |
| 2, conditional | CLIMATE-OPS-BENCH is a built dataset with license-clean sources, fixed splits, weak/strong labels and reproducible export scripts. | Completed data artifacts, manifests, checksums, scripts, split files. | AUTHOR_INPUT_NEEDED. |
| 3, conditional | SEER-Graph improves 1/3/7-day impact forecasting over baselines. | Held-out test metrics against threshold, climatology, persistence, logistic regression, XGBoost/RF, LSTM/GRU, TFT, spatiotemporal GNN and LLM-only baselines. | AUTHOR_INPUT_NEEDED. |
| 3, conditional | SEER-Graph probabilities are calibrated. | Brier score, ECE, NLL, reliability diagrams, calibration by horizon/domain/source availability, validation-only calibration protocol. | AUTHOR_INPUT_NEEDED. |
| 3, conditional | Graph structure, physical diagnostics, source agreement, report text and calibration add measurable value. | Ablations with deltas, confidence intervals or repeated-seed variability. | AUTHOR_INPUT_NEEDED. |
| 3, conditional | Source-grounded briefings reduce unsupported claims and handle contradictions better than unconstrained LLM or retrieval-only summaries. | At least 200 annotated claims, annotation rubric, source precision/recall, contradiction metrics, failure taxonomy. | AUTHOR_INPUT_NEEDED. |
| 3, conditional | Bilingual briefings preserve risk meaning across English and Chinese. | Balanced bilingual annotation, consistency rubric, severity preservation check, inter-annotator agreement or reliability check. | AUTHOR_INPUT_NEEDED. |
| 4, boundary | The system is decision support, not official warning authority. | Ethics/governance text and interface disclaimers. | Supported as intended framing, retain prominently. |

## Rewritten Section Outline

### Front Matter

1. Replace the title with the benchmark-first title above.
2. Replace highlights with four bounded highlights:
   - CLIMATE-OPS-BENCH defines a reproducible region-day-domain benchmark for 1/3/7-day climate-impact forecasting.
   - SEER-Graph is a source-aware temporal threat-graph reference model designed for benchmark evaluation.
   - Forecasting, calibration and source-grounded briefing quality are evaluated separately.
   - The Climate Command Center deployment demonstrates feasibility of live evidence capture, not forecast skill.
3. Remove any highlight that states model performance before results exist.

### Abstract

Use the revised abstract skeleton above. Do not use "we show", "improves", "achieves", "outperforms" or "demonstrates calibrated decision support" until experiments exist.

### 1. Introduction

Use a four-paragraph funnel:

1. Field stake: climate extremes affect energy demand, infrastructure, hydrology, air quality, public health and sustainable urban/environmental management. Cite broad climate and domain evidence.
2. Capability gap: operational monitoring and weather-field benchmarks do not directly solve reproducible impact-vector forecasting with source-grounded explanations. Avoid "rarely" unless a dashboard review is cited.
3. Technical gap: impact forecasting needs linked source/event/region/domain records, label-strength handling, calibration and traceable explanation. State that LLM summaries must be evaluated separately from structured forecasting.
4. Present study: define CLIMATE-OPS-BENCH as the main contribution and SEER-Graph as the reference method. State exactly what will be evaluated and what the deployment does not prove.

Remove the current broad final sentence that implies the framework already moves the field forward. Replace it with a testable sentence:

> We use this structure to test whether source-aware temporal threat graphs improve calibrated impact forecasting and auditable briefings over simpler baselines.

### 1.1 Research Questions

Keep the RQs but revise their verbs:

- RQ1: Can the specified public and live streams be converted into a reproducible benchmark with fixed splits and label-strength metadata?
- RQ2: AUTHOR_INPUT_NEEDED: Does SEER-Graph improve 1/3/7-day impact forecasting over matched baselines under temporal and holdout tests?
- RQ3: AUTHOR_INPUT_NEEDED: Which components contribute measurable value under ablation?
- RQ4: AUTHOR_INPUT_NEEDED: Do constrained source-grounded briefings reduce unsupported claims and preserve bilingual risk meaning?

### 1.2 Contributions

Reduce five contributions to three:

1. Benchmark contribution: CLIMATE-OPS-BENCH and its data products, splits, labels, baselines and metrics.
2. Reference method contribution: SEER-Graph as a trainable source-aware temporal threat-graph model with physically motivated diagnostics and calibration.
3. Evaluation/deployment contribution: separate source-grounding evaluation plus deployment feasibility case study.

Move "impact vector design" into the Benchmark section. Move "deployment case study" to a supporting role.

### 2. Related Work

Replace the current short list with synthesis paragraphs:

1. Weather and climate benchmarks: WeatherBench, WeatherBench 2, Pangu-Weather, GraphCast. Distinguish meteorological field forecasting from impact-vector forecasting.
2. Multi-hazard monitoring and disaster data: GDACS, EONET, USGS, EM-DAT, ReliefWeb and official feeds. Distinguish monitoring from benchmark-ready fixed labels/splits/calibration.
3. Sustainable energy and environmental impact forecasting: heat/cooling demand, flood losses, wildfire smoke/air quality and infrastructure resilience. State energy claims as stress proxies unless outage labels are added.
4. Spatiotemporal graph forecasting and knowledge graphs: cite graph forecasting and graph-network sources as design rationale, not proof of SEER-Graph performance.
5. Source-grounded LLM and risk communication: cite RAG, hallucination, factuality and AIS/ALCE/FActScore-style evidence evaluation. State bilingual risk communication as an evaluation target.

### 3. Benchmark and Problem Definition

Rename current "System and Problem Definition" to:

**CLIMATE-OPS-BENCH: Benchmark and Problem Definition**

Recommended subsections:

3.1 Benchmark scope and unit of analysis

- Define region-day-domain records.
- Define evaluated domains.
- State minimum publishable scope: at least 5 historical years and at least 3 domains.
- Keep 2026 live data as deployment-only.

3.2 Data products and source manifest

- Move data source table here.
- Add columns required by the academic search brief: years used, variables, spatial/temporal resolution, license/access note, retrieval date, preprocessing version and role.

3.3 Weak and strong labels

- Separate alerts/anomalies/reports from confirmed impacts.
- Add negative sampling rules.
- Require label-strength stratified results.

3.4 Prediction tasks

- Historical anomaly detection.
- 1/3/7-day impact forecasting.
- Top-domain ranking.
- Source-grounded briefing evaluation.

3.5 Splits and leakage controls

- Train 2015-2022, validation 2023, test 2024-2025 if data support this.
- Add region/basin/event/source holdouts.
- State no random row splits.
- State thresholds and calibration are selected on validation only.

### 4. SEER-Graph Reference Method

Keep SEER-Graph after the benchmark so readers understand the target task first.

Recommended subsections:

4.1 Overview and design boundary

- State that SEER-Graph is a reference method for CLIMATE-OPS-BENCH.
- State that LLM agents are not the predictive core.

4.2 Event memory and threat graph

- Define node and edge types.
- Add enough detail for reproducibility, not only conceptual labels.

4.3 Physically motivated diagnostic features

- Replace "physics-informed" with "physically motivated diagnostic features" until validated.
- Present heat, hydrology, air quality, storm/wind and compound pressure as features, not probabilities.
- Add parameterization and normalization once available.

4.4 Source agreement and contradiction features

- Define source agreement operationally.
- State it is evaluated as a feature intended to improve reliability, not proven to reduce false alarms yet.

4.5 Temporal graph forecasting and calibration

- Define event encoders, typed message passing, temporal windows, horizon decoders and calibration.
- Add implementation details when available: hyperparameters, training objective, seeds, software environment.

4.6 Source-grounded briefing layer

- Keep it separate from forecasting.
- Define inputs, outputs, constraints and annotation protocol.

### 5. Experimental Design

Move planned experiments before Results.

Recommended subsections:

5.1 Data scope and splits

5.2 Baselines

5.3 Metrics

5.4 Ablations

5.5 Source-grounding and bilingual evaluation

5.6 Case-study selection protocol

5.7 Statistical uncertainty and reproducibility checks

Do not call this section "Results" until result values exist.

### 6. Results

This section should be populated only after experiments are complete. Until then, use `AUTHOR_INPUT_NEEDED` markers in the draft and keep planned tables out of a submission-ready manuscript.

Recommended Results sequence once data exist:

1. Benchmark construction and label coverage.
2. Main held-out forecasting performance.
3. Calibration and threshold behavior.
4. Ablation and component value.
5. Source-grounding and bilingual briefing evaluation.
6. Prespecified historical case studies and failure modes.

### 7. Deployment Case Study

Move deployment after the main Results.

Required opening boundary sentence:

> The Climate Command Center deployment is used to assess live evidence capture and user-facing integration; it is not used as proof of historical forecast skill.

Add repository archive details when available:

- commit hash or release tag
- archive DOI or immutable artifact
- snapshot date
- event/graph/insight counts from the exact archived snapshot

### 8. Discussion

Use this structure:

1. Central advance, bounded by evidence.
2. What the hindcast and ablation results mean, if they exist.
3. Relationship to weather benchmarks, dashboards, graph forecasting and RAG/source-grounding work.
4. Constraints: labels, coverage, leakage, source outage, weak labels, calibration limits, bilingual risk communication, official-warning boundary.
5. Reuse: what other groups can reproduce or adapt.

If experiments are not complete, the Discussion must say the framework remains a protocol and implementation target.

### 9. Limitations and Ethics

Retain and strengthen:

- weak label limitations
- incomplete/bias-prone disaster data
- source coverage and feed outages
- energy proxy versus verified outage labels
- public-risk communication and official-warning boundary
- LLM omission, hallucination and translation risks
- privacy for chat/user memory
- licensing and redistributability constraints

### 10. Methods and Reproducibility

For journal format, move detailed data ingestion, feature engineering, model training, source-grounding annotation and software details into a Methods section or appendix.

Required reproducibility artifacts:

- schemas
- raw-source manifest
- retrieval dates
- licenses/access notes
- processed split manifests
- feature extraction scripts
- baseline scripts
- SEER-Graph training/evaluation scripts
- source-grounding annotation protocol
- seeds and environment file
- case-study notebooks
- repository archive DOI

### 11. Conclusion

Use a bounded conclusion:

> This work defines a benchmark-first route for evaluating source-grounded climate-impact forecasting and provides SEER-Graph as a reference temporal threat-graph architecture. AUTHOR_INPUT_NEEDED: insert the strongest completed evidence in one sentence. The Climate Command Center case study supports feasibility of live evidence capture and explanation, whereas scientific validity depends on the completed hindcast, calibration, ablation and source-grounding results. The framework should be interpreted as decision support, not official warning authority.

## Required Main Results Figures

Current conceptual figures are useful but not enough. The final manuscript needs data-bearing result figures.

| Figure | Purpose | Required content | Current source or action |
|---|---|---|---|
| Fig. 1 | Overview | SEER-Graph plus CLIMATE-OPS-BENCH pipeline, from data streams to event memory, graph, model, calibration and briefing. | Current Fig. 1 can remain if caption says architecture only. |
| Fig. 2 | Benchmark construction | Data coverage by year/domain/source, train/validation/test split diagram, label-strength distribution and missingness. | AUTHOR_INPUT_NEEDED from built benchmark. Replace or combine current Fig. 3. |
| Fig. 3 | Main forecasting result | Held-out AUROC/AUPRC/Brier/ECE/false-alarm or lead-time results by horizon/domain against baselines. | AUTHOR_INPUT_NEEDED. This is the decisive empirical figure missing now. |
| Fig. 4 | Calibration and ablation | Reliability diagrams plus ablation deltas for graph, diagnostics, source agreement, text, calibration and agents. | AUTHOR_INPUT_NEEDED. Current diagnostic-function figure can move to Methods or supplement. |
| Fig. 5 | Source-grounding result | Supported/unsupported/contradicted/partially supported/source-missing/uncertainty-missing claim outcomes, source precision/recall and bilingual consistency. | AUTHOR_INPUT_NEEDED from annotated claims. Current agent-layer figure is protocol-only. |
| Fig. 6 | Case-study timeline and error analysis | At least one prespecified event with sources, graph paths, 7/3/1-day forecasts, baseline comparison, briefing evidence and failure analysis. | AUTHOR_INPUT_NEEDED. |
| Supplementary Fig. S1 | Live deployment snapshot | Repository-snapshotted Climate Command Center state. | Current Fig. 2 should move after results or to supplement. |
| Supplementary Fig. S2 | Reproducibility workflow | Completed artifacts, not readiness map. | Current Fig. 6 is internal planning unless converted to completed package evidence. |

## Required Tables

| Table | Purpose | Required fields | Status |
|---|---|---|---|
| Table 1 | Dataset and source manifest | Source, years used, variables, spatial resolution, temporal resolution, domain role, license/access note, retrieval date, preprocessing version, missingness. | AUTHOR_INPUT_NEEDED. |
| Table 2 | Label inventory | Domain, label type, weak/strong definition, positive count, negative sampling rule, source, label-strength distribution. | AUTHOR_INPUT_NEEDED. |
| Table 3 | Main forecasting performance | Model rows, horizon/domain columns or panels, AUROC, AUPRC, F1, Brier, ECE, NLL, false alarms, missed events, lead-time gain. | AUTHOR_INPUT_NEEDED. |
| Table 4 | Ablation study | Full SEER-Graph and ablations: no graph, no diagnostics, no source agreement, no report text, no calibration, no agents, English-only. Include deltas and uncertainty. | AUTHOR_INPUT_NEEDED. |
| Table 5 | Source-grounding and bilingual evaluation | Unconstrained LLM, retrieval-only summary and SEER-Graph briefing; supported claim rate, unsupported claim rate, source precision/recall, contradiction detection, bilingual consistency, readability, actionability. | AUTHOR_INPUT_NEEDED. |
| Table 6 | Case studies | Event, location, date, domain, label strength, 7/3/1-day forecast, baseline result, final outcome, explanation quality, failure mode. | AUTHOR_INPUT_NEEDED. |
| Supplementary Table S1 | Hyperparameters and training setup | Model, features, windows, loss, calibration method, seeds, software/hardware. | AUTHOR_INPUT_NEEDED. |
| Supplementary Table S2 | Reproducibility manifest | Artifact, path/DOI, checksum/version, license, release status. | AUTHOR_INPUT_NEEDED. |

Do not present current `TBD` tables as "Expected Results" in a submission draft. Either keep them as internal planning tables or convert them into actual results after experiments.

## Citation Integration Plan

Use the citation map identifiers `[R01]` to `[R41]` as placeholders during manuscript revision, then replace them with the final reference format.

### Abstract

- Climate extremes and impact domains: `[R01][R02][R03][R06][R07]`
- Benchmark need and calibrated evaluation: `[R13][R14][R27][R28][R29]`
- Source-grounded generated text: `[R24][R25][R26]`
- Data product examples: `[R30]-[R41]`

### Introduction

- Broad climate and compound-risk framing: `[R01][R02]`
- Energy/cooling-load stress: `[R03][R04][R05]`
- Flood and air-quality impacts: `[R06][R07][R08][R09]`
- Weather benchmark distinction: `[R13][R14][R15][R16]`
- Source-grounding risk: `[R24][R25][R26]`

### Related Work

- WeatherBench/WeatherBench 2 and AI weather models: `[R13]-[R16]`
- Multi-hazard data feeds: `[R32]-[R37][R40][R41]`
- Graph and temporal forecasting: `[R18]-[R23]`
- Calibration/probabilistic evaluation: `[R27]-[R29]`
- Decision support and warning boundary: `[R38][R39]`

### Benchmark/Data

- Each data-source row must have a dataset paper or official page citation.
- Weak/strong label caveats must cite disaster-data incompleteness and bias: `[R12][R37]`.
- Temporal split and benchmark precedent: `[R13][R14][R29]`.

### Method

- Do not cite prior work as evidence that SEER-Graph works.
- Cite graph, temporal and calibration work only as design rationale: `[R18]-[R23][R27]-[R29]`.
- Cite RAG/source-grounding work for the explanation evaluation: `[R24]-[R26]`.

### Results

- Results claims should be supported by this manuscript's data, not literature.
- Captions may cite metric definitions or data products where needed.

### Limitations/Ethics

- Use `[R12][R37]` for disaster-data limitations.
- Use `[R24]-[R26]` for LLM factuality risks.
- Use `[R38][R39]` for decision-support and warning-authority boundary.

Mandatory follow-up references before submission:

- XGBoost, logistic regression, LSTM/GRU, isotonic calibration, beta calibration, CRPS, NDCG/ranking metrics, bilingual risk communication and cross-language consistency evaluation, data licenses for exposure/infrastructure layers, event-specific case-study reports and repository archive DOI.

## Language Changes to Avoid Overclaiming

| Current or risky wording | Replace with |
|---|---|
| "A physics-informed graph model forecasts calibrated 1/3/7-day impact vectors" | "SEER-Graph is designed to forecast calibrated 1/3/7-day impact vectors; forecast skill is evaluated in the hindcast benchmark." |
| "The proposed framework moves climate-risk AI from alert aggregation toward auditable, calibrated and reproducible decision support" | "The proposed framework tests whether source-grounded threat graphs can add auditable, calibrated and reproducible decision-support evidence beyond alert aggregation." |
| "CLIMATE-OPS-BENCH bridges live monitoring and reproducible hindcast evaluation" | "CLIMATE-OPS-BENCH is designed to bridge live monitoring schemas and reproducible hindcast evaluation." |
| "Source agreement reduces false alarms" | "Source agreement is evaluated as a feature intended to reduce false alarms." |
| "Bilingual briefings preserve the same risk meaning" | "Bilingual consistency is evaluated as a separate source-grounding outcome." |
| "LLM-only analyst is expected to be weaker" | "The LLM-only analyst tests whether text synthesis alone is sufficient under the same evidence inputs." |
| "Catastrophe Pressure Index" | "compound signal-pressure diagnostic" unless the stronger term is explicitly justified and bounded. |
| "actionable insights for common people" | "decision-support insights for public and academic users, with official-authority disclaimers." |
| "demonstrates decision quality" | "evaluates decision-relevant metrics such as lead-time gain, false-alarm burden and briefing actionability." |
| "validated method" | "proposed method" until validation exists. |
| "comprehensive benchmark" | "multisource benchmark" or specify exact domains/years/sources. |
| "global" | Use only if data coverage and labels are actually global; otherwise specify evaluated regions. |
| "official warning" | Never use for this system. Use "decision support" and point users to official authorities. |

Verb rules:

- Use `defines`, `proposes`, `is designed to`, `evaluates`, `tests` before results exist.
- Use `shows`, `demonstrates`, `improves`, `reduces`, `outperforms`, `achieves` only after result tables support the claim.
- Use `suggests` for trend-level evidence and `may` for plausible interpretation.

## Exact Instructions for the Main Integrator

These are instructions for the next agent or human integrator. They are not executed here.

### Before editing

1. Check the current worktree and avoid reverting other agents:
   ```bash
   git status --short
   git diff -- docs/paper/sustainable-energy-environment-q1-paper.md docs/paper/build_publication_assets.py docs/paper/publication-figures.md
   ```
2. Confirm whether experiment outputs exist. If no completed outputs exist, keep every performance claim as `AUTHOR_INPUT_NEEDED` or move the planned material to protocol/appendix text.
3. Close Word or any DOCX viewer before regenerating `output/doc/sustainable-energy-environment-q1-paper.docx`, because an open lock file may prevent clean overwrite.

### Manuscript update sequence

1. In `docs/paper/sustainable-energy-environment-q1-paper.md`, replace the title and short title with the safe benchmark-first title.
2. Replace the abstract with the revised abstract skeleton above. Keep placeholders until results exist.
3. Rewrite Highlights to the bounded four-highlight set.
4. Rewrite the Introduction as the four-paragraph funnel.
5. Replace the five contributions with the three-tier contribution list.
6. Expand Related Work using the five synthesis paragraphs and citation placeholders from this plan.
7. Rename Section 3 to `CLIMATE-OPS-BENCH: Benchmark and Problem Definition` and move benchmark unit, data products, labels, tasks and splits there.
8. Move SEER-Graph Method after the benchmark and write each module using motivation, mechanism and evaluation hook.
9. Convert current Section 6 into `Experimental Design` until actual result values exist.
10. Convert current Section 7 from `Expected Results Tables` into either:
    - real `Results` tables populated from experiments, or
    - an internal planning appendix outside the submission draft.
11. Move deployment after empirical Results and open it with the explicit limitation sentence above.
12. Rewrite Conclusion using the bounded conclusion template. Do not claim field movement or forecast skill without evidence.
13. Add `AUTHOR_INPUT_NEEDED` tags for every missing result:
    - dataset/source manifest
    - label counts and strength distribution
    - baseline metrics
    - SEER-Graph metrics
    - calibration metrics and plots
    - ablation deltas
    - source-grounding annotations
    - bilingual consistency
    - case-study outcomes
    - repository archive DOI

### Figure and table update sequence

1. In `docs/paper/publication-figures.md`, relabel conceptual figures as architecture/protocol/deployment rather than results.
2. Add placeholders for the decisive empirical figures listed in this plan, each with `AUTHOR_INPUT_NEEDED`.
3. Keep the live deployment snapshot after results or in supplementary material.
4. Convert the readiness map into a completed reproducibility workflow only after artifacts exist.
5. Ensure every caption states whether the panel is:
   - architecture/protocol,
   - empirical result,
   - deployment feasibility,
   - or reproducibility artifact.

### DOCX update sequence

The current DOCX is built by `docs/paper/build_publication_assets.py`.

1. If the title changes, update the hard-coded `title` variable in `build_docx()` inside `docs/paper/build_publication_assets.py`.
2. If figure captions change, update the `FIGURES` definitions and/or `docs/paper/publication-figures.md` consistently.
3. Regenerate figures and DOCX:
   ```bash
   python3 docs/paper/build_publication_assets.py
   ```
4. Confirm the expected output exists:
   ```bash
   ls -lh output/doc/sustainable-energy-environment-q1-paper.docx
   ```
5. Open the DOCX and check:
   - title matches manuscript,
   - abstract has no unsupported performance claims,
   - `AUTHOR_INPUT_NEEDED` appears only in working drafts, not a submission-ready file,
   - figure captions do not imply results where panels are conceptual,
   - deployment is labeled feasibility only,
   - appendices match the revised benchmark/method framing.

## AUTHOR_INPUT_NEEDED Checklist

The manuscript cannot become a results paper until these exist:

- Built CLIMATE-OPS-BENCH v0.1 with at least 5 historical years and at least 3 impact domains.
- Source manifest with retrieval dates, licenses, preprocessing versions and missing-data flags.
- Fixed train/validation/test split files and holdout definitions.
- Label manifest with weak/strong label counts and negative sampling protocol.
- At least 5 matched baselines on the same targets and splits.
- SEER-Graph held-out results for 1/3/7-day horizons.
- Calibration outputs: Brier, ECE, NLL, reliability plots, threshold sensitivity.
- Ablations for graph, physical diagnostics, source agreement, report text, calibration and agents.
- Robustness tests: region/basin/source/event holdouts where feasible.
- At least 3 prespecified historical case studies with timelines, sources, graph paths, forecasts, baseline comparison and error analysis.
- At least 200 annotated briefing claims balanced across English/Chinese, public/academic audiences and hazard domains.
- Bilingual risk-severity consistency rubric and reliability check.
- Reproducibility package with schemas, scripts, configs, seeds, environment, case notebooks and repository archive DOI.

## Claim-Evidence Map

| Claim | Evidence | Status |
|---|---|---|
| A reproducible benchmark is needed beyond the live deployment. | Strategy, benchmark plan, hindcast protocol, academic search brief, reviewer report. | Supported as rationale. |
| The benchmark exists as a completed dataset. | Built tables, splits, manifests and scripts. | AUTHOR_INPUT_NEEDED. |
| SEER-Graph improves forecasting over baselines. | Main held-out performance table and statistical/seed variability. | AUTHOR_INPUT_NEEDED. |
| SEER-Graph is calibrated. | Brier, ECE, NLL, reliability diagrams, validation-only calibration. | AUTHOR_INPUT_NEEDED. |
| Physical diagnostics add value. | No-physics ablation and domain-stratified analysis. | AUTHOR_INPUT_NEEDED. |
| Graph structure adds value. | No-graph ablation and comparison against tabular/temporal baselines. | AUTHOR_INPUT_NEEDED. |
| Source agreement improves reliability. | No-source-agreement ablation, false-alarm/missed-event analysis and source-holdout stress test. | AUTHOR_INPUT_NEEDED. |
| Source-grounded briefings are more faithful than unconstrained LLM summaries. | Annotated claim-level evaluation against unconstrained LLM and retrieval-only baselines. | AUTHOR_INPUT_NEEDED. |
| Bilingual outputs preserve risk meaning. | Human or expert bilingual consistency evaluation. | AUTHOR_INPUT_NEEDED. |
| The live deployment is feasible. | Repository snapshot, event/graph/insight counts, deployment figure. | Partly supported internally; immutable archive needed. |

## Why This Structure

- It answers the reader's questions in order: relevance, novelty, trust, reuse and boundary.
- It narrows the paper around one primary contribution, the benchmark, while allowing SEER-Graph and source-grounded briefings to become empirical contributions if results support them.
- It prevents conceptual figures and planned tables from being mistaken for completed evidence.
- It preserves the most credible parts of the current package: benchmark protocol, leakage controls, source-grounding separation, deployment boundary and reproducibility roadmap.
