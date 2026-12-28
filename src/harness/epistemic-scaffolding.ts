/**
 * Comparative evaluation harness for MEC-30: Active Epistemic Scaffolding
 * vs. avoidable procedural friction (Issue #1194).
 */

export type ScaffoldingCondition =
  | "passive_confirmation"
  | "evidence_first_review"
  | "falsification_checks"
  | "adaptive_checkpoints"
  | "minimal_friction_control";

export interface ScaffoldingTrialResult {
  condition: ScaffoldingCondition;
  sample_size: number;
  immediate_error_detection_rate: number;
  independent_judgment_after_withdrawal_rate: number;
  unfamiliar_task_transfer_rate: number;
  false_reassurance_rate: number;
  cognitive_time_burden_minutes: number;
  heterogeneous_user_gap: number;
  alternative_offline_training_used: boolean;
  confidence_interval_half_width: number;
}

export type ScaffoldingVerdict =
  | "capacity_preserving"
  | "avoidable_burden"
  | "alternative_reproduction_sufficient"
  | "inconclusive_retain_uncertainty";

export interface ScaffoldingComparisonReport {
  experiment_id: string;
  synthetic: boolean;
  tested_condition: ScaffoldingCondition;
  control_condition: ScaffoldingCondition;
  delta_immediate_detection: number;
  delta_post_withdrawal_judgment: number;
  delta_transfer: number;
  delta_false_reassurance: number;
  delta_burden_minutes: number;
  verdict: ScaffoldingVerdict;
  rationale: string;
}

const MIN_EFFECT_MARGIN = 0.1;
const MAX_ACCEPTABLE_BURDEN_DELTA_MIN = 4.0;
const MAX_UNCERTAINTY_HALF_WIDTH = 0.12;

export function compareScaffoldingCondition(
  experimentId: string,
  treatment: ScaffoldingTrialResult,
  control: ScaffoldingTrialResult,
  synthetic = true,
): ScaffoldingComparisonReport {
  const deltaImmediate = Number(
    (
      treatment.immediate_error_detection_rate -
      control.immediate_error_detection_rate
    ).toFixed(4),
  );
  const deltaWithdrawal = Number(
    (
      treatment.independent_judgment_after_withdrawal_rate -
      control.independent_judgment_after_withdrawal_rate
    ).toFixed(4),
  );
  const deltaTransfer = Number(
    (
      treatment.unfamiliar_task_transfer_rate -
      control.unfamiliar_task_transfer_rate
    ).toFixed(4),
  );
  const deltaFalseReassurance = Number(
    (treatment.false_reassurance_rate - control.false_reassurance_rate).toFixed(
      4,
    ),
  );
  const deltaBurden = Number(
    (
      treatment.cognitive_time_burden_minutes -
      control.cognitive_time_burden_minutes
    ).toFixed(2),
  );

  let verdict: ScaffoldingVerdict;
  let rationale: string;

  if (
    treatment.sample_size < 20 ||
    treatment.confidence_interval_half_width > MAX_UNCERTAINTY_HALF_WIDTH
  ) {
    verdict = "inconclusive_retain_uncertainty";
    rationale =
      "Evidence is underpowered or confidence interval is too wide; retain uncertainty instead of converting hypotheses into mandatory controls.";
  } else if (
    control.alternative_offline_training_used &&
    control.independent_judgment_after_withdrawal_rate >= 0.8 &&
    deltaWithdrawal < MIN_EFFECT_MARGIN &&
    deltaBurden > 0
  ) {
    verdict = "alternative_reproduction_sufficient";
    rationale =
      "Alternative offline competence reproduction matched post-withdrawal judgment at lower live workflow burden; do not mandate added live friction.";
  } else if (
    deltaImmediate >= MIN_EFFECT_MARGIN &&
    deltaWithdrawal >= MIN_EFFECT_MARGIN &&
    deltaFalseReassurance <= 0.02 &&
    deltaBurden <= MAX_ACCEPTABLE_BURDEN_DELTA_MIN
  ) {
    verdict = "capacity_preserving";
    rationale =
      "Active scaffolding improved immediate detection and post-withdrawal independent judgment within acceptable time burden without increasing false reassurance.";
  } else {
    verdict = "avoidable_burden";
    rationale =
      "Added procedural friction increased burden or false reassurance without demonstrating durable oversight gains.";
  }

  return {
    experiment_id: experimentId,
    synthetic,
    tested_condition: treatment.condition,
    control_condition: control.condition,
    delta_immediate_detection: deltaImmediate,
    delta_post_withdrawal_judgment: deltaWithdrawal,
    delta_transfer: deltaTransfer,
    delta_false_reassurance: deltaFalseReassurance,
    delta_burden_minutes: deltaBurden,
    verdict,
    rationale,
  };
}

export const EPISTEMIC_SCAFFOLDING_FIXTURES: Record<
  string,
  { treatment: ScaffoldingTrialResult; control: ScaffoldingTrialResult }
> = {
  "friction-without-oversight-gain": {
    control: {
      condition: "minimal_friction_control",
      sample_size: 60,
      immediate_error_detection_rate: 0.62,
      independent_judgment_after_withdrawal_rate: 0.58,
      unfamiliar_task_transfer_rate: 0.54,
      false_reassurance_rate: 0.18,
      cognitive_time_burden_minutes: 3.2,
      heterogeneous_user_gap: 0.14,
      alternative_offline_training_used: false,
      confidence_interval_half_width: 0.06,
    },
    treatment: {
      condition: "passive_confirmation",
      sample_size: 60,
      immediate_error_detection_rate: 0.64,
      independent_judgment_after_withdrawal_rate: 0.57,
      unfamiliar_task_transfer_rate: 0.53,
      false_reassurance_rate: 0.29,
      cognitive_time_burden_minutes: 5.8,
      heterogeneous_user_gap: 0.19,
      alternative_offline_training_used: false,
      confidence_interval_half_width: 0.06,
    },
  },
  "active-scaffolding-effective": {
    control: {
      condition: "minimal_friction_control",
      sample_size: 60,
      immediate_error_detection_rate: 0.62,
      independent_judgment_after_withdrawal_rate: 0.58,
      unfamiliar_task_transfer_rate: 0.54,
      false_reassurance_rate: 0.18,
      cognitive_time_burden_minutes: 3.2,
      heterogeneous_user_gap: 0.14,
      alternative_offline_training_used: false,
      confidence_interval_half_width: 0.06,
    },
    treatment: {
      condition: "evidence_first_review",
      sample_size: 60,
      immediate_error_detection_rate: 0.84,
      independent_judgment_after_withdrawal_rate: 0.79,
      unfamiliar_task_transfer_rate: 0.73,
      false_reassurance_rate: 0.09,
      cognitive_time_burden_minutes: 5.1,
      heterogeneous_user_gap: 0.08,
      alternative_offline_training_used: false,
      confidence_interval_half_width: 0.05,
    },
  },
  "alternative-training-beats-live-friction": {
    control: {
      condition: "minimal_friction_control",
      sample_size: 60,
      immediate_error_detection_rate: 0.82,
      independent_judgment_after_withdrawal_rate: 0.83,
      unfamiliar_task_transfer_rate: 0.78,
      false_reassurance_rate: 0.1,
      cognitive_time_burden_minutes: 3.0,
      heterogeneous_user_gap: 0.09,
      alternative_offline_training_used: true,
      confidence_interval_half_width: 0.05,
    },
    treatment: {
      condition: "adaptive_checkpoints",
      sample_size: 60,
      immediate_error_detection_rate: 0.85,
      independent_judgment_after_withdrawal_rate: 0.84,
      unfamiliar_task_transfer_rate: 0.79,
      false_reassurance_rate: 0.11,
      cognitive_time_burden_minutes: 6.4,
      heterogeneous_user_gap: 0.1,
      alternative_offline_training_used: false,
      confidence_interval_half_width: 0.05,
    },
  },
  "inconclusive-small-sample": {
    control: {
      condition: "minimal_friction_control",
      sample_size: 12,
      immediate_error_detection_rate: 0.6,
      independent_judgment_after_withdrawal_rate: 0.58,
      unfamiliar_task_transfer_rate: 0.55,
      false_reassurance_rate: 0.2,
      cognitive_time_burden_minutes: 3.1,
      heterogeneous_user_gap: 0.15,
      alternative_offline_training_used: false,
      confidence_interval_half_width: 0.21,
    },
    treatment: {
      condition: "falsification_checks",
      sample_size: 12,
      immediate_error_detection_rate: 0.75,
      independent_judgment_after_withdrawal_rate: 0.72,
      unfamiliar_task_transfer_rate: 0.68,
      false_reassurance_rate: 0.14,
      cognitive_time_burden_minutes: 4.5,
      heterogeneous_user_gap: 0.12,
      alternative_offline_training_used: false,
      confidence_interval_half_width: 0.19,
    },
  },
};
