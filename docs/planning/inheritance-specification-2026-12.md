# Inheritance Specification: Preserving Practical Protections Through Institutional Succession

Status: Prototype schema, reference checker, and synthetic fixtures (Issue #1201). Does not create a new foundational law.

## 1. Inventory and gap analysis

- **#1200 (`obligation-protection-baseline.schema.json` + `src/harness/regression.ts`)**: Detects before/after regressions within a redesign, but does not specify succession triggers, automatic continuity vs. compulsory re-earning, or handover remediation SLAs.
- **#1191 (`dependency-record.schema.json` v1.2.0 `expertise_reproduction`)**: Tracks whether staff can reproduce independent competence, but does not track whether beneficiaries retain practical access across vendor migration, caregiver turnover, eligibility transitions, or withdrawal of specialized support.

## 2. Inheritance evidence record

- Schema: `public/standards/inheritance-evidence-record.schema.json` (example: `public/standards/examples/inheritance-evidence-record.example.json`).
- Checker and fixtures: `src/harness/inheritance.ts` and `src/harness/inheritance.test.ts`.
- Captures `baseline_protection` (reusing `#1200` `baseline_id`), `population`, `successor_scope` (`handover`, `vendor_migration`, `caregiver_staff_turnover`, `eligibility_change`, `specialized_support_withdrawal`), `triggers`, `continuity_and_fallback` (separating `automatic_continuity` from `requires_reapplication`, `requires_new_disclosure`, `requires_appeal`, and `requires_retraining`), `maintenance_owner`, `corrective_authority_reproduction` (reusing `#1191` `dependency_record_id`), `legitimate_exceptions`, and `remediation`.

## 3. Counterexamples and compatibility

- **Nominal entitlement with practical loss**: `nominal-entitlement-practical-loss` preserves the statutory right on paper while requiring reapplication, fresh medical disclosure, and portal retraining -> `nominal_entitlement_practical_loss`.
- **Justified change preserving equivalent protection**: `justified-equivalent-means` replaces a sunsetting grant-funded navigator desk with a permanent municipal unit via automatic language-flag migration -> `equivalent_protection_preserved`.
- **Compatibility and restraint**: Additive prototype schema referencing existing `obligation-protection-baseline` and `dependency-record` IDs. Auditable normative requirements should be proposed only after field validation against live institutional handovers.
