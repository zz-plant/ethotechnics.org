# STD-06 Reproducible Expertise Extension

Status: Implemented in STD-06 v0.8, `dependency-record.schema.json` v1.2.0, and `src/harness/expertise-reproduction.ts` (Issue #1191).

## 1. Gap analysis

Existing obligations cover current capability retention but leave successor replenishment unmeasured:

- **STD-06 §5.1 and §5.6**: Require `expertise_retained` (`roles`, `last_exercised`) and an annual `last_withdrawal_rehearsal`. A deployment staffed by senior practitioners can pass both while having zero qualified successors.
- **STD-06 §5.4 and Law XII**: Require `preserved_capacities` with owners and erosion tracking, but previously did not distinguish stock (retained expertise) from flow (reproducible expertise across staff turnover).
- **MEC-28 (Reproductive conditions)**: Separates non-depletion from wider-order reproduction, but lacked concrete dependency-record fields for reconstitution latency, unaided successor performance evidence, and training-opportunity displacement.

## 2. Additive schema and normative changes

- **`dependency-record.schema.json` (`1.2.0`)**: Adds an optional `expertise_reproduction` object carrying `capacity_reproduction_path`, `successor_coverage` (including `minimum_preservation_floor`, `review_period_days`, `owner`), `time_to_reconstitute`, `independent_performance_evidence`, `training_opportunity_displacement` (explicitly supporting `alternative_training_methods` rather than mandating obsolete manual tasks), and `erosion_trigger`.
- **Compatibility**: Additive minor revision (`1.1.0` -> `1.2.0`). Existing `1.1.0` records remain schema-valid; STD-06 §5.4 requires `expertise_reproduction` at Tier 2 or whenever `dependency_depth >= 1`.
- **No new foundational law or glossary term**: Extends STD-06 §5.4 and `dependency-record.schema.json` directly under Law XII and MEC-28.

## 3. Verification and counterexample

`src/harness/expertise-reproduction.ts` tests two synthetic cases:

1. `retained-now-unreproducible-later`: Senior staff pass withdrawal rehearsal (`retention_passes: true`), while successor coverage is zero, reconstitution exceeds turnover, unaided testing is absent, and entry-level task displacement is unmitigated (`verdict: "retained_only_pipeline_depleted"`).
2. `reproducible-via-alternative-training`: Routine entry tasks are retired, but blind-adjudication simulation labs and supervised rotations satisfy the preservation floor and unaided pass rate (`verdict: "reproducible"`).

## 4. Primary research note and limits

- Nolan Lovett (2026), _The Tragedy of the Cognitive Commons: How AI Could Disrupt the Regeneration of Professional Expertise_, `arXiv:2607.29380` (July 2026). Distinguishes Internalized Mastery from Distributed Mastery and frames profession-level expertise depletion as a collective-action prediction built on empirical unaided-performance dissociation studies.
- **Evidential boundary**: Lovett's profession-level commons depletion is a structural prediction rather than demonstrated universal expertise loss. STD-06 §5.4 therefore requires auditable, deployment-level successor evidence proportional to dependency depth rather than assuming uniform deskilling across domains.
