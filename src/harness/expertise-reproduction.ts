/**
 * Deterministic checker distinguishing retained expertise from reproducible expertise
 * under STD-06 §5.4 and Law XII (Issue #1191).
 */

export type ReproductionVerdict =
  | "reproducible"
  | "retained_only_pipeline_depleted"
  | "unassessed_reproduction"
  | "both_depleted";

export interface ExpertiseReproductionBlock {
  capacity_reproduction_path: string;
  successor_coverage: {
    current_independent_staff: number;
    qualified_successors_ready: number;
    in_training_count: number;
    minimum_preservation_floor: number;
    review_period_days: number;
    owner: string;
  };
  time_to_reconstitute: {
    estimate_months: number;
    basis: string;
    within_turnover_horizon: boolean;
  };
  independent_performance_evidence: {
    tested_without_system: boolean;
    last_assessed: string;
    pass_rate: number;
    sample_size: number;
    notes: string;
  };
  training_opportunity_displacement: {
    displaced_entry_tasks: string[];
    severity: "none" | "moderate" | "high" | "complete";
    mitigation_in_place: boolean;
    alternative_training_methods: string[];
  };
  erosion_trigger: {
    condition: string;
    triggered: boolean;
    action_required: string;
  };
}

export interface DependencyRecordInput {
  dependency_id: string;
  system_ref: string;
  assessed_at: string;
  exposure_score: {
    dependency_depth: number;
  };
  expertise_retained: {
    roles: string[];
    last_exercised: string;
  };
  last_withdrawal_rehearsal: {
    at: string;
    outcome: "succeeded" | "partial" | "failed" | "not_rehearsed";
    notes: string;
  };
  expertise_reproduction?: ExpertiseReproductionBlock;
}

export interface ReproductionFinding {
  code:
    | "missing_reproduction_evidence"
    | "below_successor_floor"
    | "reconstitution_exceeds_turnover"
    | "no_unaided_successor_test"
    | "low_unaided_pass_rate"
    | "unmitigated_training_displacement"
    | "erosion_trigger_active";
  severity: "high" | "medium";
  message: string;
}

export interface ExpertiseReproductionReport {
  dependency_id: string;
  system_ref: string;
  retention_passes: boolean;
  reproduction_passes: boolean;
  verdict: ReproductionVerdict;
  findings: ReproductionFinding[];
  synthetic: boolean;
}

const MIN_UNAIDED_PASS_RATE = 0.75;

export function evaluateExpertiseReproduction(
  record: DependencyRecordInput,
  synthetic = true,
): ExpertiseReproductionReport {
  const retention_passes =
    record.expertise_retained.roles.length > 0 &&
    record.last_withdrawal_rehearsal.outcome === "succeeded";

  const findings: ReproductionFinding[] = [];
  const repro = record.expertise_reproduction;

  if (!repro) {
    if (record.exposure_score.dependency_depth >= 1) {
      findings.push({
        code: "missing_reproduction_evidence",
        severity: "high",
        message:
          "Dependency depth is 1 or higher, but expertise_reproduction is omitted; retention alone does not evidence successor replenishment.",
      });
    }
    return {
      dependency_id: record.dependency_id,
      system_ref: record.system_ref,
      retention_passes,
      reproduction_passes: false,
      verdict: "unassessed_reproduction",
      findings,
      synthetic,
    };
  }

  if (
    repro.successor_coverage.qualified_successors_ready <
    repro.successor_coverage.minimum_preservation_floor
  ) {
    findings.push({
      code: "below_successor_floor",
      severity: "high",
      message: `Qualified successors (${repro.successor_coverage.qualified_successors_ready}) are below the preservation floor (${repro.successor_coverage.minimum_preservation_floor}).`,
    });
  }

  if (!repro.time_to_reconstitute.within_turnover_horizon) {
    findings.push({
      code: "reconstitution_exceeds_turnover",
      severity: "high",
      message: `Reconstitution estimate (${repro.time_to_reconstitute.estimate_months} months) exceeds expected staff turnover horizon.`,
    });
  }

  if (
    !repro.independent_performance_evidence.tested_without_system ||
    repro.independent_performance_evidence.sample_size === 0
  ) {
    findings.push({
      code: "no_unaided_successor_test",
      severity: "high",
      message:
        "No unaided successor performance evidence is recorded; assisted productivity does not demonstrate independent competence.",
    });
  } else if (
    repro.independent_performance_evidence.pass_rate < MIN_UNAIDED_PASS_RATE
  ) {
    findings.push({
      code: "low_unaided_pass_rate",
      severity: "medium",
      message: `Unaided successor pass rate (${repro.independent_performance_evidence.pass_rate}) is below ${MIN_UNAIDED_PASS_RATE}.`,
    });
  }

  if (
    (repro.training_opportunity_displacement.severity === "high" ||
      repro.training_opportunity_displacement.severity === "complete") &&
    (!repro.training_opportunity_displacement.mitigation_in_place ||
      repro.training_opportunity_displacement.alternative_training_methods
        .length === 0)
  ) {
    findings.push({
      code: "unmitigated_training_displacement",
      severity: "high",
      message: `Formative task displacement is ${repro.training_opportunity_displacement.severity} without funded alternative training methods.`,
    });
  }

  if (repro.erosion_trigger.triggered) {
    findings.push({
      code: "erosion_trigger_active",
      severity: "high",
      message: `Erosion trigger is active: ${repro.erosion_trigger.condition}`,
    });
  }

  const reproduction_passes = findings.length === 0;
  let verdict: ReproductionVerdict;
  if (retention_passes && reproduction_passes) {
    verdict = "reproducible";
  } else if (retention_passes && !reproduction_passes) {
    verdict = "retained_only_pipeline_depleted";
  } else if (!retention_passes && reproduction_passes) {
    verdict = "reproducible";
  } else {
    verdict = "both_depleted";
  }

  return {
    dependency_id: record.dependency_id,
    system_ref: record.system_ref,
    retention_passes,
    reproduction_passes,
    verdict,
    findings,
    synthetic,
  };
}

/**
 * Counterexample and control fixtures (synthetic: true).
 */
export const EXPERTISE_REPRODUCTION_FIXTURES: Record<
  string,
  DependencyRecordInput
> = {
  "retained-now-unreproducible-later": {
    dependency_id: "DEP-SYNTH-PIPELINE-DEPLETED-2026-12",
    system_ref: "clinical-coding-agent-v4",
    assessed_at: "2026-12-15T00:00:00Z",
    exposure_score: { dependency_depth: 3 },
    expertise_retained: {
      roles: ["Senior Coding Auditor", "Lead Revenue Integrity Specialist"],
      last_exercised: "2026-11-30T00:00:00Z",
    },
    last_withdrawal_rehearsal: {
      at: "2026-11-30T00:00:00Z",
      outcome: "succeeded",
      notes:
        "Four senior auditors with 12+ years tenure cleared the rehearsal backlog manually within SLA.",
    },
    expertise_reproduction: {
      capacity_reproduction_path:
        "No formal pathway; entry-level coding roles were eliminated in 2024.",
      successor_coverage: {
        current_independent_staff: 4,
        qualified_successors_ready: 0,
        in_training_count: 0,
        minimum_preservation_floor: 2,
        review_period_days: 90,
        owner: "Director of Health Information Management",
      },
      time_to_reconstitute: {
        estimate_months: 24,
        basis:
          "External recruitment plus domain credentialing; two of four senior auditors retire within 14 months.",
        within_turnover_horizon: false,
      },
      independent_performance_evidence: {
        tested_without_system: false,
        last_assessed: "2026-11-30T00:00:00Z",
        pass_rate: 0,
        sample_size: 0,
        notes:
          "Junior reviewers only supervise agent suggestions; none have been tested on unaided chart abstraction.",
      },
      training_opportunity_displacement: {
        displaced_entry_tasks: [
          "Outpatient chart abstraction",
          "Payer denial root-cause coding",
        ],
        severity: "complete",
        mitigation_in_place: false,
        alternative_training_methods: [],
      },
      erosion_trigger: {
        condition: "qualified_successors_ready < 2",
        triggered: true,
        action_required:
          "Freeze automation expansion and establish funded unaided simulation and apprenticeship cohort.",
      },
    },
  },
  "reproducible-via-alternative-training": {
    dependency_id: "DEP-SYNTH-ALT-TRAINING-2026-12",
    system_ref: "claims-triage-assistant-v2",
    assessed_at: "2026-12-15T00:00:00Z",
    exposure_score: { dependency_depth: 2 },
    expertise_retained: {
      roles: ["Claims Adjudication Lead", "Appeals Nurse Reviewer"],
      last_exercised: "2026-12-01T00:00:00Z",
    },
    last_withdrawal_rehearsal: {
      at: "2026-12-01T00:00:00Z",
      outcome: "succeeded",
      notes: "Manual adjudication queue held SLA during 48-hour drill.",
    },
    expertise_reproduction: {
      capacity_reproduction_path:
        "Routine paper intake retired; successors qualify through quarterly blind-adjudication case labs and supervised appeal rotations.",
      successor_coverage: {
        current_independent_staff: 6,
        qualified_successors_ready: 3,
        in_training_count: 4,
        minimum_preservation_floor: 2,
        review_period_days: 90,
        owner: "Clinical Appeals Operations Manager",
      },
      time_to_reconstitute: {
        estimate_months: 5,
        basis: "Three cohorts completed the blind-adjudication lab in 2026.",
        within_turnover_horizon: true,
      },
      independent_performance_evidence: {
        tested_without_system: true,
        last_assessed: "2026-11-18T00:00:00Z",
        pass_rate: 0.9,
        sample_size: 10,
        notes:
          "Ten trainees scored independently on 30 contested claims without AI assistance.",
      },
      training_opportunity_displacement: {
        displaced_entry_tasks: ["Routine single-line claim data entry"],
        severity: "high",
        mitigation_in_place: true,
        alternative_training_methods: [
          "Quarterly blind-adjudication simulation lab",
          "Supervised independent appeal review rotations",
        ],
      },
      erosion_trigger: {
        condition: "qualified_successors_ready < 2 OR pass_rate < 0.75",
        triggered: false,
        action_required: "Expand simulation cohort intake.",
      },
    },
  },
};
