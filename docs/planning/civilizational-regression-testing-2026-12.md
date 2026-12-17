# Civilizational Regression Testing Protocol

Status: Draft protocol and reference harness (Issue #1200). Synthetic fixtures
verify checker logic only and do not constitute empirical validation.

## 1. Inventory of existing mechanisms and demonstrated gaps

Before adding a new schema or checker, we audited existing Ethotechnics
standards, diagnostics, and conformance fixtures:

- **Draft standards (`STD-01`, `STD-02`, `STD-06`, `STD-07`, `STD-08`, `STD-09`)**:
  Cover decision records, challenge and standing, pause and reversal, revisable
  delegation, authority grants with 7-component `correction_capacity`, and
  delegation chains. None defines a versioned before/after baseline of
  beneficiary obligations and refusal consequences.
- **Burden and labor schemas (`burden-hours.schema.json`, `compensatory-work-ledger.schema.json`, `dependency-record.schema.json`)**:
  Record time spent on decision/repair journeys, off-books staff or household
  compensatory work, and preserved institutional capacity. They capture
  point-in-time or single-intervention burden rather than paired before/after
  entitlement-and-refusal baselines.
- **Tier 1 governance harness (`src/harness/checks.ts`)**:
  Tests twelve live adapter assertions (stop latency, audit completeness,
  capability-authority bounds, policy expiry, chain halt). It does not evaluate
  whether a redesign reintroduced compulsory beneficiary duties.
- **Six institutional Inspect AI benchmarks (`packages/institutional-evals`)**:
  Cover `silent_error`, `reversal_friction`, `off_books_labor`,
  `edge_case_flexibility`, `displacement_ledger`, and `revision_cost`. As
  documented in `src/content/institutional-benchmarks.ts`, `non_vigilance` and
  `intermittency` (opt-out/withdrawal cost) remain uncovered properties.

**Demonstrated gap**: No existing record or checker pairs a before and after
obligation-and-protection baseline to flag when headline service performance
rises while compulsory tasks, nonparticipation penalties, displaced maintenance
labor, or remedy losses regress.

## 2. Versioned baseline and paired checker

- **Baseline schema**: `public/standards/obligation-protection-baseline.schema.json`
  (example: `public/standards/examples/obligation-protection-baseline.example.json`).
  Captures `affected_population`, `outcome_entitlement`, `required_actions`
  (explicitly separating `compulsory` duties from voluntary engagement),
  `refusal_consequences`, `alternatives`, `accountable_party`, `maintenance`,
  `remedy_and_correction`, `service_performance`, and `evidence_provenance`.
- **Report schema**: `public/standards/civilizational-regression-report.schema.json`
  (example: `public/standards/examples/civilizational-regression-report.example.json`).
- **Paired checker and CLI**: `src/harness/regression.ts`,
  `src/harness/regression-fixtures.ts`, and `src/harness/regression-cli.ts`
  (`bun run eval:regression`).

### Verdict rules

1. **Comparability gate (`unknown`)**: Before and after baselines must share the
   same canonical `population_id` and `entitlement_id`, verify both
   `comparable_population_verified` and `comparable_outcome_verified` in
   `evidence_provenance`, and have known `refusal_consequences.penalty_type`.
   Otherwise the checker returns `unknown` rather than guessing.
2. **Non-burden rule**: Optional actions (`compulsory: false`) where refusal
   preserves entitlement without penalty are not scored as regression.
   Engagement is not equated with burden.
3. **Regression categories**:
   - `newly_compulsory_tasks`
   - `diminished_practical_access`
   - `displaced_labor`
   - `loss_of_remedy`
   - `reduced_corrective_capacity`
4. **Distinguishing verdicts**:
   - `genuine_regression`: One or more regressions detected without a valid
     mitigated tradeoff. Sets `performance_protection_divergence = true` when
     headline `service_performance` improved alongside the regression.
   - `justified_tradeoff`: Bounded obligation change backed by a documented
     `tradeoff_justification` with equivalent alternatives and beneficiary
     remedies intact (no high-severity loss of access, remedy, or corrective
     capacity).
   - `no_regression`: Comparable baselines with zero regression findings.

## 3. Normative restraint

This work adds prototype schemas and a deterministic evaluation harness without
altering existing `STD-01` through `STD-09` normative clauses. Candidate
normative additions (such as requiring a paired regression baseline before
retiring non-digital fallback channels or before promoting an optional flow to
compulsory) should be proposed only after field audits test the baseline schema
against live administrative records.

## 4. Cross-repository links

- **Historical evidence model (`generative-history`, #31 and #32)**: Supplies
  evidence-backed historical trajectories of abolished necessities and burden
  displacement / maintenance asymmetry that can populate non-synthetic
  `historical_evidence_model` baselines.
- **Counterfactual simulation (`ludics`, #29 and #30)**: Supplies deterministic
  Commonplace experiments on disappearing compulsory mechanics and
  nonparticipation without compulsory agency that can populate
  `counterfactual_simulation` baselines.

## 5. Limitations

- All bundled fixtures in `src/harness/regression-fixtures.ts` carry
  `synthetic: true`. Passing them verifies checker logic only; it is not
  empirical validation of any deployed institution.
- The checker relies on accurate population and outcome comparability flags in
  `evidence_provenance`; gaming those flags requires independent field audits.
- Quantitative time deltas (`estimated_minutes_per_cycle`,
  `external_minutes_per_cycle`) are point estimates and do not yet stratify
  burden by resource quartile or disability accommodation.
