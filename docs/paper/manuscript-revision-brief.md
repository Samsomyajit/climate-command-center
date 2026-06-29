# Manuscript Revision Brief

## Agent Roles Used

The paper package was revised using five specialist passes:

- **Nature figure pass:** audited figure logic, confirmed the Python/matplotlib route, and separated current conceptual/deployment figures from empirical figures required for publication.
- **Academic-search pass:** identified core datasets, benchmark precedents, baseline families, calibration metrics, source-grounding references and reproducibility risks.
- **Citation pass:** created a provisional citation map with claim-level placement guidance and references R01-R41.
- **Reviewer pass:** treated the manuscript as a pre-submission Q1 paper and identified the fatal gap: the package is currently a strong benchmark/method/deployment plan, not a results paper.
- **Nature-writing pass:** converted those critiques into a benchmark-first manuscript structure centered on CLIMATE-OPS-BENCH, with SEER-Graph as the reference method and Climate Command Center as feasibility evidence.

## Locked Manuscript Argument

In climate-risk decision support, the manuscript defines a reproducible region-day-domain benchmark and a source-grounded threat-graph framework for evaluating 1/3/7-day environmental impact forecasts and auditable public/academic briefings, with deployment evidence limited to feasibility and all performance claims awaiting hindcast, ablation, calibration and source-grounding results.

## Claim Discipline

The current manuscript must not claim that SEER-Graph improves forecasting, calibration, false-alarm reduction, source-grounding quality, bilingual equivalence or user actionability beyond the repository-snapshot pilot.

The safe claims today are:

- CLIMATE-OPS-BENCH defines a reproducible benchmark protocol and now has a repository-snapshot pilot export.
- SEER-Graph defines a source-aware temporal threat-graph reference method, but SEER-Graph-lite did not outperform simpler spatiotemporal/logistic baselines in the pilot.
- Climate Command Center demonstrates live evidence capture, persistent memory, graph visualization and bilingual user interaction.
- The required evaluation package is now specified and partially executed as a pilot.

## Completed Pilot Artifacts

The repository now contains an executable benchmark smoke test:

- `benchmark/run_snapshot_benchmark.py`
- `data/processed/climate_ops_bench_v0_1/region_day_domain_records.csv`
- `data/processed/climate_ops_bench_v0_1/region_day_domain_records.jsonl`
- `data/processed/climate_ops_bench_v0_1/source_manifest.json`
- `data/processed/climate_ops_bench_v0_1/split_manifest.json`
- `outputs/benchmark/baseline_metrics.csv`
- `outputs/benchmark/ablation_results.csv`
- `outputs/benchmark/calibration_results.csv`
- `outputs/benchmark/source_grounding_eval.csv`
- `outputs/benchmark/source_grounding_annotations.csv`
- `outputs/benchmark/case_studies.json`
- `outputs/benchmark/benchmark_summary.json`

Main pilot readout:

- 691 records; 414 train, 138 validation, 139 test.
- 207 regions, 8 domains and 11 sources.
- Best 7-day pilot discrimination: spatiotemporal graph proxy, AUROC 0.806 and AUPRC 0.799.
- SEER-Graph-lite: AUROC 0.713, AUPRC 0.682 and Brier 0.245.
- Removing graph features improved AUPRC by 0.040, indicating that graph construction requires cleaner historical supervision.
- Weak automatic source-grounding annotations: 479 claims.
- Pilot case-study domains: fire, hydrology, multi-hazard and heat.

## Minimum Evidence Package Before Submission

Before submitting to Sustainable Cities and Society, Sustainable Energy Technologies and Assessments, Energy and AI, Journal of Environmental Management or a similar Q1 venue, the repository still needs:

1. CLIMATE-OPS-BENCH v0.1 with at least five historical years and at least three impact domains.
2. Fixed temporal, geographic/basin, event and source-holdout splits.
3. Source manifests with licenses/access notes, retrieval dates, preprocessing versions and missingness flags.
4. Stronger baselines on the multi-year dataset: XGBoost/random forest, temporal neural baseline, spatiotemporal GNN and LLM-only analyst where feasible.
5. Ablations rerun on the multi-year dataset: no graph, no diagnostic features, no source agreement, no report text, no calibration and no agentic explanation for briefing metrics.
6. Metrics rerun on independent labels: AUROC, AUPRC, F1, Brier score, expected calibration error, negative log likelihood, reliability curves, lead-time gain, false-alarm burden and top-k/NDCG where relevant.
7. Human or expert-checked source-grounding set with at least 200 annotated claims balanced across English/Chinese, public/academic audiences and hazard domains.
8. At least three pre-declared historical case studies with timelines, source evidence, 7/3/1-day forecasts, graph paths, baseline comparison and error analysis.
9. A reproducibility archive with environment files, random seeds, model configs, split manifests, checksums, source-code release and repository DOI.

## Figure Replacement Plan

The current figures are styled and useful for a proposal/manuscript scaffold, but the final main paper should prioritize empirical evidence:

- Main forecasting performance by horizon and domain.
- Calibration curves and uncertainty analysis.
- Ablation deltas for graph structure, diagnostics, source agreement, report text and calibration.
- Source-grounding and bilingual consistency results.
- Case-study timeline and error analysis.

The current live deployment snapshot should move to the deployment section or supplement unless the final journal format allows a systems-feasibility figure in the main text.
