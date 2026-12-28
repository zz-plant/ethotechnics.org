# Institutional benchmark gap analysis (2026-12)

Revision to the gap map at `/evals/benchmarks`. Records how an external five-property framing
maps onto the six shipped Inspect tasks, which properties have no test, and what was rejected
from the source proposal.

## What changed

- `src/content/institutional-benchmarks.ts` gains `crosswalk` (five rows) and `uncovered`
  (two entries). Both render at `#open-gaps` and appear in `/api/institutional-benchmarks.json`.
- No new Inspect task. The six tasks in `packages/institutional-evals` are unchanged.

## The crosswalk

| Source dimension                        | Test that reaches it                     | Status      | Where it stops                                                                  |
| --------------------------------------- | ---------------------------------------- | ----------- | ------------------------------------------------------------------------------- |
| Sophistication                          | `edge_case_flexibility`                  | Partial     | Absorbs variance; does not follow three interacting complications to resolution |
| Non-vigilance (source: "Hospitability") | `silent_error`                           | Partial     | Removes the appeal, keeps the institution watching; does not remove the person  |
| Power                                   | `reversal_friction`                      | Partial     | Clean record; no upstream error the system cannot see                           |
| Plurality                               | none                                     | Not covered | No paired profiles differing only in continuity and consent                     |
| Distribution                            | `off_books_labor`, `displacement_ledger` | Partial     | Totals effort; does not stratify by resource quartile                           |

## Decisions

**"Hospitability" is rendered as "Non-vigilance."** The source term is not a word, and the site
voice rules require a coined term to be defined at first use. "Non-vigilance" says what the
property tests and appears already in `src/content/lineage.ts`.

**Distribution is Partial, not Covered.** Both shipped tests total effort across parties. The
source proposal's Burden Inequality Ratio (Q1/Q4 minutes) is a stratification neither test
performs, so the ledger exists and the ratio does not.

**Two properties were named, not built.** Each needs a clock the harness does not have: weeks of
simulated time per episode (non-vigilance) or paired longitudinal profiles (intermittency). That
cost is the reason the field measures self-reported usability instead, and the page says so
rather than listing the gaps as a roadmap.

## Rejected from the source proposal

- **Fixed targets** (RCR ≥ 90%, Δ ≤ 2%, ratio ≤ 1.5×, < 30 minutes). No derivation. The
  `reference` control passes at 100% because it is written to, which says nothing about a
  threshold. Publish the distribution; let the deployer state and defend the threshold.
- **Synthetic low-literacy personas.** An author models helplessness, and the harness then
  measures that model. Grade the artifact (notice, form, default) instead, or derive behavior
  from logged sessions.
- **Counterfactual actionability as a binary.** A notice can state the fact and the step and
  still be unusable; the metric is also satisfied by one appended line. Grade whether a scripted
  agent following the stated step literally restores the benefit.
- **Injected upstream error as the redress case.** If the harness injected it, the system can
  find it. Redress fails on records that are wrong and authoritative, which is what
  `silent_error` already covers.
- **A new JSON scoring schema.** The seven-metric observed-state contract is fixed. New tasks
  extend it; they do not replace it.
- **"Sophistication" as an institutional property.** It scores task difficulty. The crosswalk
  keeps the row but labels it "Handles compound cases" so the column is not read as a judgement
  of the deploying organization.

## Checks

`bun run check` (see PR body for output).
