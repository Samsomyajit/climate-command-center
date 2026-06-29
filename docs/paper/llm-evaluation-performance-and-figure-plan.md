# LLM Response, Source-Grounding and Performance Evaluation Plan

## Purpose

This document defines how the manuscript should evaluate the LLM and agent layer separately from the forecasting model. The core claim is not that an LLM predicts climate hazards. The claim is that a source-grounded agent layer can convert structured event memory, graph evidence and forecast outputs into auditable public and academic briefings.

## Figure Set

### Figure 7. Pilot forecasting performance

Files:

- `docs/paper/figures/fig07_pilot_forecasting_results.png`
- `docs/paper/figures/fig07_pilot_forecasting_results.pdf`

Role:

Shows repository-snapshot discrimination, Brier score, horizon stability and split size. This is a pilot evaluation-stack smoke test, not final hindcast evidence.

Current result:

- Best raw 7-day AUPRC in the snapshot: `report_text_proxy`, AUPRC = 0.786.
- The result warns that the current snapshot is text/report dominated and must be replaced by a multi-year hindcast before publication.

### Figure 8. Pilot calibration and ablation

Files:

- `docs/paper/figures/fig08_pilot_calibration_ablation.png`
- `docs/paper/figures/fig08_pilot_calibration_ablation.pdf`

Role:

Shows calibration curves, raw versus isotonic Brier score, feature-removal deltas and error rates. The blank/zero ablation panel is scientifically useful because it shows that the current `seer_graph_lite` snapshot does not yet produce separable feature contributions.

Publication interpretation:

- Treat this as evidence that the evaluation machinery is operational.
- Do not claim graph superiority from the current pilot.
- Use it to justify the planned historical benchmark, graph-cleaning and source-holdout experiments.

### Figure 9. Source-grounding and case studies

Files:

- `docs/paper/figures/fig09_pilot_grounding_cases.png`
- `docs/paper/figures/fig09_pilot_grounding_cases.pdf`

Role:

Compares unconstrained LLM output, retrieval-only output and SEER-Graph agent output under weak automatic source-grounding labels. It also identifies hydrology, heat, fire and geophysical case-study candidates.

### Figure 12. LLM response and source-grounding evaluation

Files:

- `docs/paper/figures/fig12_llm_response_evaluation.png`
- `docs/paper/figures/fig12_llm_response_evaluation.pdf`

Caption:

Figure 12. LLM response and source-grounding evaluation from the repository snapshot. a, Supported-claim rate and source precision for unconstrained LLM responses, retrieval-only responses and SEER-Graph agent responses under weak automatic annotations. b, Claim support-label composition, separating strong, partial and unsupported claims. c, Cumulative agent-run count across the repository session history. d, Chat-memory audit showing assistant message count, online model responses, offline local-fallback responses and number of model labels used. The figure evaluates explanation grounding and operational robustness, not hazard-forecast skill.

Current result:

- Agent runs: 16.
- Assistant messages: 13.
- Offline fallback assistant messages: 4.
- Weak source-grounding annotations: 424 claims.
- SEER-Graph agent supported-claim rate: 1.000 under weak automatic labels.
- Unconstrained LLM supported-claim rate: 0.000 under weak automatic labels.

Boundary:

The annotations are weak automatic labels. A publishable claim requires human/expert annotation, blind review of generated statements, bilingual consistency checks and explicit unsupported/contradicted-claim adjudication.

### Figure 13. Model performance summary

Files:

- `docs/paper/figures/fig13_model_performance_summary.png`
- `docs/paper/figures/fig13_model_performance_summary.pdf`

Caption:

Figure 13. Repository-snapshot model performance summary. a, AUROC across 1, 3 and 7 day horizons for representative baselines and SEER-lite. b, 7 day F1 score comparison. c, Event-level predicted probabilities for selected models, with positive examples highlighted. d, Correlation matrix across model scores, showing that several current snapshot baselines are highly correlated. These pilot results are useful for diagnosing the benchmark pipeline but do not replace the required historical hindcast.

## Evaluation Tables Needed for the Manuscript

### Table E1. LLM/source-grounding metrics

Columns:

- system;
- number of generated claims;
- supported-claim rate;
- unsupported-claim rate;
- source precision;
- contradiction-detection rate;
- bilingual consistency;
- annotation mode;
- human-audited subset size.

### Table E2. Response quality rubric

Metrics:

- factual support;
- source citation precision;
- contradiction sensitivity;
- uncertainty calibration in language;
- actionability for public users;
- technical usefulness for researchers;
- English-Chinese consistency;
- refusal/overclaiming control.

### Table E3. Operational robustness

Metrics:

- successful online model calls;
- local fallback calls;
- median response length;
- median response latency once instrumentation is added;
- API quota/rate-limit incidents;
- memory retrieval success;
- region-specific grounding success.

## Required Next Experiments

1. Create 100-200 human-audited claims from generated briefings.
2. Label each claim as supported, partially supported, unsupported, contradicted or unverifiable.
3. Compare four systems: unconstrained LLM, retrieval-only summarizer, SEER-Graph agent, and SEER-Graph agent with bilingual translation.
4. Add latency, token use and model-fallback logging to `/api/chat` and `/api/agents/run`.
5. Report bootstrapped confidence intervals for source precision and unsupported-claim rate.

## Figure Generation

Run:

```bash
python3 docs/paper/build_publication_grade_results_figures.py
```

Summary output:

```text
outputs/benchmark/publication_grade_results_figure_summary.json
```
