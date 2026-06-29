# Nature-Writing Agent and Literature Review Draft

## Detected Writing Axes

- Paper type: research.
- Sections: related work, method and experiments.
- Language: English.
- Journal mode: generic high-impact/Q1 with Nature-leaning structure.

## One-Sentence Argument

In climate-impact decision support, we show that a source-grounded event-memory and threat-graph platform can turn live multi-hazard feeds into auditable forecasts and bilingual risk briefings, supported here by repository-snapshot benchmark, graph, geospatial and source-grounding evaluations, with the boundary that final publication claims require multi-year historical hindcast validation.

## Terminology Ledger

| Canonical term | First-use definition | Notes |
|---|---|---|
| CLIMATE-OPS-BENCH | Climate-operations benchmark built from event memory, source metadata, graph snapshots and impact labels | Use for the dataset/evaluation package. |
| SEER-Graph | Source-grounded Environmental Event Reasoning Graph | Use for the proposed graph-based method. |
| Operational predictive baseline V1 | Transparent live 24 h, 72 h and 7 d baseline from forecast thresholds, river surge, drought stress, anomaly persistence and event persistence | Do not call it the final model. |
| Source-grounded agent | LLM-based explanation layer constrained by event memory, graph paths and retrieved source evidence | Do not present as the primary forecaster. |
| Physics-ML surrogate | Neural-operator, DeepONet or PINN-style regional field surrogate proposed for the research extension | Not yet deployed as a trained model. |

## Nature-Writing Agent Specification

Agent name:

`Q1 Manuscript Architect`

Role:

Turn repository outputs, benchmark figures, source-grounding audits and citation maps into a high-impact Sustainable Energy and Environment manuscript without overclaiming the live prototype.

Inputs:

- `docs/paper/sustainable-energy-environment-q1-paper.md`
- `docs/paper/sustainable-energy-environment-architecture.md`
- `docs/paper/diagnostics-and-evaluation-plan.md`
- `outputs/benchmark/*.csv`
- `outputs/benchmark/*.json`
- `docs/paper/figures/fig01_*.png` through `fig13_*.png`
- `outputs/citations/climate_ops_lit_review/references.json`

Workflow:

1. Build the one-sentence argument before drafting.
2. Maintain the terminology ledger above.
3. Separate prototype evidence from publishable hindcast evidence.
4. Draft results around Figures 7-13.
5. Draft related work by mechanism, not chronology.
6. Mark every unsupported or future-work claim explicitly.
7. Produce a claim-evidence table before final prose.

Guardrails:

- Do not claim final forecast skill from repository-snapshot results.
- Do not claim the app runs a trained neural operator, DeepONet, PINN or CFD model.
- Do not cite metadata-only candidates as strong evidence until the abstract or publisher page has been checked.
- Do not report weak automatic source-grounding labels as human expert evaluation.

## Revised Related Work Draft

Recent machine-learning weather models show that data-driven systems can learn useful atmospheric forecast mappings from reanalysis-scale data. Pangu-Weather used three-dimensional neural networks with Earth-specific priors to produce accurate medium-range forecasts and reported strong deterministic performance against operational numerical weather prediction benchmarks on reanalysis-based tests. GraphCast further established graph-based global weather prediction as a major direction for medium-range forecasting, linking machine-learning forecast skill to structured spatial representations. These systems motivate the forecasting ambition of CLIMATE-OPS-BENCH, but they do not solve the paper's decision-support problem: climate-risk users require source traceability, event memory, regional impact domains and explanation grounding in addition to gridded meteorological skill.

Operator learning provides the methodological bridge between gridded physical fields and reduced-order regional diagnostics. Fourier neural operators learn mappings between function spaces for parametric partial differential equations, while DeepONet provides a complementary operator-learning framework based on universal approximation of nonlinear operators. These methods justify the proposed physics-ML surrogate branch for wind, thermal, hydrological and upper-air coupling fields. In the current repository, however, this branch remains a research extension. The deployed app exposes reduced-order flow diagnostics and live forecast proxies, not a trained neural operator or full CFD solver.

Short-lead precipitation and hazard nowcasting also show why uncertainty-aware spatial prediction matters for climate-impact applications. Deep generative precipitation nowcasting demonstrated that probabilistic neural models can produce spatially coherent radar nowcasts and can be evaluated by expert usefulness, not only pixelwise error. This supports the manuscript's planned evaluation design: forecasting metrics should be paired with source-grounding, calibration and usefulness evaluation for public and academic users.

Graph reasoning is relevant because climate-impact evidence is relational rather than purely gridded. Graph-network theory frames entities and relations as first-class modelling objects, which fits the platform's source-event-region-domain memory. In SEER-Graph, sources, events, anomalies, claims, regions and impact domains become typed nodes, while observed-by, located-in, affects-domain and diagnostic edges preserve evidence provenance. This design should be treated as a testable hypothesis. The paper must show through ablations and source-holdout evaluation whether graph structure improves calibrated impact forecasting and explanation grounding.

Retrieval and source grounding are necessary because unconstrained language-model responses can produce unsupported statements. The repository-snapshot source-grounding experiment therefore separates LLM explanation quality from forecast skill: the LLM layer is evaluated by supported-claim rate, source precision, contradiction detection and bilingual consistency, while the forecasting layer is evaluated by AUROC, AUPRC, Brier score, ECE and lead-time performance. This separation is central to the paper's novelty claim. The system is not an LLM forecaster; it is a source-grounded climate-impact decision-support architecture with a separately evaluated explanation layer.

## Citation Map

Strict CNS/Nature-family export generated by `nature-citation`:

- HTML browser: `outputs/citations/climate_ops_lit_review/references.html`
- EndNote export: `outputs/citations/climate_ops_lit_review/references.enw`
- JSON metadata: `outputs/citations/climate_ops_lit_review/references.json`

Strict-scope references exported:

1. Bi, K. et al. Accurate medium-range global weather forecasting with 3D neural networks. Nature 619, 533-538, 2023. DOI: `10.1038/s41586-023-06185-3`.
2. Ravuri, S. et al. Skilful precipitation nowcasting using deep generative models of radar. Nature 597, 672-677, 2021. DOI: `10.1038/s41586-021-03854-z`.
3. Lu, L. et al. Learning nonlinear operators via DeepONet based on the universal approximation theorem of operators. Nature Machine Intelligence 3, 218-229, 2021. DOI: `10.1038/s42256-021-00302-5`.

Broader method-critical references still needed in the non-CNS bibliography:

- GraphCast: graph-based medium-range weather forecasting.
- FourCastNet: adaptive Fourier neural operators for global weather forecasting.
- Fourier Neural Operator: operator learning for parametric PDEs.
- Relational inductive biases and graph networks: theoretical basis for typed graph reasoning.
- Retrieval-augmented generation and factuality evaluation papers for source-grounded LLM response assessment.

## Claim-Evidence Map

Claim: The platform has a structured threat graph rather than a flat event feed.
Evidence: Figure 10, 336 nodes and 589 edges.
Status: supported for repository snapshot.

Claim: The platform can evaluate source-grounded LLM outputs.
Evidence: Figure 12, 424 weak automatic claim annotations across three systems.
Status: supported as a pilot evaluation pipeline; needs human annotation for publication.

Claim: The current pilot demonstrates final forecast skill.
Evidence: none.
Status: not supported; must be replaced with multi-year hindcast claims.

Claim: Physics-ML surrogates are methodologically justified.
Evidence: DeepONet, FNO and AI weather forecasting literature.
Status: background support; implementation evidence still needed.

## Assumptions or Missing Inputs

- Human source-grounding annotations are not yet available.
- Historical multi-year benchmark tables are not yet complete.
- Neural-operator, DeepONet or PINN surrogate experiments are planned but not yet trained.
- Citation export is strict CNS/Nature-family only; broader ML references need a separate BibTeX/RIS export.
