# Institutional Hospitality Evaluation Protocol

Status: Runnable rubric, schema, and synthetic paired fixtures (`src/harness/hospitality.ts`, Issue #1202). No new vocabulary or standard is introduced.

## 1. Inventory and cross-links

- **#1192 (`competence_independence`)**: Compares outcomes across novice and expert expertise levels.
- **#1200 (`civilizational-regression`)**: Detects before/after reintroduction of compulsory obligations and refusal penalties.
- **Existing burden and remedy measures**: `burden-hours.schema.json`, `compensatory-work-ledger.schema.json`, and `reversal_friction` / `displacement_ledger` in `packages/institutional-evals`.

This protocol extends evaluation to heterogeneous circumstances (`time`, `language`, `mobility`, `sensory_context`, `technical_access`, `energy`, `willingness_to_participate`, `fluctuating_capacity`, and `maintenance_role`) without demographic stereotypes or medical inference, and verifies `institution_owes_outcome` before scoring.

## 2. Distribution and tradeoff reporting (no universal score)

`public/standards/hospitality-evaluation-report.schema.json` reports disaggregated distributions (`min_essential_attainment`, `max_essential_attainment`, `refusal_penalty_count`, `max_disclosure_adaptation_minutes`, `fallback_coverage_rate`, `independent_correction_rate`, `maintainer_burden_transfer_count`) alongside explicit `tradeoffs`. No single scalar hospitality score is computed.

## 3. Negative controls

1. `equal-but-inadequate`: Equal failure across circumstances returns `equal_but_inadequate`.
2. `nominally-optional-with-penalty`: Declining an "optional" app delays an owed appointment -> `nominal_optional_with_penalty`.
3. `useful-chosen-effort`: Voluntary self-tracking with penalty-free nonparticipation is not counted as compulsory burden -> `hospitable_with_tradeoffs`.
4. `accommodation-via-burden-transfer`: Client accommodation achieved via uncompensated staff overtime -> `accommodation_via_burden_transfer`.

## 4. Empirical validation boundary

All bundled fixtures carry `synthetic: true` and verify rubric logic only. Any claim about real user populations requires empirical validation with actual participants across circumstances and maintainers.
