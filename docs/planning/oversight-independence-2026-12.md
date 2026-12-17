# Methodological and Evidentiary Independence in AI-Assisted Oversight

Status: Draft evaluation protocol, schema, and reference checker (Issue #1193). Synthetic fixtures verify scoring logic only.

## 1. Inventory and five-way taxonomy

Existing Ethotechnics contracts (`Endogenous Authorization`, `dependency-record.schema.json`'s `independent_evaluation`, and `STD-08` `independent_of_executor`) establish **organizational independence** between executor and evaluator. They do not test whether multiple organizationally separate evaluators share models, scaffolds, methods, or evidence packets.

This protocol separates five dimensions:

1. **Organizational**: Evaluators report outside the executing team's management chain.
2. **Technical**: Evaluators use distinct base models, weights, and agent scaffolds.
3. **Methodological**: Evaluators choose analytical specifications, thresholds, and tests independently.
4. **Evidentiary**: Evaluators pull and verify primary records independently rather than reading the same pre-filtered summary.
5. **Decisional**: Evaluators hold actual institutional authority to enforce a conflicting conclusion.

## 2. Experimental protocol and scoring

The checker (`src/harness/oversight-independence.ts`) and schema (`public/standards/oversight-independence-record.schema.json`) compare five conditions on identical audit questions:

- `same_model_different_run`
- `different_scaffold`
- `different_model`
- `independent_evidence_and_method`
- `human_comparison`

Reported metrics: `effective_independent_corroboration` (discounting nominal evaluator count by pairwise technical, methodological, and source correlation), `correlated_error_rate`, `method_diversity_ratio`, `mean_source_overlap_jaccard`, `missed_counterevidence_rate`, `undisclosed_shared_dependencies`, and `diversity_without_correctness`.

## 3. Shared-dependency disclosure and external evidence engine note

- **Preventing corroboration inflation**: Where evaluators share models, scaffolds, or evidence corpora, the record requires explicit `shared_dependency_disclosure` and caps evidentiary weight at the effective independent count rather than the nominal headcount.
- **Applicability to an external evidence engine**: If an external evidence engine (outside this repository) aggregates automated review verdicts, it should ingest `shared_models`, `shared_scaffolds`, and `evidence_source_ids` before treating multiple agreeing agent verdicts as independent corroboration.

## 4. Primary research verification and caveats

- Meysam Alizadeh, Nils A. Herrmann, Mohsen Mosleh, Fabrizio Gilardi, and Enkelejda Kasneci (December 8, 2026), _Evaluating Human Intervention to Mitigate Methodological Homogenization in AI-Assisted Research_, `arXiv:2612.13140`.
- **Observed scope**: Tested checkpointing across four methodological decisions (sampling, measurement, model specification, conclusion rule) for Claude Code and Codex (and Opus 4.7 / GPT-5.5 in a shared minimal scaffold). Found that repeated runs share methodological tendencies ("one hundred runs of the same agent are not one hundred independent analysts"), that interventions helped when choices were removed from agent discretion, and that both models and scaffolds shape homogenization.
- **External-validity caveats**: The authors note modest cohort sizes and that non-significant differences should not be read as equivalence. Do not extrapolate a limited research-task experiment into universal claims of collective epistemic impoverishment; treat shared-dependency disclosure as a concrete audit check rather than a new foundational law.
