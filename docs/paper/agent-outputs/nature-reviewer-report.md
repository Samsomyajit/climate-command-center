# Nature-Style Pre-Submission Reviewer Report

This report reviews the supplied paper-planning package from the perspective of a tough pre-submission referee for a high-impact Sustainable Cities and Society / environmental AI manuscript. It does not edit the manuscript directly.

Other agents may be working in parallel on the manuscript, figures, experiments or implementation. Do not revert their edits. Treat this file as an independent reviewer assessment and merge recommendations deliberately.

## Review setup

- Input scope: The assessment is based on `docs/paper/sustainable-energy-environment-q1-paper.md`, `docs/paper/q1-paper-strategy.md`, `docs/paper/publication-figures.md`, `docs/paper/implementation-roadmap.md`, `docs/paper/datasets-and-benchmark-plan.md`, `docs/paper/diagnostics-and-evaluation-plan.md`, and `docs/paper/hindcast-benchmark-protocol.md`.
- Assessment boundary: The supplied package is primarily a manuscript draft plus strategy, protocol, figure plan, and implementation roadmap. It is not yet a completed results manuscript. Several core tables are explicitly marked `TBD`, and the roadmap states that historical ingestion, baselines, SEER-Graph training, ablations, calibration, and source-grounding evaluation remain to be done.
- Shared manuscript claim summary: The manuscript proposes SEER-Graph, a source-grounded spatiotemporal threat graph that converts multimodal climate, hazard, hydrology, air-quality, report, exposure, and deployment streams into a historical benchmark and a temporal graph model for calibrated 1/3/7-day impact forecasting, with a constrained bilingual explanation layer for public and academic risk briefings.
- Visible evidence base: The supplied files define the proposed benchmark name, task structure, data families, weak and strong label types, split strategy, baseline list, ablation plan, calibration metrics, source-grounding metrics, figure concepts, deployment case-study framing, and reproducibility package requirements. The package also reports live prototype counts in the strategy file, but explicitly states that these counts are not enough for a Q1 paper by themselves.
- Missing materials affecting confidence: Completed historical benchmark tables, actual label manifests, fixed split files, implemented baseline outputs, SEER-Graph training results, statistical uncertainty estimates, calibration plots, ablation results, source-grounding annotations, bilingual consistency measurements, historical case studies, code release details, license manifests, and real figure panels with final data are not shown in the supplied material.

## Reviewer 1

- Overall assessment: The paper has a potentially useful architecture and a well-scoped evaluation plan, but the technical case is not yet established. The strongest aspect is that the authors understand the difference between a live dashboard and a research contribution. The weakest aspect is that the manuscript currently reads as a detailed proposal for a benchmark and model rather than a completed high-impact environmental AI study.

- Who would be interested in the results, and why: Researchers and practitioners working on climate-risk decision support, urban resilience, sustainable infrastructure, environmental monitoring, disaster informatics, and source-grounded AI would be interested if the authors demonstrate reliable hindcast skill and auditable explanations. The interest would come from a reproducible bridge between live multi-hazard monitoring and impact-oriented forecasting, not from the existence of the dashboard alone.

- Major strengths:
  - The manuscript correctly separates deployment feasibility from historical forecast-skill evidence.
  - The planned benchmark has a clear unit of analysis: region-day-domain records with 1/3/7-day targets.
  - The proposed evaluation includes strong baselines, temporal splits, source-holdout stress tests, calibration, ablations, and source-grounding metrics.
  - The LLM layer is framed as explanation and briefing, not as the scientific forecasting core.
  - The limitations and roadmap already flag many likely reviewer objections, including noisy labels, dashboard-only risk, and overclaiming live-feed counts.

- Major concerns:
  - The manuscript currently contains no demonstrated forecasting improvement over threshold, climatology, persistence, tabular ML, temporal deep learning, or graph baselines.
  - The proposed labels are broad and heterogeneous. The documents distinguish weak and strong labels, but do not yet show whether labels are sufficiently reliable, balanced, and comparable across domains.
  - The graph model is described at a conceptual level, but the supplied files do not yet establish that typed graph message passing improves impact prediction beyond simpler feature aggregation.
  - The physical diagnostic functions are under-specified. They are described as interpretable features, but their parameterization, validation, normalization, and domain-specific thresholds are not yet demonstrated.
  - Source-grounding evaluation is planned but not implemented. A high-impact paper cannot rely on source-grounding claims without annotated claim-level evidence.

- Technical failings that need to be addressed before the case is established:
  - Build and freeze CLIMATE-OPS-BENCH with actual historical records, label-strength fields, missing-data flags, deduplication status, source URLs, license notes, and fixed split manifests.
  - Report held-out temporal test performance for all declared horizons and at least three impact domains.
  - Demonstrate calibration with Brier score, expected calibration error, reliability plots, threshold sensitivity, and validation-only calibration procedures.
  - Show ablations proving the marginal value of graph structure, physical diagnostics, report text, source agreement, and calibration.
  - Provide uncertainty intervals or repeated-seed variability where model training is stochastic.
  - Establish that negative sampling does not create an unrealistically easy classification problem.
  - Provide an auditable source-grounding test set and claim-level annotation protocol, not only metric names.

- Assessment against Nature-style criteria:
  - Originality: The integration of event memory, spatiotemporal graph forecasting, source agreement, and bilingual source-grounded briefings could be original if empirically demonstrated. The current text asserts the combination but does not yet distinguish the advance sharply enough from multi-hazard dashboards, disaster knowledge graphs, operational alert platforms, and existing weather/climate benchmarks.
  - Scientific importance: The problem is important for climate resilience and sustainable infrastructure, but importance is not yet converted into scientific evidence. A high-impact case requires results showing skill, calibration, robustness, and explanatory reliability.
  - Interdisciplinary readership: The framing could reach environmental AI, sustainable cities, disaster informatics, and climate-risk audiences. At present, the manuscript risks reading as a system proposal unless the results are made concrete and interpretable for non-ML readers.
  - Technical soundness: Not established from the supplied material. The technical plan is credible, but the empirical chain is incomplete.
  - Readability for nonspecialists: The manuscript is generally clear, but it still uses many named components and metrics before showing a simple causal story: what signal enters, what decision-relevant forecast improves, and how much earlier or more reliably action can be taken.

- Recommendation posture: Currently not established from the provided evidence. The manuscript could become credible for a high-impact environmental AI venue only after the benchmark, experiments, ablations, calibration, and source-grounding evaluation are completed and reported conservatively.

## Reviewer 2

- Overall assessment: The conceptual framing is ambitious and potentially publishable, but the novelty case is vulnerable. The manuscript proposes a composite framework containing benchmark construction, graph learning, physical diagnostics, live deployment, and bilingual LLM explanations. Without clear empirical separation of these contributions, the work may be perceived as an orchestration of known components rather than a distinct scientific advance.

- Who would be interested in the results, and why: A broad applied audience may be interested if the paper shows that source-grounded graph forecasting improves climate-impact intelligence in a way that is reproducible and decision-relevant. Sustainable Cities and Society readers would care if the results connect to resilient cities, environmental sustainability, infrastructure stress, public communication, and operational governance. Energy and AI readers would care if the hybrid physical/data-driven method is technically strong.

- Major strengths:
  - The target positioning is more suitable than a generic dashboard paper because it focuses on reproducible hindcast evaluation.
  - The research questions are appropriate and testable.
  - The strategy document gives a realistic warning that Q1 readiness depends on completed experiments, not the application alone.
  - The proposed source-grounding metrics are a relevant addition to environmental AI systems that produce public-facing text.
  - The roadmap provides a feasible path from prototype to publishable evidence.

- Major concerns:
  - The manuscript does not yet make a decisive novelty claim. It lists many components, but the reader may not know whether the central contribution is the benchmark, the graph model, the physical diagnostic layer, the source-grounded briefing evaluation, or the deployed system.
  - The claimed move from alert aggregation to calibrated decision support is plausible but unsupported until actual held-out results are shown.
  - Existing benchmarks and systems are mentioned only briefly. The related-work section must do more than cite WeatherBench/WeatherBench 2 and alert systems; it must explain exactly what is new about impact-vector forecasting and source-grounded briefing evaluation.
  - Bilingual communication is potentially interesting, but the current package does not establish whether bilingual consistency is a scientific contribution, a product feature, or a usability add-on.
  - The paper risks over-breadth: heat, hydrology, air quality, storms, fire, geophysical disruption, compound infrastructure, graph learning, LLM grounding, bilingual output, and deployment may be too many claims for one paper unless the empirical scope is tightened.

- Technical failings that need to be addressed before the case is established:
  - Define one primary contribution and make other components supporting evidence. For example: either a benchmark paper with a strong baseline suite, or a method paper with benchmark results sufficient to validate SEER-Graph.
  - Provide a precise prior-work distinction for the benchmark and model. The manuscript needs a concise comparison against existing weather/climate benchmarks, disaster alert platforms, multi-hazard monitoring systems, spatiotemporal GNNs, and LLM-based risk summarizers.
  - Quantify whether the graph and source-grounding mechanisms improve outcomes beyond simpler baselines and retrieval-only summaries.
  - Define the impact vector mathematically and operationally enough that another group could reproduce it.
  - Avoid claiming "physics-informed" unless the diagnostics are physically motivated, validated, and shown to affect forecasting or calibration.

- Assessment against Nature-style criteria:
  - Originality: Potential but not yet secured. The novelty is currently in the integration and benchmark framing; this is not enough unless the integration yields measurable new capability or a reusable dataset/protocol.
  - Scientific importance: The societal problem is important. The scientific importance depends on whether the benchmark and method reveal generalizable insight into impact forecasting under climate extremes.
  - Interdisciplinary readership: The paper could interest sustainability, AI, environmental management, risk communication, and urban resilience communities, but the current framing may feel too software-centric unless anchored in concrete case-study outcomes and decision metrics.
  - Technical soundness: The planned methods are plausible, but technical soundness cannot be assessed without implementation details and results.
  - Readability for nonspecialists: The abstract is accessible at a high level, but the contribution list is overloaded. A nonspecialist reader needs a clearer statement of the single scientific question answered by the paper.

- Recommendation posture: Promising but broad-interest and originality claims remain underdeveloped. The authors should narrow and evidence the central contribution before submission.

## Reviewer 3

- Overall assessment: The manuscript addresses an important communication gap in climate-risk AI: converting heterogeneous evidence into calibrated forecasts and auditable public/academic briefings. However, the current draft has not yet demonstrated that the system produces more useful, more reliable, or safer decision support than existing alert feeds plus conventional summaries. The public-facing and bilingual aspects are attractive, but they must be evaluated rigorously and not treated as self-evident benefits.

- Who would be interested in the results, and why: City resilience officers, environmental decision-support researchers, energy-infrastructure analysts, emergency-management-adjacent researchers, AI safety researchers working on source-grounded generation, and public-risk communication scholars may be interested if the paper shows evidence of improved actionability, reduced unsupported claims, and calibrated warning burden.

- Major strengths:
  - The manuscript explicitly states that the system is not an official warning authority.
  - The planned briefing evaluation includes supported claim rate, unsupported claim rate, source precision, source recall, contradiction detection, bilingual consistency, readability, and actionability.
  - The planned case studies cover multiple hazard types and include a disputed anomaly claim, which is useful for testing contradiction handling.
  - The deployment section is careful to frame the Climate Command Center as feasibility evidence rather than forecast-skill proof.
  - The manuscript includes ethics and governance topics that are relevant to public-facing risk communication.

- Major concerns:
  - The reader cannot yet judge whether the generated briefings are accurate, useful, or safe. No annotated examples, claim-level evidence tables, contradiction cases, or bilingual equivalence results are supplied.
  - The public and academic audiences are mentioned repeatedly, but their evaluation protocols are not yet operationalized. "Usefulness" and "actionability" require explicit raters, rubrics, or task-based outcomes.
  - The manuscript may overstate "decision support" unless it shows how forecasts change decisions, reduce false alarms, increase lead time, or improve clarity under uncertainty.
  - The figure plan is largely conceptual. Several planned figures show architecture, schema richness, readiness, and diagnostic functions rather than completed empirical results.
  - The live deployment snapshot risks distracting from the scientific contribution unless placed after the hindcast evidence and clearly labeled as feasibility.

- Technical failings that need to be addressed before the case is established:
  - Provide at least 200 annotated briefing claims as planned, balanced across English/Chinese, public/academic audiences, and hazard domains.
  - Show examples of supported, unsupported, contradicted, partially supported, source-missing, and uncertainty-missing claims.
  - Provide a bilingual consistency rubric and report inter-annotator agreement or another reliability check if human annotation is used.
  - Evaluate actionability with a stated protocol; do not use informal impressions.
  - Include failure cases where the system omits uncertainty, overstates weak labels, or mishandles conflicting sources.
  - Make the limitations around public guidance and official authority visually and textually prominent.

- Assessment against Nature-style criteria:
  - Originality: Source-grounded bilingual environmental risk briefings could be a useful contribution if evaluated as a measurable system property. Without that evaluation, the bilingual layer is a feature rather than a scientific result.
  - Scientific importance: The importance is strongest where the system improves calibrated, understandable, and auditable risk communication. This is not yet shown.
  - Interdisciplinary readership: The communication and governance framing could broaden the audience beyond ML specialists, but only if the paper includes concrete examples and readable case-study narratives.
  - Technical soundness: Not established for the explanation layer. The planned metrics are appropriate, but no data are reported.
  - Readability for nonspecialists: The manuscript is readable in places, but it needs a simpler end-to-end example early in the paper: a region, event, incoming signals, forecast, evidence graph, briefing, uncertainty, and what changed relative to baselines.

- Recommendation posture: Potentially valuable as an interdisciplinary environmental AI paper, but currently not established from the supplied evidence. The public-facing and bilingual claims require direct evaluation.

## Cross-review synthesis

- Consensus strengths:
  - The manuscript identifies a real gap between live hazard dashboards and reproducible, calibrated, source-grounded impact forecasting.
  - The proposed CLIMATE-OPS-BENCH protocol is more rigorous than a dashboard-only paper because it specifies temporal splits, baseline models, ablations, calibration, source-grounding evaluation, and reproducibility artifacts.
  - The draft is unusually honest about non-readiness: it states that the live deployment is not proof of forecast skill and that Q1 readiness depends on completed experiments.
  - The separation between structured forecasting and LLM explanation is scientifically important and should be preserved.

- Consensus technical risks:
  - The central empirical claims are not yet supported by results.
  - The benchmark is defined but not built in the supplied material.
  - The label strategy is plausible but vulnerable to noise, bias, weak-label leakage, and inconsistent impact definitions.
  - The graph model may not outperform simpler baselines unless ablations demonstrate added value.
  - Source-grounded and bilingual briefing claims are not assessable without annotated claim-level evaluation.
  - Reproducibility remains a plan, not an artifact.

- Where emphasis differs across reviewers:
  - Reviewer 1 places greatest weight on technical soundness: benchmark construction, baselines, calibration, ablations, and leakage control.
  - Reviewer 2 places greatest weight on originality and scientific importance: whether the paper is a distinct scientific advance rather than a broad integration.
  - Reviewer 3 places greatest weight on interdisciplinary reach and readability: whether decision-support and bilingual communication claims are demonstrated for nonspecialist and public-facing use.

- Broad-interest / significance readout:
  - The topic can plausibly interest readers outside a narrow ML systems audience because climate-resilient infrastructure, sustainable cities, environmental monitoring, and public risk communication are broad problems.
  - The current package does not yet show immediate and far-reaching implications. It shows a plausible protocol for producing such evidence.
  - For Sustainable Cities and Society, the paper will be strongest if it demonstrates urban/regional resilience value, decision relevance, and interpretable public-facing outputs, not only model metrics.
  - For environmental AI audiences, the paper will be strongest if SEER-Graph materially improves calibrated impact forecasting and source-grounded explanation over strong baselines.

- Most important issues to resolve before a strong Nature-style case is established:
  - Convert the proposal into completed empirical evidence.
  - Narrow the central claim so the paper is not simultaneously a benchmark paper, method paper, deployment paper, and bilingual LLM paper without a hierarchy.
  - Prove that source-grounded threat graphs add measurable forecasting or explanation value beyond simpler alternatives.
  - Demonstrate calibration, robustness, and reproducibility under temporal, regional, event, and source-holdout splits.
  - Show concrete case studies with timelines, source evidence, forecast lead times, baseline comparisons, and error analysis.

### Fatal weaknesses for Q1 submission

- No historical benchmark results are shown. This is fatal because the manuscript's core claim depends on reproducible hindcast evidence.
- Main result tables are `TBD`. A high-impact submission cannot substitute planned tables for observed performance.
- No baseline comparison is reported. Without threshold, climatology, persistence, tabular ML, temporal deep learning, graph-only, and LLM-only comparisons, the incremental value of SEER-Graph is not established.
- No ablation results are reported. The paper cannot claim value from physical diagnostics, graph propagation, source agreement, report text, calibration, or agents without component tests.
- No calibration evidence is shown. Because the paper claims calibrated decision support, Brier score, ECE, reliability diagrams, and threshold sensitivity are essential.
- No source-grounding annotation results are shown. Unsupported-claim and bilingual-consistency claims are not assessable.
- No reproducible dataset package is available in the supplied material. Schemas, manifests, split files, preprocessing versions, and scripts are required.
- No final figure or case-study results demonstrate forecast skill, lead time, false-alarm burden, or failure modes.

### Minimum experiments required

- Build CLIMATE-OPS-BENCH v0.1 with at least 5 historical years, at least 3 impact domains, and fixed train/validation/test splits.
- Report temporal held-out results for 1/3/7-day forecasting on the declared test period.
- Include at least 5 baselines, with priority on threshold rules, climatology, persistence, logistic regression, XGBoost/random forest, temporal sequence model, spatiotemporal GNN, and LLM-only analyst if resources permit.
- Run at least 5 ablations: no graph, no physical diagnostics, no source agreement, no report text, no calibration, and no agents for explanation metrics.
- Evaluate calibration by horizon, domain, and source-availability condition using Brier score, ECE, reliability plots, and threshold sensitivity.
- Evaluate geographic or basin holdout and source-holdout robustness.
- Use carefully matched negative labels by same season, nearby regions, and non-event windows to avoid inflated scores.
- Produce at least 3 historical case studies with declared events, timelines, graph paths, 7/3/1-day forecasts, baseline comparisons, and error analysis.
- Build the planned source-grounding test set with at least 200 annotated claims balanced across English/Chinese, public/academic audiences, and hazard domains.
- Report reproducibility checks: seeds, environment, raw-source manifests, license/access notes, preprocessing versions, missing-data flags, and fixed split manifests.

### Novelty risks

- The method may be perceived as combining established pieces: multi-hazard feeds, knowledge graphs, spatiotemporal neural models, physical features, LLM summarization, and dashboards.
- The benchmark contribution may be more novel than the model, but the manuscript does not yet decide whether the benchmark or SEER-Graph is primary.
- "Source-grounded bilingual briefings" are novel only if evaluated as a measurable capability; otherwise they are a product feature.
- "Physics-informed" may be challenged if the diagnostic functions are heuristic rather than validated against physical or impact outcomes.
- The deployment case study is useful but not novel enough for a high-impact paper unless tied to reproducibility and evaluation.
- The related-work section is too compressed to establish a defensible novelty gap.

### Dataset and reproducibility risks

- Multi-source historical ingestion may face licensing restrictions, changing APIs, spatial-resolution mismatch, retrospective corrections, missing timestamps, and nonuniform geographic coverage.
- EM-DAT and some infrastructure/exposure data may be difficult to redistribute, which could weaken reproducibility if not handled through manifests or derived open features.
- Weak labels may conflate alerts, anomalies, reports, and actual impacts. Results must be stratified by label strength.
- Strong labels may be sparse and biased toward highly reported regions or severe events.
- Source text and report-language features may leak labels if reports are published after the target event but included before the forecast timestamp.
- Random row splits would inflate performance; the current protocol correctly rejects them, but the final implementation must preserve this rule.
- Case-study events must be declared before inspecting model performance to avoid cherry-picking.
- The live 2026 deployment data must remain a deployment demonstration, not a primary test set.

### Figure and result weaknesses

- Figure 1 is an architecture figure. It can explain the system but cannot support forecast-skill claims.
- Figure 2 is a live deployment snapshot. The caption correctly says it is not a historical forecast-skill result; the manuscript must keep that limitation visible.
- Figure 3 is a benchmark-design figure. It supports protocol clarity but not empirical performance.
- Figure 4 shows model-design diagnostic functions. The caption already warns that parameters must be fitted or validated before publication as performance evidence. This figure should not be interpreted as a result.
- Figure 5 shows the agent/insight layer and a planned annotation schema. It cannot substantiate source-grounding performance until annotated results are added.
- Figure 6 is a readiness/reproducibility map. This is useful for internal planning but may be weak as a main-paper result figure unless converted into a final reproducibility workflow with completed artifacts.
- The current paper lacks a decisive empirical results figure: held-out performance by horizon/domain, calibration curves, ablation deltas, source-grounding outcomes, and case-study timelines.

### Explicit instructions for the writing agent

- Do not fabricate results. Leave result cells as `TBD`, `AUTHOR_INPUT_NEEDED`, or remove performance claims until experiment outputs exist.
- Do not imply that the live Climate Command Center proves forecast skill. State that it demonstrates operational feasibility and evidence capture only.
- Make the manuscript's primary claim conditional until data are available: "we propose and evaluate" only after actual evaluation exists; otherwise use "we propose a protocol/framework" or "we plan to evaluate."
- Tighten the central contribution. Decide whether the paper is primarily a benchmark paper, a method paper, or a deployment-plus-evaluation paper.
- Move any unsupported superlatives out of the abstract and conclusion. Replace them with specific, testable claims tied to completed experiments.
- Strengthen related work by explicitly distinguishing the work from weather benchmarks, disaster alert dashboards, multi-hazard monitoring platforms, spatiotemporal GNN forecasting, and LLM summarization systems.
- Add a simple end-to-end example early in the paper once results exist: one event, one region, input streams, graph evidence, forecast at 7/3/1 days, baseline comparison, source-grounded briefing, and error analysis.
- Preserve the distinction between weak labels and strong labels throughout the writing, tables, and claims.
- Report failures, not only successes. Include false alarms, missed events, unsupported claims, contradiction failures, bilingual inconsistency, and poor-calibration cases.
- Coordinate with parallel agents. Do not revert other agents' edits; instead, integrate changes by checking the current file state before modifying any manuscript or figure text.

## Risk / unsupported claims

- Unsupported from supplied material: SEER-Graph improves 1/3/7-day impact forecasting over baselines.
- Unsupported from supplied material: SEER-Graph is calibrated in practice.
- Unsupported from supplied material: The graph layer improves over non-graph temporal or tabular baselines.
- Unsupported from supplied material: Physical diagnostics improve performance or interpretability beyond standard meteorological features.
- Unsupported from supplied material: Source agreement reduces false alarms or improves reliability.
- Unsupported from supplied material: Bilingual briefings preserve equivalent risk meaning across English and Chinese.
- Unsupported from supplied material: Generated briefings have low unsupported-claim rates or high source precision.
- Unsupported from supplied material: The proposed dataset is already reproducible or license-clean.
- Not assessable from provided material: Statistical significance, uncertainty intervals, seed sensitivity, and robustness under region/source/event holdout.
- Not assessable from provided material: Final figure quality, because the reviewed figure file contains figure plans and captions, not inspection of final data-rich panels.
- AUTHOR_INPUT_NEEDED: completed benchmark artifacts, result tables, source-grounding annotations, case-study outputs, and reproducibility package.
