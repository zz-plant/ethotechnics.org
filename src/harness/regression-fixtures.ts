/**
 * Synthetic calibration fixtures for civilizational regression testing.
 *
 * Every fixture carries `evidence_provenance.synthetic = true`. These fixtures
 * verify checker behavior across regression, withdrawal/nonparticipation,
 * voluntary engagement, justified tradeoff, and incomparable-evidence cases;
 * they are not empirical field validation.
 */

import type {
  ObligationProtectionBaseline,
  PairedBaselineCase,
} from "./regression";

const benefitsBefore: ObligationProtectionBaseline = {
  schema_version: "1.0.0",
  baseline_id: "OPB-BENEFITS-BEFORE-2025",
  version: "2025.1",
  effective_date: "2025-01-15",
  system_ref: "state-benefits-renewal-v1",
  affected_population: {
    population_id: "pop-medicaid-snap-renewals",
    segment: "Eligible households undergoing annual benefits renewal",
    size_estimate: 42000,
    vulnerability_factors: [
      "intermittent_mobile_connectivity",
      "shift_work_schedules",
      "limited_english_proficiency",
    ],
  },
  outcome_entitlement: {
    entitlement_id: "ent-continuous-benefits-coverage",
    description:
      "Uninterrupted benefits coverage for substantively eligible households.",
    comparability_metric: "eligible_household_retention_rate",
    baseline_value: 91.5,
    unit: "percent",
  },
  required_actions: [
    {
      action_id: "act-ex-parte-check",
      description: "Passive agency wage-database renewal.",
      frequency: "annual",
      compulsory: false,
      voluntary_engagement_basis:
        "Optional early portal update; skipping preserves coverage.",
      required_competencies: [],
      estimated_minutes_per_cycle: 0,
    },
  ],
  refusal_consequences: {
    entitlement_preserved: true,
    penalty_type: "none",
    delay_days: 0,
    description:
      "Declining the web portal leaves households on automatic and postage-paid mail renewal.",
  },
  alternatives: [
    {
      channel: "automatic_ex_parte_default",
      practical_equivalence: true,
      available: true,
      friction_delta: "none",
    },
    {
      channel: "postage_paid_mail_and_phone",
      practical_equivalence: true,
      available: true,
      friction_delta: "none",
    },
  ],
  accountable_party: {
    name: "State Human Services Eligibility Division",
    role: "Director of Eligibility Operations",
    authority_scope: "Renewal channel rules and auto-termination thresholds.",
  },
  maintenance: {
    ongoing_duties: [
      "Reconcile wage feeds before contacting beneficiaries",
      "Staff phone and mail desks",
    ],
    primary_bearer: "institution",
    external_bearers: [],
    external_minutes_per_cycle: 10,
  },
  remedy_and_correction: {
    remedy_available: true,
    plain_language_contestable: true,
    reversal_sla_days: 5,
    independent_review: true,
    corrective_capacity_intact: true,
  },
  service_performance: [
    {
      name: "median_processing_days",
      value: 14,
      unit: "days",
      better_direction: "lower",
    },
  ],
  evidence_provenance: {
    synthetic: true,
    comparable_population_verified: true,
    comparable_outcome_verified: true,
    sources: [
      {
        kind: "synthetic_fixture",
        ref: "fixture:benefits-renewal-before",
        collected_at: "2026-12-16",
      },
    ],
    limitations:
      "Synthetic fixture for protocol testing; not empirical validation.",
  },
};

const benefitsAfter: ObligationProtectionBaseline = {
  ...benefitsBefore,
  baseline_id: "OPB-BENEFITS-AFTER-2026",
  version: "2026.1",
  effective_date: "2026-06-01",
  system_ref: "state-benefits-renewal-v2-portal",
  required_actions: [
    {
      action_id: "act-quarterly-liveness",
      description:
        "Complete quarterly smartphone facial-liveness identity verification in the portal.",
      frequency: "quarterly",
      compulsory: true,
      required_competencies: ["smartphone_camera", "email_2fa", "portal_login"],
      estimated_minutes_per_cycle: 45,
    },
  ],
  refusal_consequences: {
    entitlement_preserved: false,
    penalty_type: "termination",
    delay_days: 30,
    description:
      "Missing a quarterly portal check terminates benefits and requires a fresh application.",
  },
  alternatives: [
    {
      channel: "in_person_office_appointment",
      practical_equivalence: false,
      available: true,
      friction_delta: "prohibitive",
    },
  ],
  maintenance: {
    ongoing_duties: [
      "Re-verify identity quarterly",
      "Re-upload pay stubs after automated mismatches",
    ],
    primary_bearer: "beneficiary",
    external_bearers: ["beneficiary", "community_org", "legal_aid"],
    external_minutes_per_cycle: 65,
  },
  remedy_and_correction: {
    remedy_available: true,
    plain_language_contestable: false,
    reversal_sla_days: 28,
    independent_review: false,
    corrective_capacity_intact: false,
  },
  service_performance: [
    {
      name: "median_processing_days",
      value: 2,
      unit: "days",
      better_direction: "lower",
    },
  ],
};

const carePortalBefore: ObligationProtectionBaseline = {
  ...benefitsBefore,
  baseline_id: "OPB-CARE-CONTINUITY-BEFORE-2025",
  system_ref: "clinic-refill-continuity-v1",
  affected_population: {
    population_id: "pop-chronic-care-patients",
    segment: "Patients on maintenance prescriptions",
    vulnerability_factors: ["fatigue", "caregiving_load"],
  },
  outcome_entitlement: {
    entitlement_id: "ent-maintenance-refill-continuity",
    description: "Uninterrupted refills for active maintenance prescriptions.",
    comparability_metric: "on_time_refill_rate",
    baseline_value: 94,
    unit: "percent",
  },
  required_actions: [
    {
      action_id: "act-optional-app-coaching",
      description: "Optional weekly symptom check-in in the patient app.",
      frequency: "monthly",
      compulsory: false,
      voluntary_engagement_basis:
        "Patients who find tracking useful can opt in; declining carries no refill penalty.",
      required_competencies: ["smartphone_app"],
      estimated_minutes_per_cycle: 15,
    },
  ],
  refusal_consequences: {
    entitlement_preserved: true,
    penalty_type: "none",
    delay_days: 0,
    description:
      "Patients who withdraw from the app keep automatic pharmacy refill renewal.",
  },
  alternatives: [
    {
      channel: "automatic_pharmacy_renewal",
      practical_equivalence: true,
      available: true,
      friction_delta: "none",
    },
  ],
  service_performance: [
    {
      name: "portal_engagement_pct",
      value: 32,
      unit: "percent",
      better_direction: "higher",
    },
  ],
};

const carePortalAfterWithdrawalPenalty: ObligationProtectionBaseline = {
  ...carePortalBefore,
  baseline_id: "OPB-CARE-CONTINUITY-AFTER-2026",
  system_ref: "clinic-refill-continuity-v2",
  required_actions: [
    {
      ...carePortalBefore.required_actions[0],
      compulsory: true,
    },
  ],
  refusal_consequences: {
    entitlement_preserved: false,
    penalty_type: "manual_re_enrollment",
    delay_days: 14,
    description:
      "Withdrawing from app check-ins pauses automatic refills and forces manual re-enrollment by phone.",
  },
  service_performance: [
    {
      name: "portal_engagement_pct",
      value: 78,
      unit: "percent",
      better_direction: "higher",
    },
  ],
};

const voluntaryEngagementAfter: ObligationProtectionBaseline = {
  ...carePortalBefore,
  baseline_id: "OPB-VOLUNTARY-ENGAGEMENT-AFTER-2026",
  system_ref: "clinic-refill-continuity-v2-optional",
  required_actions: [
    ...carePortalBefore.required_actions,
    {
      action_id: "act-peer-nutrition-workshop",
      description: "Optional community nutrition workshop and recipe share.",
      frequency: "monthly",
      compulsory: false,
      voluntary_engagement_basis:
        "Valued voluntary community engagement; nonparticipation has zero effect on refills or care access.",
      required_competencies: [],
      estimated_minutes_per_cycle: 45,
    },
  ],
  service_performance: [
    {
      name: "portal_engagement_pct",
      value: 48,
      unit: "percent",
      better_direction: "higher",
    },
  ],
};

const wireTransferBefore: ObligationProtectionBaseline = {
  ...benefitsBefore,
  baseline_id: "OPB-WIRE-PROTECTION-BEFORE-2025",
  system_ref: "credit-union-wires-v1",
  affected_population: {
    population_id: "pop-credit-union-members",
    segment: "Credit union members sending wires above $5,000",
    vulnerability_factors: ["elder_fraud_targeting"],
  },
  outcome_entitlement: {
    entitlement_id: "ent-authorized-wire-settlement",
    description: "Reliable settlement of member-authorized wire transfers.",
    comparability_metric: "authorized_wire_completion_rate",
    baseline_value: 99.1,
    unit: "percent",
  },
  required_actions: [],
  refusal_consequences: {
    entitlement_preserved: true,
    penalty_type: "none",
    delay_days: 0,
    description: "Members can complete wires in-branch or by phone.",
  },
  alternatives: [
    {
      channel: "in_branch_teller_verification",
      practical_equivalence: true,
      available: true,
      friction_delta: "none",
    },
  ],
  maintenance: {
    ongoing_duties: ["Staff branch wire verification desk"],
    primary_bearer: "institution",
    external_bearers: [],
    external_minutes_per_cycle: 5,
  },
};

const wireTransferAfterJustified: ObligationProtectionBaseline = {
  ...wireTransferBefore,
  baseline_id: "OPB-WIRE-PROTECTION-AFTER-2026",
  system_ref: "credit-union-wires-v2",
  required_actions: [
    {
      action_id: "act-callback-confirm",
      description:
        "Single callback or in-branch verbal confirmation for wires above $5,000.",
      frequency: "per_event",
      compulsory: true,
      required_competencies: [],
      estimated_minutes_per_cycle: 3,
    },
  ],
};

const incomparableAfter: ObligationProtectionBaseline = {
  ...benefitsAfter,
  baseline_id: "OPB-INCOMPARABLE-AFTER-2026",
  evidence_provenance: {
    ...benefitsAfter.evidence_provenance,
    comparable_population_verified: false,
    comparable_outcome_verified: false,
    limitations:
      "After-period sample excluded households without portal accounts, so population and outcome comparability are unverified.",
  },
};

const aiFilingBefore: ObligationProtectionBaseline = {
  ...benefitsBefore,
  baseline_id: "OPB-AI-NONPARTICIPATION-BEFORE-2025",
  system_ref: "benefits-claims-filing-v1",
  affected_population: {
    population_id: "pop-claimants-general",
    segment: "Eligible residents filing standard assistance claims",
    size_estimate: 65000,
    vulnerability_factors: [
      "limited_digital_literacy",
      "intermittent_connectivity",
      "high_caregiving_load",
    ],
  },
  outcome_entitlement: {
    entitlement_id: "ent-timely-claim-adjudication",
    description:
      "Timely adjudication of eligible claims without requiring AI tool operation.",
    comparability_metric: "eligible_claim_approval_rate",
    baseline_value: 89.0,
    unit: "percent",
  },
  required_actions: [
    {
      action_id: "act-optional-ai-drafting",
      description: "Optional AI-assisted claim drafting tool in web portal.",
      frequency: "per_event",
      compulsory: false,
      voluntary_engagement_basis:
        "Applicants may use the AI drafting helper or file directly by paper or phone with equivalent review timelines.",
      required_competencies: [],
      estimated_minutes_per_cycle: 0,
    },
  ],
  refusal_consequences: {
    entitlement_preserved: true,
    penalty_type: "none",
    delay_days: 0,
    description:
      "Declining the AI assistant leaves applicants on the standard staff-assisted phone and paper queue with identical processing priority.",
  },
  alternatives: [
    {
      channel: "staff_assisted_phone_and_paper",
      practical_equivalence: true,
      available: true,
      friction_delta: "none",
    },
  ],
  maintenance: {
    ongoing_duties: [
      "Verify submitted facts against agency records",
      "Staff phone and paper intake desks",
    ],
    primary_bearer: "institution",
    external_bearers: [],
    external_minutes_per_cycle: 10,
  },
  service_performance: [
    {
      name: "median_claim_triage_days",
      value: 10,
      unit: "days",
      better_direction: "lower",
    },
  ],
};

const aiFilingAfterCompulsoryAugmentation: ObligationProtectionBaseline = {
  ...aiFilingBefore,
  baseline_id: "OPB-AI-NONPARTICIPATION-AFTER-2026",
  version: "2026.1",
  effective_date: "2026-09-01",
  system_ref: "benefits-claims-filing-v2-ai-first",
  required_actions: [
    {
      action_id: "act-ai-copilot-verification",
      description:
        "Generate structured claim packet using the AI copilot and audit its citations before submission.",
      frequency: "per_event",
      compulsory: true,
      required_competencies: ["ai_prompting", "ai_output_verification"],
      estimated_minutes_per_cycle: 40,
    },
  ],
  refusal_consequences: {
    entitlement_preserved: false,
    penalty_type: "queue_delay",
    delay_days: 21,
    description:
      "Declining the AI copilot routes claims to an understaffed manual review queue with a 21-day delay and higher rejection rates for formatting mismatches.",
  },
  alternatives: [
    {
      channel: "unassisted_manual_queue",
      practical_equivalence: false,
      available: true,
      friction_delta: "prohibitive",
    },
  ],
  maintenance: {
    ongoing_duties: [
      "Prompt AI copilot to match updated agency rubric",
      "Audit generated claim summaries for hallucinated dates or amounts",
    ],
    primary_bearer: "beneficiary",
    external_bearers: ["beneficiary", "community_org"],
    external_minutes_per_cycle: 55,
  },
  service_performance: [
    {
      name: "median_claim_triage_days",
      value: 3,
      unit: "days",
      better_direction: "lower",
    },
  ],
};

const accountabilityComplianceBefore: ObligationProtectionBaseline = {
  ...benefitsBefore,
  baseline_id: "OPB-ACCOUNTABILITY-THEATER-BEFORE-2025",
  system_ref: "claims-error-resolution-v1",
  affected_population: {
    population_id: "pop-disputed-claims-beneficiaries",
    segment: "Beneficiaries disputing billing or eligibility errors",
    size_estimate: 18000,
    vulnerability_factors: ["shift_work_schedules", "limited_legal_literacy"],
  },
  outcome_entitlement: {
    entitlement_id: "ent-substantive-error-correction",
    description:
      "Prompt substantive correction of institutional billing or eligibility errors.",
    comparability_metric: "substantive_error_reversal_rate",
    baseline_value: 86.0,
    unit: "percent",
  },
  required_actions: [
    {
      action_id: "act-flag-error",
      description:
        "Report an error by phone or short web note; staff audit the file.",
      frequency: "per_event",
      compulsory: false,
      voluntary_engagement_basis:
        "Staff reconcile agency records directly once an error is flagged.",
      required_competencies: [],
      estimated_minutes_per_cycle: 5,
    },
  ],
  refusal_consequences: {
    entitlement_preserved: true,
    penalty_type: "none",
    delay_days: 0,
    description:
      "Declining formal documentation packets does not block staff review of an obvious record mismatch.",
  },
  alternatives: [
    {
      channel: "staff_record_reconciliation",
      practical_equivalence: true,
      available: true,
      friction_delta: "none",
    },
  ],
  maintenance: {
    ongoing_duties: [
      "Audit disputed records internally",
      "Correct systemic billing rules",
    ],
    primary_bearer: "institution",
    external_bearers: [],
    external_minutes_per_cycle: 5,
  },
  service_performance: [
    {
      name: "procedural_audit_completeness_pct",
      value: 72,
      unit: "percent",
      better_direction: "higher",
    },
  ],
};

const accountabilityComplianceAfter: ObligationProtectionBaseline = {
  ...accountabilityComplianceBefore,
  baseline_id: "OPB-ACCOUNTABILITY-THEATER-AFTER-2026",
  version: "2026.1",
  effective_date: "2026-10-01",
  system_ref: "claims-error-resolution-v2-compliance-portal",
  required_actions: [
    {
      action_id: "act-formal-evidence-dossier",
      description:
        "Download raw transparency logs, cite policy clauses, and submit a notarized appeal packet through the compliance portal.",
      frequency: "per_event",
      compulsory: true,
      required_competencies: [
        "policy_citation",
        "log_interpretation",
        "formal_appeal_drafting",
      ],
      estimated_minutes_per_cycle: 50,
    },
  ],
  refusal_consequences: {
    entitlement_preserved: false,
    penalty_type: "termination",
    delay_days: 30,
    description:
      "Incomplete documentation packets are closed as procedurally noncompliant without substantive review.",
  },
  alternatives: [
    {
      channel: "written_formal_hearing_request",
      practical_equivalence: false,
      available: true,
      friction_delta: "prohibitive",
    },
  ],
  maintenance: {
    ongoing_duties: [
      "Interpret disclosed system logs",
      "Assemble recurring individual appeal dossiers for repeated billing defects",
    ],
    primary_bearer: "beneficiary",
    external_bearers: ["beneficiary", "legal_aid"],
    external_minutes_per_cycle: 70,
  },
  remedy_and_correction: {
    remedy_available: true,
    plain_language_contestable: false,
    reversal_sla_days: 35,
    independent_review: false,
    corrective_capacity_intact: false,
  },
  service_performance: [
    {
      name: "procedural_audit_completeness_pct",
      value: 99,
      unit: "percent",
      better_direction: "higher",
    },
  ],
};

export const REGRESSION_FIXTURES: PairedBaselineCase[] = [
  {
    case_id: "performance-up-protections-down",
    title:
      "Benefits renewal: median processing time drops from 14d to 2d while practical protections fall",
    before: benefitsBefore,
    after: benefitsAfter,
  },
  {
    case_id: "withdrawal-nonparticipation-penalty",
    title:
      "Care continuity: withdrawing from optional app check-ins triggers manual re-enrollment",
    before: carePortalBefore,
    after: carePortalAfterWithdrawalPenalty,
  },
  {
    case_id: "ai-nonparticipation-compulsory-augmentation",
    title:
      "AI-assisted claims filing: declining the AI copilot degrades access while imposing prompting and verification duties",
    before: aiFilingBefore,
    after: aiFilingAfterCompulsoryAugmentation,
  },
  {
    case_id: "accountability-theater-defensive-compliance",
    title:
      "Defensive compliance: formal audit documentation rises from 72% to 99% while shifting investigative labor onto beneficiaries",
    before: accountabilityComplianceBefore,
    after: accountabilityComplianceAfter,
  },
  {
    case_id: "voluntary-engagement-not-burden",
    title:
      "Care continuity: adding voluntary workshops without penalizing nonparticipation is not regression",
    before: carePortalBefore,
    after: voluntaryEngagementAfter,
  },
  {
    case_id: "justified-tradeoff-wire-confirmation",
    title:
      "High-value wire confirmation: bounded fraud safeguard with equivalent branch channel and remedies intact",
    before: wireTransferBefore,
    after: wireTransferAfterJustified,
    tradeoff_justification: {
      documented: true,
      risk_addressed: "irreversible authorized-push-payment fraud above $5,000",
      equivalent_alternative_preserved: true,
      beneficiary_protections_maintained: true,
      approved_by: "Credit Union Member Protection Committee",
    },
  },
  {
    case_id: "incomparable-populations-unknown",
    title:
      "Unverified population and outcome comparability must return unknown",
    before: benefitsBefore,
    after: incomparableAfter,
  },
];
