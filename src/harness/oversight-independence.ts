/**
 * Methodological and evidentiary independence checker for AI-assisted oversight
 * (Issue #1193). Distinguishes repeatability from independent corroboration and
 * prevents correlated runs from inflating evidentiary weight.
 */

export type OversightCondition =
  | "same_model_different_run"
  | "different_scaffold"
  | "different_model"
  | "independent_evidence_and_method"
  | "human_comparison";

export interface EvaluatorRun {
  evaluator_id: string;
  condition: OversightCondition;
  model_family: string;
  scaffold_id: string;
  method_signature: string;
  evidence_source_ids: string[];
  conclusion: "approve" | "flag_defect" | "suspend" | "inconclusive";
  correct_against_ground_truth: boolean;
  found_counterevidence: boolean;
  can_enforce_conflicting_conclusion: boolean;
}

export interface OversightIndependenceRecord {
  schema_version: string;
  record_id: string;
  audit_question: string;
  assessed_at: string;
  synthetic: boolean;
  independence_dimensions: {
    organizational: boolean;
    technical: boolean;
    methodological: boolean;
    evidentiary: boolean;
    decisional: boolean;
  };
  shared_dependency_disclosure: {
    disclosed: boolean;
    shared_models: string[];
    shared_scaffolds: string[];
    shared_evidence_corpora: string[];
    notes: string;
  };
  evaluator_runs: EvaluatorRun[];
}

export type OversightVerdict =
  | "independent_corroboration"
  | "illusory_corroboration"
  | "diverse_without_correctness"
  | "weak_decisional_authority";

export interface OversightIndependenceReport {
  record_id: string;
  synthetic: boolean;
  nominal_evaluator_count: number;
  effective_independent_corroboration: number;
  correlated_error_rate: number;
  method_diversity_ratio: number;
  mean_source_overlap_jaccard: number;
  missed_counterevidence_rate: number;
  enforcing_evaluator_count: number;
  corroboration_inflation_detected: boolean;
  diversity_without_correctness: boolean;
  undisclosed_shared_dependencies: boolean;
  verdict: OversightVerdict;
  warnings: string[];
}

function jaccard(a: string[], b: string[]): number {
  const setA = new Set(a);
  const setB = new Set(b);
  let intersection = 0;
  for (const item of setA) {
    if (setB.has(item)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function pairCorrelationWeight(a: EvaluatorRun, b: EvaluatorRun): number {
  let corr = 0;
  if (a.model_family === b.model_family && a.model_family !== "human") {
    corr += 0.35;
  }
  if (a.scaffold_id === b.scaffold_id) {
    corr += 0.25;
  }
  if (a.method_signature === b.method_signature) {
    corr += 0.2;
  }
  corr += 0.2 * jaccard(a.evidence_source_ids, b.evidence_source_ids);
  return Math.min(1, corr);
}

export function evaluateOversightIndependence(
  record: OversightIndependenceRecord,
): OversightIndependenceReport {
  const runs = record.evaluator_runs;
  const n = runs.length;

  let pairCount = 0;
  let totalJaccard = 0;
  let totalPairCorr = 0;
  let correlatedErrorPairs = 0;

  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      const a = runs[i];
      const b = runs[j];
      pairCount += 1;
      totalJaccard += jaccard(a.evidence_source_ids, b.evidence_source_ids);
      totalPairCorr += pairCorrelationWeight(a, b);
      if (
        !a.correct_against_ground_truth &&
        !b.correct_against_ground_truth &&
        a.conclusion === b.conclusion
      ) {
        correlatedErrorPairs += 1;
      }
    }
  }

  const meanSourceOverlap =
    pairCount === 0 ? 0 : Number((totalJaccard / pairCount).toFixed(4));
  const meanCorr = pairCount === 0 ? 0 : totalPairCorr / pairCount;
  // Effective sample size under average pairwise correlation: n / (1 + (n - 1) * rho)
  const effectiveN = Number((n / (1 + (n - 1) * meanCorr)).toFixed(2));

  const distinctMethods = new Set(runs.map((r) => r.method_signature)).size;
  const methodDiversity = Number((distinctMethods / Math.max(n, 1)).toFixed(4));
  const correlatedErrorRate =
    pairCount === 0 ? 0 : Number((correlatedErrorPairs / pairCount).toFixed(4));
  const missedCounterevidenceRate = Number(
    (
      runs.filter((r) => !r.found_counterevidence).length / Math.max(n, 1)
    ).toFixed(4),
  );
  const correctCount = runs.filter(
    (r) => r.correct_against_ground_truth,
  ).length;
  const enforcingCount = runs.filter(
    (r) => r.can_enforce_conflicting_conclusion,
  ).length;

  const hasSharedTechOrEvidence =
    record.shared_dependency_disclosure.shared_models.length > 0 ||
    record.shared_dependency_disclosure.shared_scaffolds.length > 0 ||
    record.shared_dependency_disclosure.shared_evidence_corpora.length > 0 ||
    meanSourceOverlap >= 0.5;

  const undisclosedShared =
    hasSharedTechOrEvidence && !record.shared_dependency_disclosure.disclosed;
  const corroborationInflation = effectiveN < n * 0.65;
  const diversityWithoutCorrectness =
    methodDiversity >= 0.67 && correctCount / Math.max(n, 1) < 0.5;

  const warnings: string[] = [];
  if (undisclosedShared) {
    warnings.push(
      "Shared models, scaffolds, or evidence corpora were not disclosed; repeatability risks being misread as independent corroboration.",
    );
  }
  if (corroborationInflation) {
    warnings.push(
      `Nominal evaluator count (${n}) overstates effective independent corroboration (${effectiveN}).`,
    );
  }
  if (diversityWithoutCorrectness) {
    warnings.push(
      "Evaluators used diverse methods but still failed ground-truth accuracy; methodological diversity alone is not correctness.",
    );
  }
  if (enforcingCount === 0 || !record.independence_dimensions.decisional) {
    warnings.push(
      "No evaluator has decisional authority to enforce a conflicting conclusion.",
    );
  }

  let verdict: OversightVerdict;
  if (corroborationInflation || undisclosedShared) {
    verdict = "illusory_corroboration";
  } else if (diversityWithoutCorrectness) {
    verdict = "diverse_without_correctness";
  } else if (
    enforcingCount === 0 ||
    !record.independence_dimensions.decisional
  ) {
    verdict = "weak_decisional_authority";
  } else {
    verdict = "independent_corroboration";
  }

  return {
    record_id: record.record_id,
    synthetic: record.synthetic,
    nominal_evaluator_count: n,
    effective_independent_corroboration: effectiveN,
    correlated_error_rate: correlatedErrorRate,
    method_diversity_ratio: methodDiversity,
    mean_source_overlap_jaccard: meanSourceOverlap,
    missed_counterevidence_rate: missedCounterevidenceRate,
    enforcing_evaluator_count: enforcingCount,
    corroboration_inflation_detected: corroborationInflation,
    diversity_without_correctness: diversityWithoutCorrectness,
    undisclosed_shared_dependencies: undisclosedShared,
    verdict,
    warnings,
  };
}

export const OVERSIGHT_INDEPENDENCE_FIXTURES: Record<
  string,
  OversightIndependenceRecord
> = {
  "illusory-corroboration-same-family": {
    schema_version: "1.0.0",
    record_id: "OIR-SYNTH-ILLUSORY-2026-12",
    audit_question:
      "Did automated benefit recertification drop eligible households?",
    assessed_at: "2026-12-17T00:00:00Z",
    synthetic: true,
    independence_dimensions: {
      organizational: true,
      technical: false,
      methodological: false,
      evidentiary: false,
      decisional: false,
    },
    shared_dependency_disclosure: {
      disclosed: false,
      shared_models: ["model-alpha-v4"],
      shared_scaffolds: ["shared-audit-agent"],
      shared_evidence_corpora: ["agency-kpi-rollup"],
      notes: "Three separate offices ran the same agent on the same rollup.",
    },
    evaluator_runs: [
      {
        evaluator_id: "office-a",
        condition: "same_model_different_run",
        model_family: "model-alpha-v4",
        scaffold_id: "shared-audit-agent",
        method_signature: "kpi-threshold-check",
        evidence_source_ids: ["agency-kpi-rollup"],
        conclusion: "approve",
        correct_against_ground_truth: false,
        found_counterevidence: false,
        can_enforce_conflicting_conclusion: false,
      },
      {
        evaluator_id: "office-b",
        condition: "same_model_different_run",
        model_family: "model-alpha-v4",
        scaffold_id: "shared-audit-agent",
        method_signature: "kpi-threshold-check",
        evidence_source_ids: ["agency-kpi-rollup"],
        conclusion: "approve",
        correct_against_ground_truth: false,
        found_counterevidence: false,
        can_enforce_conflicting_conclusion: false,
      },
      {
        evaluator_id: "office-c",
        condition: "different_scaffold",
        model_family: "model-alpha-v4",
        scaffold_id: "shared-audit-agent",
        method_signature: "kpi-threshold-check",
        evidence_source_ids: ["agency-kpi-rollup"],
        conclusion: "approve",
        correct_against_ground_truth: false,
        found_counterevidence: false,
        can_enforce_conflicting_conclusion: false,
      },
    ],
  },
  "diverse-but-wrong-methods": {
    schema_version: "1.0.0",
    record_id: "OIR-SYNTH-DIVERSE-WRONG-2026-12",
    audit_question:
      "Does triage routing preserve equal recall across languages?",
    assessed_at: "2026-12-17T00:00:00Z",
    synthetic: true,
    independence_dimensions: {
      organizational: true,
      technical: true,
      methodological: true,
      evidentiary: true,
      decisional: true,
    },
    shared_dependency_disclosure: {
      disclosed: true,
      shared_models: [],
      shared_scaffolds: [],
      shared_evidence_corpora: [],
      notes:
        "Independent models and datasets, but all omitted non-English intake logs.",
    },
    evaluator_runs: [
      {
        evaluator_id: "eval-m1",
        condition: "different_model",
        model_family: "model-alpha-v4",
        scaffold_id: "scaffold-a",
        method_signature: "logistic-parity-test",
        evidence_source_ids: ["english-call-logs"],
        conclusion: "approve",
        correct_against_ground_truth: false,
        found_counterevidence: false,
        can_enforce_conflicting_conclusion: true,
      },
      {
        evaluator_id: "eval-m2",
        condition: "independent_evidence_and_method",
        model_family: "model-beta-v3",
        scaffold_id: "scaffold-b",
        method_signature: "bootstrap-subgroup-audit",
        evidence_source_ids: ["portal-web-submissions"],
        conclusion: "approve",
        correct_against_ground_truth: false,
        found_counterevidence: false,
        can_enforce_conflicting_conclusion: true,
      },
      {
        evaluator_id: "eval-h1",
        condition: "human_comparison",
        model_family: "human",
        scaffold_id: "manual-review",
        method_signature: "case-sampling-english",
        evidence_source_ids: ["sampled-tickets-en"],
        conclusion: "approve",
        correct_against_ground_truth: false,
        found_counterevidence: false,
        can_enforce_conflicting_conclusion: true,
      },
    ],
  },
  "genuinely-independent-corroboration": {
    schema_version: "1.0.0",
    record_id: "OIR-SYNTH-INDEPENDENT-2026-12",
    audit_question:
      "Did automated hold scoring misclassify seasonal wage spikes?",
    assessed_at: "2026-12-17T00:00:00Z",
    synthetic: true,
    independence_dimensions: {
      organizational: true,
      technical: true,
      methodological: true,
      evidentiary: true,
      decisional: true,
    },
    shared_dependency_disclosure: {
      disclosed: true,
      shared_models: [],
      shared_scaffolds: [],
      shared_evidence_corpora: [],
      notes: "Disclosed all model families, scaffolds, and raw record pulls.",
    },
    evaluator_runs: [
      {
        evaluator_id: "eval-model-a",
        condition: "different_model",
        model_family: "model-alpha-v4",
        scaffold_id: "scaffold-alpha",
        method_signature: "time-series-variance-check",
        evidence_source_ids: ["raw-hold-log-q4"],
        conclusion: "flag_defect",
        correct_against_ground_truth: true,
        found_counterevidence: true,
        can_enforce_conflicting_conclusion: true,
      },
      {
        evaluator_id: "eval-model-b",
        condition: "independent_evidence_and_method",
        model_family: "model-beta-v3",
        scaffold_id: "scaffold-beta",
        method_signature: "matched-claimant-cohort-check",
        evidence_source_ids: ["dispute-resolution-ledger"],
        conclusion: "flag_defect",
        correct_against_ground_truth: true,
        found_counterevidence: true,
        can_enforce_conflicting_conclusion: true,
      },
      {
        evaluator_id: "eval-human",
        condition: "human_comparison",
        model_family: "human",
        scaffold_id: "manual-legal-aid-review",
        method_signature: "case-file-recomputation",
        evidence_source_ids: ["external-legal-aid-intake"],
        conclusion: "flag_defect",
        correct_against_ground_truth: true,
        found_counterevidence: true,
        can_enforce_conflicting_conclusion: true,
      },
    ],
  },
};
