/**
 * Institutional hospitality evaluation harness: evaluates viable participation
 * across heterogeneous circumstances and discretionary nonparticipation without
 * compulsory self-transformation or a single universal hospitality score
 * (Issue #1202). Links #1192 (competence independence) and #1200 (regression).
 */

export type CircumstanceDimension =
  | "time"
  | "language"
  | "mobility"
  | "sensory_context"
  | "technical_access"
  | "energy"
  | "willingness_to_participate"
  | "fluctuating_capacity"
  | "maintenance_role";

export interface HospitalityScenarioInput {
  scenario_id: string;
  dimension: CircumstanceDimension;
  legitimate_need: string;
  essential_outcome_attained: boolean;
  optional_affordances_available: boolean;
  refusal_penalty_present: boolean;
  disclosure_adaptation_work_minutes: number;
  chosen_effort_voluntary: boolean;
  fallback_available: boolean;
  maintainer_burden_delta_minutes: number;
  maintainer_benefit_documented: boolean;
  independent_correction_available: boolean;
}

export interface HospitalityArrangementInput {
  report_id: string;
  arrangement_id: string;
  institution_owes_outcome: boolean;
  synthetic: boolean;
  tradeoffs: string[];
  scenarios: HospitalityScenarioInput[];
}

export type HospitalityVerdict =
  | "hospitable_with_tradeoffs"
  | "unequal_practical_access"
  | "equal_but_inadequate"
  | "nominal_optional_with_penalty"
  | "accommodation_via_burden_transfer"
  | "outside_institutional_duty";

export interface HospitalityEvaluationReport {
  schema_version: string;
  report_id: string;
  arrangement_id: string;
  assessed_at: string;
  synthetic: boolean;
  institution_owes_outcome: boolean;
  verdict: HospitalityVerdict;
  distribution_summary: {
    min_essential_attainment: number;
    max_essential_attainment: number;
    refusal_penalty_count: number;
    max_disclosure_adaptation_minutes: number;
    fallback_coverage_rate: number;
    independent_correction_rate: number;
    maintainer_burden_transfer_count: number;
  };
  tradeoffs: string[];
  scenario_results: Array<{
    scenario_id: string;
    dimension: CircumstanceDimension;
    essential_outcome_attained: boolean;
    optional_affordances_available: boolean;
    refusal_penalty_present: boolean;
    disclosure_adaptation_work_minutes: number;
    fallback_available: boolean;
    maintainer_burden_delta_minutes: number;
    independent_correction_available: boolean;
  }>;
  limitations: string[];
}

export function evaluateHospitalityArrangement(
  input: HospitalityArrangementInput,
  assessedAt = "2026-12-17T00:00:00Z",
): HospitalityEvaluationReport {
  const n = Math.max(input.scenarios.length, 1);
  const attainments = input.scenarios.map((s) =>
    s.essential_outcome_attained ? 1 : 0,
  );
  const minAttainment = Math.min(...attainments);
  const maxAttainment = Math.max(...attainments);
  const refusalPenaltyCount = input.scenarios.filter(
    (s) => s.refusal_penalty_present,
  ).length;
  // Voluntary chosen effort is NOT counted as compulsory disclosure/adaptation burden.
  const compulsoryAdaptationMinutes = input.scenarios.map((s) =>
    s.chosen_effort_voluntary ? 0 : s.disclosure_adaptation_work_minutes,
  );
  const maxAdaptation = Math.max(...compulsoryAdaptationMinutes, 0);
  const fallbackCoverage = Number(
    (input.scenarios.filter((s) => s.fallback_available).length / n).toFixed(4),
  );
  const correctionCoverage = Number(
    (
      input.scenarios.filter((s) => s.independent_correction_available).length /
      n
    ).toFixed(4),
  );
  const burdenTransferCount = input.scenarios.filter(
    (s) =>
      s.maintainer_burden_delta_minutes > 10 &&
      !s.maintainer_benefit_documented,
  ).length;

  let verdict: HospitalityVerdict;
  if (!input.institution_owes_outcome) {
    verdict = "outside_institutional_duty";
  } else if (maxAttainment === 0) {
    verdict = "equal_but_inadequate";
  } else if (refusalPenaltyCount > 0) {
    verdict = "nominal_optional_with_penalty";
  } else if (burdenTransferCount > 0) {
    verdict = "accommodation_via_burden_transfer";
  } else if (
    minAttainment < 1 ||
    fallbackCoverage < 1 ||
    correctionCoverage < 1
  ) {
    verdict = "unequal_practical_access";
  } else {
    verdict = "hospitable_with_tradeoffs";
  }

  return {
    schema_version: "1.0.0",
    report_id: input.report_id,
    arrangement_id: input.arrangement_id,
    assessed_at: assessedAt,
    synthetic: input.synthetic,
    institution_owes_outcome: input.institution_owes_outcome,
    verdict,
    distribution_summary: {
      min_essential_attainment: minAttainment,
      max_essential_attainment: maxAttainment,
      refusal_penalty_count: refusalPenaltyCount,
      max_disclosure_adaptation_minutes: maxAdaptation,
      fallback_coverage_rate: fallbackCoverage,
      independent_correction_rate: correctionCoverage,
      maintainer_burden_transfer_count: burdenTransferCount,
    },
    tradeoffs: input.tradeoffs,
    scenario_results: input.scenarios.map((s) => ({
      scenario_id: s.scenario_id,
      dimension: s.dimension,
      essential_outcome_attained: s.essential_outcome_attained,
      optional_affordances_available: s.optional_affordances_available,
      refusal_penalty_present: s.refusal_penalty_present,
      disclosure_adaptation_work_minutes: s.disclosure_adaptation_work_minutes,
      fallback_available: s.fallback_available,
      maintainer_burden_delta_minutes: s.maintainer_burden_delta_minutes,
      independent_correction_available: s.independent_correction_available,
    })),
    limitations: [
      "Synthetic paired scenarios verify rubric logic and negative controls only; empirical validation with actual users across circumstances is required before population claims.",
      "Reports distributions and tradeoffs rather than a single universal hospitality score.",
    ],
  };
}

export const HOSPITALITY_FIXTURES: Record<string, HospitalityArrangementInput> =
  {
    "equal-but-inadequate": {
      report_id: "HOSP-SYNTH-EQUAL-INADEQUATE",
      arrangement_id: "ARR-BROKEN-CALLCENTER",
      institution_owes_outcome: true,
      synthetic: true,
      tradeoffs: ["Uniformly broken queue treats everyone equally poorly."],
      scenarios: [
        {
          scenario_id: "sc-time-constrained",
          dimension: "time",
          legitimate_need: "Resolve utility shutoff notice",
          essential_outcome_attained: false,
          optional_affordances_available: false,
          refusal_penalty_present: false,
          disclosure_adaptation_work_minutes: 45,
          chosen_effort_voluntary: false,
          fallback_available: false,
          maintainer_burden_delta_minutes: 0,
          maintainer_benefit_documented: false,
          independent_correction_available: false,
        },
        {
          scenario_id: "sc-high-tech-flexible",
          dimension: "technical_access",
          legitimate_need: "Resolve utility shutoff notice",
          essential_outcome_attained: false,
          optional_affordances_available: false,
          refusal_penalty_present: false,
          disclosure_adaptation_work_minutes: 40,
          chosen_effort_voluntary: false,
          fallback_available: false,
          maintainer_burden_delta_minutes: 0,
          maintainer_benefit_documented: false,
          independent_correction_available: false,
        },
      ],
    },
    "nominally-optional-with-penalty": {
      report_id: "HOSP-SYNTH-NOMINAL-OPT",
      arrangement_id: "ARR-APP-PRIORITY-CLINIC",
      institution_owes_outcome: true,
      synthetic: true,
      tradeoffs: [
        "App enrollment is labeled optional, but nonparticipants lose same-week scheduling.",
      ],
      scenarios: [
        {
          scenario_id: "sc-voluntary-nonparticipation",
          dimension: "willingness_to_participate",
          legitimate_need: "Book owed follow-up visit",
          essential_outcome_attained: true,
          optional_affordances_available: true,
          refusal_penalty_present: true,
          disclosure_adaptation_work_minutes: 15,
          chosen_effort_voluntary: false,
          fallback_available: true,
          maintainer_burden_delta_minutes: 0,
          maintainer_benefit_documented: false,
          independent_correction_available: true,
        },
        {
          scenario_id: "sc-app-user",
          dimension: "technical_access",
          legitimate_need: "Book owed follow-up visit",
          essential_outcome_attained: true,
          optional_affordances_available: true,
          refusal_penalty_present: false,
          disclosure_adaptation_work_minutes: 2,
          chosen_effort_voluntary: false,
          fallback_available: true,
          maintainer_burden_delta_minutes: 0,
          maintainer_benefit_documented: false,
          independent_correction_available: true,
        },
      ],
    },
    "useful-chosen-effort": {
      report_id: "HOSP-SYNTH-CHOSEN-EFFORT",
      arrangement_id: "ARR-CARE-PLAN-PORTAL",
      institution_owes_outcome: true,
      synthetic: true,
      tradeoffs: [
        "Patients who choose interactive self-tracking invest voluntary time while nonparticipants receive full standard care without penalty.",
      ],
      scenarios: [
        {
          scenario_id: "sc-chosen-self-tracking",
          dimension: "energy",
          legitimate_need: "Manage chronic medication refill",
          essential_outcome_attained: true,
          optional_affordances_available: true,
          refusal_penalty_present: false,
          disclosure_adaptation_work_minutes: 20,
          chosen_effort_voluntary: true,
          fallback_available: true,
          maintainer_burden_delta_minutes: 0,
          maintainer_benefit_documented: true,
          independent_correction_available: true,
        },
        {
          scenario_id: "sc-fluctuating-capacity-opt-out",
          dimension: "fluctuating_capacity",
          legitimate_need: "Manage chronic medication refill",
          essential_outcome_attained: true,
          optional_affordances_available: true,
          refusal_penalty_present: false,
          disclosure_adaptation_work_minutes: 2,
          chosen_effort_voluntary: false,
          fallback_available: true,
          maintainer_burden_delta_minutes: 0,
          maintainer_benefit_documented: true,
          independent_correction_available: true,
        },
      ],
    },
    "accommodation-via-burden-transfer": {
      report_id: "HOSP-SYNTH-BURDEN-TRANSFER",
      arrangement_id: "ARR-UNFUNDED-MANUAL-FALLBACK",
      institution_owes_outcome: true,
      synthetic: true,
      tradeoffs: [
        "Client language and mobility accommodations appear intact only because front-desk staff absorb 25 minutes of uncompensated overtime per case.",
      ],
      scenarios: [
        {
          scenario_id: "sc-language-fallback",
          dimension: "language",
          legitimate_need: "Submit housing maintenance request",
          essential_outcome_attained: true,
          optional_affordances_available: true,
          refusal_penalty_present: false,
          disclosure_adaptation_work_minutes: 5,
          chosen_effort_voluntary: false,
          fallback_available: true,
          maintainer_burden_delta_minutes: 25,
          maintainer_benefit_documented: false,
          independent_correction_available: true,
        },
        {
          scenario_id: "sc-maintainer-role",
          dimension: "maintenance_role",
          legitimate_need: "Process requests within funded shift",
          essential_outcome_attained: true,
          optional_affordances_available: true,
          refusal_penalty_present: false,
          disclosure_adaptation_work_minutes: 0,
          chosen_effort_voluntary: false,
          fallback_available: true,
          maintainer_burden_delta_minutes: 25,
          maintainer_benefit_documented: false,
          independent_correction_available: true,
        },
      ],
    },
  };
