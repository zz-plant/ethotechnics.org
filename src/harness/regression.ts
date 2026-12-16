/**
 * Paired before/after civilizational regression checker.
 *
 * Compares two versioned obligation-and-protection baselines for the same
 * affected population and substantive entitlement. Identifies newly compulsory
 * tasks, diminished practical access, displaced labor, loss of remedy, and
 * reduced corrective capacity, while distinguishing genuine regression,
 * justified tradeoff, no regression, and unknown (missing comparability or
 * provenance evidence).
 */

export type ActionFrequency =
  "one_time" | "annual" | "quarterly" | "monthly" | "per_event" | "continuous";

export type RefusalPenaltyType =
  | "none"
  | "queue_delay"
  | "reduced_benefit"
  | "manual_re_enrollment"
  | "termination"
  | "unknown";

export type FrictionDelta = "none" | "moderate" | "high" | "prohibitive";

export type MaintenanceBearer =
  | "institution"
  | "frontline_staff"
  | "beneficiary"
  | "household_or_caregiver"
  | "community_org"
  | "shared";

export type ExternalBearer =
  | "beneficiary"
  | "household_or_caregiver"
  | "frontline_staff"
  | "community_org"
  | "legal_aid";

export type ObligationAction = {
  action_id: string;
  description: string;
  frequency: ActionFrequency;
  compulsory: boolean;
  voluntary_engagement_basis?: string;
  required_competencies: string[];
  estimated_minutes_per_cycle: number;
};

export type PracticalAlternative = {
  channel: string;
  practical_equivalence: boolean;
  available: boolean;
  friction_delta: FrictionDelta;
};

export type ServicePerformanceMetric = {
  name: string;
  value: number;
  unit: string;
  better_direction: "higher" | "lower";
};

export type EvidenceSource = {
  kind:
    | "administrative_record"
    | "field_audit"
    | "beneficiary_log"
    | "policy_document"
    | "historical_evidence_model"
    | "counterfactual_simulation"
    | "synthetic_fixture";
  ref: string;
  collected_at: string;
};

export type ObligationProtectionBaseline = {
  schema_version: string;
  baseline_id: string;
  version: string;
  effective_date: string;
  system_ref: string;
  affected_population: {
    population_id: string;
    segment: string;
    size_estimate?: number;
    vulnerability_factors: string[];
  };
  outcome_entitlement: {
    entitlement_id: string;
    description: string;
    comparability_metric: string;
    baseline_value?: number;
    unit?: string;
  };
  required_actions: ObligationAction[];
  refusal_consequences: {
    entitlement_preserved: boolean;
    penalty_type: RefusalPenaltyType;
    delay_days: number;
    description: string;
  };
  alternatives: PracticalAlternative[];
  accountable_party: {
    name: string;
    role: string;
    authority_scope: string;
    contact?: string;
  };
  maintenance: {
    ongoing_duties: string[];
    primary_bearer: MaintenanceBearer;
    external_bearers: ExternalBearer[];
    external_minutes_per_cycle: number;
  };
  remedy_and_correction: {
    remedy_available: boolean;
    plain_language_contestable: boolean;
    reversal_sla_days: number;
    independent_review: boolean;
    corrective_capacity_intact: boolean;
    corrective_capacity_ref?: string;
  };
  service_performance: ServicePerformanceMetric[];
  evidence_provenance: {
    synthetic: boolean;
    comparable_population_verified: boolean;
    comparable_outcome_verified: boolean;
    sources: EvidenceSource[];
    limitations: string;
  };
};

export type TradeoffJustification = {
  documented: boolean;
  risk_addressed: string;
  equivalent_alternative_preserved: boolean;
  beneficiary_protections_maintained: boolean;
  approved_by: string;
};

export type PairedBaselineCase = {
  case_id: string;
  title: string;
  before: ObligationProtectionBaseline;
  after: ObligationProtectionBaseline;
  tradeoff_justification?: TradeoffJustification;
};

export type RegressionFindingCategory =
  | "newly_compulsory_tasks"
  | "diminished_practical_access"
  | "displaced_labor"
  | "loss_of_remedy"
  | "reduced_corrective_capacity";

export type RegressionFinding = {
  category: RegressionFindingCategory;
  severity: "high" | "medium" | "low";
  detail: string;
  before_value: string;
  after_value: string;
};

export type RegressionVerdict =
  "genuine_regression" | "justified_tradeoff" | "no_regression" | "unknown";

export type CivilizationalRegressionReport = {
  schema_version: "1.0.0";
  report_id: string;
  evaluated_at: string;
  before_baseline_id: string;
  after_baseline_id: string;
  synthetic: boolean;
  verdict: RegressionVerdict;
  comparability: {
    population_comparable: boolean;
    outcome_comparable: boolean;
    notes: string[];
  };
  performance_protection_divergence: boolean;
  findings: RegressionFinding[];
  summary: string;
  limitations: string[];
};

const PENALTY_RANK: Record<RefusalPenaltyType, number> = {
  none: 0,
  queue_delay: 1,
  manual_re_enrollment: 2,
  reduced_benefit: 3,
  termination: 4,
  unknown: -1,
};

const hasHeadlinePerformanceImproved = (
  before: ServicePerformanceMetric[],
  after: ServicePerformanceMetric[],
): boolean => {
  const beforeMap = new Map(before.map((metric) => [metric.name, metric]));
  for (const metric of after) {
    const prior = beforeMap.get(metric.name);
    if (!prior || prior.better_direction !== metric.better_direction) continue;
    if (metric.better_direction === "lower" && metric.value < prior.value) {
      return true;
    }
    if (metric.better_direction === "higher" && metric.value > prior.value) {
      return true;
    }
  }
  return false;
};

const countEquivalentAlternatives = (
  alternatives: PracticalAlternative[],
): number =>
  alternatives.filter(
    (alt) =>
      alt.available &&
      alt.practical_equivalence &&
      alt.friction_delta !== "prohibitive",
  ).length;

export const evaluateCivilizationalRegression = (
  pair: PairedBaselineCase,
  evaluatedAt = new Date().toISOString(),
): CivilizationalRegressionReport => {
  const { before, after } = pair;
  const synthetic =
    before.evidence_provenance.synthetic || after.evidence_provenance.synthetic;
  const limitations = Array.from(
    new Set([
      before.evidence_provenance.limitations,
      after.evidence_provenance.limitations,
      ...(synthetic
        ? [
            "At least one input baseline is synthetic; this report demonstrates protocol behavior and is not empirical validation.",
          ]
        : []),
    ]),
  );

  const comparabilityNotes: string[] = [];
  const samePopulation =
    before.affected_population.population_id ===
    after.affected_population.population_id;
  const populationVerified =
    before.evidence_provenance.comparable_population_verified &&
    after.evidence_provenance.comparable_population_verified;
  const populationComparable = samePopulation && populationVerified;

  if (!samePopulation) {
    comparabilityNotes.push(
      `Affected populations differ (${before.affected_population.population_id} vs ${after.affected_population.population_id}).`,
    );
  }
  if (!populationVerified) {
    comparabilityNotes.push(
      "Comparable affected population is not verified in evidence provenance.",
    );
  }

  const sameEntitlement =
    before.outcome_entitlement.entitlement_id ===
    after.outcome_entitlement.entitlement_id;
  const outcomeVerified =
    before.evidence_provenance.comparable_outcome_verified &&
    after.evidence_provenance.comparable_outcome_verified;
  const outcomeComparable = sameEntitlement && outcomeVerified;

  if (!sameEntitlement) {
    comparabilityNotes.push(
      `Substantive entitlements differ (${before.outcome_entitlement.entitlement_id} vs ${after.outcome_entitlement.entitlement_id}).`,
    );
  }
  if (!outcomeVerified) {
    comparabilityNotes.push(
      "Comparable substantive outcome is not verified in evidence provenance.",
    );
  }

  const refusalUnknown =
    before.refusal_consequences.penalty_type === "unknown" ||
    after.refusal_consequences.penalty_type === "unknown";
  if (refusalUnknown) {
    comparabilityNotes.push(
      "Refusal or nonparticipation consequences are unknown in at least one baseline.",
    );
  }

  if (!populationComparable || !outcomeComparable || refusalUnknown) {
    return {
      schema_version: "1.0.0",
      report_id: `CRR-${pair.case_id}`,
      evaluated_at: evaluatedAt,
      before_baseline_id: before.baseline_id,
      after_baseline_id: after.baseline_id,
      synthetic,
      verdict: "unknown",
      comparability: {
        population_comparable: populationComparable,
        outcome_comparable: outcomeComparable,
        notes: comparabilityNotes,
      },
      performance_protection_divergence: false,
      findings: [],
      summary:
        "Unknown: before and after baselines lack verified population comparability, outcome comparability, or known refusal consequences.",
      limitations,
    };
  }

  comparabilityNotes.push(
    `Verified comparable population (${before.affected_population.population_id}) and entitlement (${before.outcome_entitlement.entitlement_id}).`,
  );

  const findings: RegressionFinding[] = [];

  // 1. Newly compulsory tasks (voluntary engagement with preserved entitlement is not counted as burden).
  const beforeActions = new Map(
    before.required_actions.map((action) => [action.action_id, action]),
  );
  for (const afterAction of after.required_actions) {
    if (!afterAction.compulsory) continue;
    const prior = beforeActions.get(afterAction.action_id);
    if (!prior) {
      findings.push({
        category: "newly_compulsory_tasks",
        severity:
          afterAction.required_competencies.length > 0 ||
          afterAction.estimated_minutes_per_cycle >= 20
            ? "high"
            : "medium",
        detail: `New compulsory task introduced: ${afterAction.description}`,
        before_value: "not required",
        after_value: `compulsory (${afterAction.frequency}, ${afterAction.estimated_minutes_per_cycle} min/cycle, competencies: ${afterAction.required_competencies.join(", ") || "none"})`,
      });
    } else if (!prior.compulsory) {
      findings.push({
        category: "newly_compulsory_tasks",
        severity: "high",
        detail: `Previously optional task became compulsory: ${afterAction.description}`,
        before_value: "optional",
        after_value: `compulsory (${afterAction.frequency}, ${afterAction.estimated_minutes_per_cycle} min/cycle)`,
      });
    } else {
      const addedCompetencies = afterAction.required_competencies.filter(
        (comp) => !prior.required_competencies.includes(comp),
      );
      if (addedCompetencies.length > 0) {
        findings.push({
          category: "newly_compulsory_tasks",
          severity: "medium",
          detail: `Compulsory task "${afterAction.action_id}" added required competencies: ${addedCompetencies.join(", ")}.`,
          before_value: prior.required_competencies.join(", ") || "none",
          after_value: afterAction.required_competencies.join(", "),
        });
      }
    }
  }

  // 2. Diminished practical access (refusal/nonparticipation penalties and lost equivalent alternatives).
  if (
    before.refusal_consequences.entitlement_preserved &&
    !after.refusal_consequences.entitlement_preserved
  ) {
    findings.push({
      category: "diminished_practical_access",
      severity: "high",
      detail: `Refusal or nonparticipation no longer preserves the entitlement: ${after.refusal_consequences.description}`,
      before_value: `entitlement_preserved=true, penalty=${before.refusal_consequences.penalty_type}`,
      after_value: `entitlement_preserved=false, penalty=${after.refusal_consequences.penalty_type}`,
    });
  } else if (
    PENALTY_RANK[after.refusal_consequences.penalty_type] >
      PENALTY_RANK[before.refusal_consequences.penalty_type] ||
    after.refusal_consequences.delay_days >
      before.refusal_consequences.delay_days
  ) {
    findings.push({
      category: "diminished_practical_access",
      severity:
        after.refusal_consequences.penalty_type === "termination" ||
        after.refusal_consequences.penalty_type === "reduced_benefit"
          ? "high"
          : "medium",
      detail: `Nonparticipation or withdrawal penalty increased: ${after.refusal_consequences.description}`,
      before_value: `${before.refusal_consequences.penalty_type} (${before.refusal_consequences.delay_days}d delay)`,
      after_value: `${after.refusal_consequences.penalty_type} (${after.refusal_consequences.delay_days}d delay)`,
    });
  }

  const beforeEquiv = countEquivalentAlternatives(before.alternatives);
  const afterEquiv = countEquivalentAlternatives(after.alternatives);
  if (afterEquiv < beforeEquiv) {
    findings.push({
      category: "diminished_practical_access",
      severity: afterEquiv === 0 ? "high" : "medium",
      detail:
        afterEquiv === 0
          ? "All practically equivalent fallback channels were removed or degraded."
          : "Number of practically equivalent fallback channels decreased.",
      before_value: `${beforeEquiv} practically equivalent alternative(s)`,
      after_value: `${afterEquiv} practically equivalent alternative(s)`,
    });
  }

  // 3. Displaced labor (maintenance shifted onto external/unresourced parties or external minutes increased).
  const addedExternalBearers = after.maintenance.external_bearers.filter(
    (bearer) => !before.maintenance.external_bearers.includes(bearer),
  );
  const minutesDelta =
    after.maintenance.external_minutes_per_cycle -
    before.maintenance.external_minutes_per_cycle;
  if (addedExternalBearers.length > 0 || minutesDelta > 0) {
    findings.push({
      category: "displaced_labor",
      severity:
        addedExternalBearers.length > 0 || minutesDelta >= 20
          ? "high"
          : "medium",
      detail: `Maintenance labor shifted outward (${addedExternalBearers.length > 0 ? `new bearers: ${addedExternalBearers.join(", ")}` : "existing external bearers"}; +${Math.max(0, minutesDelta)} min/cycle).`,
      before_value: `${before.maintenance.external_minutes_per_cycle} min/cycle (${before.maintenance.external_bearers.join(", ") || "none"})`,
      after_value: `${after.maintenance.external_minutes_per_cycle} min/cycle (${after.maintenance.external_bearers.join(", ") || "none"})`,
    });
  }

  // 4. Loss of remedy.
  if (
    before.remedy_and_correction.remedy_available &&
    !after.remedy_and_correction.remedy_available
  ) {
    findings.push({
      category: "loss_of_remedy",
      severity: "high",
      detail: "Working remedy channel was removed.",
      before_value: "remedy_available=true",
      after_value: "remedy_available=false",
    });
  }
  if (
    before.remedy_and_correction.plain_language_contestable &&
    !after.remedy_and_correction.plain_language_contestable
  ) {
    findings.push({
      category: "loss_of_remedy",
      severity: "high",
      detail: "Plain-language contestability was lost.",
      before_value: "plain_language_contestable=true",
      after_value: "plain_language_contestable=false",
    });
  }
  if (
    after.remedy_and_correction.reversal_sla_days >
    before.remedy_and_correction.reversal_sla_days
  ) {
    findings.push({
      category: "loss_of_remedy",
      severity: "medium",
      detail: "Error reversal time degraded.",
      before_value: `${before.remedy_and_correction.reversal_sla_days} days`,
      after_value: `${after.remedy_and_correction.reversal_sla_days} days`,
    });
  }

  // 5. Reduced corrective capacity.
  if (
    before.remedy_and_correction.independent_review &&
    !after.remedy_and_correction.independent_review
  ) {
    findings.push({
      category: "reduced_corrective_capacity",
      severity: "high",
      detail: "Independent review of errors was removed.",
      before_value: "independent_review=true",
      after_value: "independent_review=false",
    });
  }
  if (
    before.remedy_and_correction.corrective_capacity_intact &&
    !after.remedy_and_correction.corrective_capacity_intact
  ) {
    findings.push({
      category: "reduced_corrective_capacity",
      severity: "high",
      detail:
        "Institutional corrective capacity degraded; fallback operation is no longer intact.",
      before_value: "corrective_capacity_intact=true",
      after_value: "corrective_capacity_intact=false",
    });
  }

  const performanceImproved = hasHeadlinePerformanceImproved(
    before.service_performance,
    after.service_performance,
  );
  const hasHighSeverityLossOfProtection = findings.some(
    (finding) =>
      finding.category === "diminished_practical_access" ||
      finding.category === "loss_of_remedy" ||
      finding.category === "reduced_corrective_capacity",
  );

  let verdict: RegressionVerdict;
  if (findings.length === 0) {
    verdict = "no_regression";
  } else if (
    pair.tradeoff_justification &&
    pair.tradeoff_justification.documented &&
    pair.tradeoff_justification.equivalent_alternative_preserved &&
    pair.tradeoff_justification.beneficiary_protections_maintained &&
    !hasHighSeverityLossOfProtection
  ) {
    verdict = "justified_tradeoff";
  } else {
    verdict = "genuine_regression";
  }

  const divergence = performanceImproved && verdict === "genuine_regression";

  const summary =
    verdict === "no_regression"
      ? "No regression: practical protections, nonparticipation defaults, and corrective capacity remained intact."
      : verdict === "justified_tradeoff"
        ? `Justified tradeoff (${pair.tradeoff_justification?.risk_addressed}): ${findings.length} bounded obligation change(s) with equivalent alternative and remedies preserved.`
        : `Genuine regression${divergence ? " with performance-protection divergence" : ""}: detected ${findings.length} finding(s) across ${Array.from(new Set(findings.map((f) => f.category))).join(", ")}.`;

  return {
    schema_version: "1.0.0",
    report_id: `CRR-${pair.case_id}`,
    evaluated_at: evaluatedAt,
    before_baseline_id: before.baseline_id,
    after_baseline_id: after.baseline_id,
    synthetic,
    verdict,
    comparability: {
      population_comparable: populationComparable,
      outcome_comparable: outcomeComparable,
      notes: comparabilityNotes,
    },
    performance_protection_divergence: divergence,
    findings,
    summary,
    limitations,
  };
};

export const formatRegressionReportMarkdown = (
  report: CivilizationalRegressionReport,
): string => {
  const lines: string[] = [
    `# Civilizational Regression Report: ${report.report_id}`,
    "",
    `- **Verdict**: \`${report.verdict}\``,
    `- **Before**: \`${report.before_baseline_id}\``,
    `- **After**: \`${report.after_baseline_id}\``,
    `- **Synthetic fixture**: \`${report.synthetic}\``,
    `- **Performance-protection divergence**: \`${report.performance_protection_divergence}\``,
    "",
    `## Summary`,
    "",
    report.summary,
    "",
    `## Comparability`,
    "",
    `- Population comparable: \`${report.comparability.population_comparable}\``,
    `- Outcome comparable: \`${report.comparability.outcome_comparable}\``,
    ...report.comparability.notes.map((note) => `- ${note}`),
    "",
    `## Findings (${report.findings.length})`,
    "",
  ];

  if (report.findings.length === 0) {
    lines.push("No regression findings.");
  } else {
    for (const finding of report.findings) {
      lines.push(
        `- **${finding.category}** (${finding.severity}): ${finding.detail} (before: ${finding.before_value}; after: ${finding.after_value})`,
      );
    }
  }

  lines.push("", "## Limitations", "");
  for (const limitation of report.limitations) {
    lines.push(`- ${limitation}`);
  }

  return `${lines.join("\n")}\n`;
};
