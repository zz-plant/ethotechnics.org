/**
 * Inheritance specification checker: evaluates whether beneficiaries retain
 * practical protections across institutional succession without repeatedly
 * winning them again (Issue #1201). Reuses #1200 baselines and #1191
 * reproducible expertise references.
 */

export type SuccessionTransitionType =
  | "handover"
  | "vendor_migration"
  | "caregiver_staff_turnover"
  | "eligibility_change"
  | "specialized_support_withdrawal";

export interface InheritanceEvidenceRecord {
  schema_version: string;
  record_id: string;
  assessed_at: string;
  synthetic: boolean;
  baseline_protection: {
    baseline_id: string;
    entitlement_id: string;
    protection_summary: string;
    nominal_entitlement_preserved: boolean;
  };
  population: {
    population_id: string;
    description: string;
  };
  successor_scope: {
    transition_type: SuccessionTransitionType;
    from_entity: string;
    to_entity: string;
  };
  triggers: string[];
  continuity_and_fallback: {
    automatic_continuity: boolean;
    practical_access_preserved: boolean;
    requires_reapplication: boolean;
    requires_new_disclosure: boolean;
    requires_appeal: boolean;
    requires_retraining: boolean;
    equivalent_means_documented: boolean;
    fallback_channel: string;
  };
  maintenance_owner: string;
  corrective_authority_reproduction: {
    dependency_record_id: string;
    reproducible_after_transition: boolean;
    notes: string;
  };
  legitimate_exceptions: string[];
  remediation: {
    sla_hours: number;
    owner: string;
    automatic_restoration: boolean;
  };
}

export type InheritanceVerdict =
  | "automatic_continuity_preserved"
  | "equivalent_protection_preserved"
  | "nominal_entitlement_practical_loss"
  | "inheritance_broken";

export interface InheritanceEvaluationReport {
  record_id: string;
  transition_type: SuccessionTransitionType;
  synthetic: boolean;
  verdict: InheritanceVerdict;
  compulsory_re_earning_barriers: string[];
  corrective_authority_intact: boolean;
  findings: string[];
}

export function evaluateInheritance(
  record: InheritanceEvidenceRecord,
): InheritanceEvaluationReport {
  const c = record.continuity_and_fallback;
  const barriers: string[] = [];
  const findings: string[] = [];

  if (c.requires_reapplication) barriers.push("compulsory_reapplication");
  if (c.requires_new_disclosure) barriers.push("compulsory_new_disclosure");
  if (c.requires_appeal) barriers.push("compulsory_appeal");
  if (c.requires_retraining) barriers.push("compulsory_retraining");

  const correctiveIntact =
    record.corrective_authority_reproduction.reproducible_after_transition;
  if (!correctiveIntact) {
    findings.push(
      `Corrective authority is not reproducible after ${record.successor_scope.transition_type} (dependency record ${record.corrective_authority_reproduction.dependency_record_id}).`,
    );
  }

  if (barriers.length > 0) {
    findings.push(
      `Beneficiaries face compulsory re-earning barriers: ${barriers.join(", ")}.`,
    );
  }

  let verdict: InheritanceVerdict;
  if (
    record.baseline_protection.nominal_entitlement_preserved &&
    (!c.practical_access_preserved || barriers.length > 0)
  ) {
    verdict = "nominal_entitlement_practical_loss";
    findings.push(
      "Nominal entitlement persists on paper while practical access vanished or requires re-earning.",
    );
  } else if (!c.practical_access_preserved || !correctiveIntact) {
    verdict = "inheritance_broken";
  } else if (c.automatic_continuity && barriers.length === 0) {
    verdict = "automatic_continuity_preserved";
  } else if (
    c.equivalent_means_documented &&
    c.practical_access_preserved &&
    barriers.length === 0
  ) {
    verdict = "equivalent_protection_preserved";
  } else {
    verdict = "inheritance_broken";
  }

  return {
    record_id: record.record_id,
    transition_type: record.successor_scope.transition_type,
    synthetic: record.synthetic,
    verdict,
    compulsory_re_earning_barriers: barriers,
    corrective_authority_intact: correctiveIntact,
    findings,
  };
}

export const INHERITANCE_FIXTURES: Record<string, InheritanceEvidenceRecord> = {
  "nominal-entitlement-practical-loss": {
    schema_version: "1.0.0",
    record_id: "INH-SYNTH-NOMINAL-LOSS-2026-12",
    assessed_at: "2026-12-17T00:00:00Z",
    synthetic: true,
    baseline_protection: {
      baseline_id: "OPB-MEDICAID-2025-Q4",
      entitlement_id: "ENT-HOME-CARE-HOURS",
      protection_summary:
        "Approved 20 hours/week home health aide without quarterly physician re-attestation.",
      nominal_entitlement_preserved: true,
    },
    population: {
      population_id: "POP-HOMEBOUND-ENROLLEES",
      description: "Enrollees with multi-year home care authorizations.",
    },
    successor_scope: {
      transition_type: "vendor_migration",
      from_entity: "State Managed Care Vendor A",
      to_entity: "State Managed Care Vendor B",
    },
    triggers: ["MCO contract transition"],
    continuity_and_fallback: {
      automatic_continuity: false,
      practical_access_preserved: false,
      requires_reapplication: true,
      requires_new_disclosure: true,
      requires_appeal: true,
      requires_retraining: true,
      equivalent_means_documented: false,
      fallback_channel: "Unstaffed portal help ticket queue",
    },
    maintenance_owner: "Medicaid Transition Office",
    corrective_authority_reproduction: {
      dependency_record_id: "DEP-MCO-TRANSITION-2026-12",
      reproducible_after_transition: false,
      notes:
        "Prior nurse case-managers did not transfer; Vendor B requires fresh appeals.",
    },
    legitimate_exceptions: [],
    remediation: {
      sla_hours: 72,
      owner: "Vendor B Appeals",
      automatic_restoration: false,
    },
  },
  "justified-equivalent-means": {
    schema_version: "1.0.0",
    record_id: "INH-SYNTH-EQUIV-MEANS-2026-12",
    assessed_at: "2026-12-17T00:00:00Z",
    synthetic: true,
    baseline_protection: {
      baseline_id: "OPB-HOUSING-2025-Q4",
      entitlement_id: "ENT-LANGUAGE-INTERPRETATION",
      protection_summary:
        "Guaranteed language-concordant rent-relief notice and appeal support.",
      nominal_entitlement_preserved: true,
    },
    population: {
      population_id: "POP-NON-ENGLISH-TENANTS",
      description: "Tenants with recorded language-access preferences.",
    },
    successor_scope: {
      transition_type: "specialized_support_withdrawal",
      from_entity: "Temporary Grant-Funded Navigator Desk",
      to_entity: "Permanent Municipal Language-Access Unit",
    },
    triggers: ["Grant sunset"],
    continuity_and_fallback: {
      automatic_continuity: false,
      practical_access_preserved: true,
      requires_reapplication: false,
      requires_new_disclosure: false,
      requires_appeal: false,
      requires_retraining: false,
      equivalent_means_documented: true,
      fallback_channel:
        "Automatic language-flag migration to municipal phone and walk-in interpreters",
    },
    maintenance_owner: "Municipal Housing Access Director",
    corrective_authority_reproduction: {
      dependency_record_id: "DEP-HOUSING-LANG-2026-12",
      reproducible_after_transition: true,
      notes:
        "Permanent staff passed blind-case continuity rehearsal prior to grant sunset.",
    },
    legitimate_exceptions: [
      "Sunset of temporary federal navigator grant replaced by permanent municipal unit.",
    ],
    remediation: {
      sla_hours: 24,
      owner: "Municipal Ombudsman",
      automatic_restoration: true,
    },
  },
  "handover-automatic-continuity": {
    schema_version: "1.0.0",
    record_id: "INH-SYNTH-HANDOVER-2026-12",
    assessed_at: "2026-12-17T00:00:00Z",
    synthetic: true,
    baseline_protection: {
      baseline_id: "OPB-CARE-2025-Q4",
      entitlement_id: "ENT-BILLING-HOLD-PROTECTION",
      protection_summary:
        "Collections hold remains active during unresolved clinical billing disputes.",
      nominal_entitlement_preserved: true,
    },
    population: {
      population_id: "POP-DISPUTED-INVOICES",
      description: "Patients with open billing disputes.",
    },
    successor_scope: {
      transition_type: "handover",
      from_entity: "Hospital Revenue Cycle Team A",
      to_entity: "Regional Shared Billing Center",
    },
    triggers: ["Hospital merger handover"],
    continuity_and_fallback: {
      automatic_continuity: true,
      practical_access_preserved: true,
      requires_reapplication: false,
      requires_new_disclosure: false,
      requires_appeal: false,
      requires_retraining: false,
      equivalent_means_documented: true,
      fallback_channel: "Direct patient financial advocate phone line",
    },
    maintenance_owner: "VP Patient Financial Services",
    corrective_authority_reproduction: {
      dependency_record_id: "DEP-REV-CYCLE-2026-12",
      reproducible_after_transition: true,
      notes: "Hold flags and override permissions migrated automatically.",
    },
    legitimate_exceptions: [],
    remediation: {
      sla_hours: 12,
      owner: "Patient Financial Advocate Lead",
      automatic_restoration: true,
    },
  },
  "caregiver-turnover-broken": {
    schema_version: "1.0.0",
    record_id: "INH-SYNTH-TURNOVER-2026-12",
    assessed_at: "2026-12-17T00:00:00Z",
    synthetic: true,
    baseline_protection: {
      baseline_id: "OPB-SCHOOL-IEP-2025",
      entitlement_id: "ENT-SENSORY-ACCOMMODATION",
      protection_summary:
        "Quiet testing room and extended time provided automatically.",
      nominal_entitlement_preserved: true,
    },
    population: {
      population_id: "POP-IEP-STUDENTS",
      description: "Students with documented accommodations.",
    },
    successor_scope: {
      transition_type: "caregiver_staff_turnover",
      from_entity: "Departing Special Education Coordinator",
      to_entity: "Incoming Grade-Level Staff",
    },
    triggers: ["Annual staff rotation"],
    continuity_and_fallback: {
      automatic_continuity: false,
      practical_access_preserved: false,
      requires_reapplication: false,
      requires_new_disclosure: true,
      requires_appeal: false,
      requires_retraining: false,
      equivalent_means_documented: false,
      fallback_channel: "Manual parent email escalation",
    },
    maintenance_owner: "School Principal",
    corrective_authority_reproduction: {
      dependency_record_id: "DEP-IEP-OPS-2026-12",
      reproducible_after_transition: false,
      notes: "Accommodations lived in departing coordinator's local notes.",
    },
    legitimate_exceptions: [],
    remediation: {
      sla_hours: 48,
      owner: "District Compliance Officer",
      automatic_restoration: false,
    },
  },
  "eligibility-transition-preserved": {
    schema_version: "1.0.0",
    record_id: "INH-SYNTH-ELIG-2026-12",
    assessed_at: "2026-12-17T00:00:00Z",
    synthetic: true,
    baseline_protection: {
      baseline_id: "OPB-PEDIATRIC-TRANSITION-2025",
      entitlement_id: "ENT-CONTINUOUS-MEDICATION-SUPPLY",
      protection_summary:
        "90-day bridge supply during pediatric-to-adult coverage transition.",
      nominal_entitlement_preserved: true,
    },
    population: {
      population_id: "POP-AGING-OUT-YOUTH",
      description:
        "Patients transitioning from pediatric to adult benefit tier.",
    },
    successor_scope: {
      transition_type: "eligibility_change",
      from_entity: "Pediatric Coverage Tier",
      to_entity: "Adult Coverage Tier",
    },
    triggers: ["Age-out eligibility boundary"],
    continuity_and_fallback: {
      automatic_continuity: true,
      practical_access_preserved: true,
      requires_reapplication: false,
      requires_new_disclosure: false,
      requires_appeal: false,
      requires_retraining: false,
      equivalent_means_documented: true,
      fallback_channel: "Pharmacy point-of-sale automatic bridge override",
    },
    maintenance_owner: "Pharmacy Benefit Continuity Lead",
    corrective_authority_reproduction: {
      dependency_record_id: "DEP-PBM-BRIDGE-2026-12",
      reproducible_after_transition: true,
      notes: "Bridge override rules audited quarterly.",
    },
    legitimate_exceptions: [],
    remediation: {
      sla_hours: 4,
      owner: "Pharmacy Escalation Desk",
      automatic_restoration: true,
    },
  },
};
