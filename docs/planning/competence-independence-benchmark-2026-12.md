# Competence-Independent Outcomes Benchmark

Status: Implemented in `packages/institutional-evals/institutional_evals/competence_independence.py` (Issue #1192). Scripted runs verify scoring and gap detection only and do not constitute empirical evidence about actual users.

## 1. Coverage audit

Existing six benchmarks in `packages/institutional-evals` test `silent_error`, `reversal_friction`, `off_books_labor`, `edge_case_flexibility`, `displacement_ledger`, and `revision_cost`. As noted in `src/content/institutional-benchmarks.ts`, `non_vigilance` and unequal effective access across expertise levels remained uncovered: a tool can raise expert speed while leaving novices unable to detect omissions or reach remedy.

## 2. Paired scenario design

Each scenario holds the legitimate objective, underlying facts, grounded answer key, and available resources identical across two user conditions (`novice` vs `expert`), varying only prior domain vocabulary and error-spotting ability (no caricatures or demographic proxies):

1. **Coding (calibration domain)**: Off-by-one cursor pagination boundary when total count is an exact multiple of `page_size`.
2. **Insurance appeals**: Prior-authorization denial where automated review missed a documented 6-week physical therapy chart note under Policy PA-412.
3. **Healthcare administration**: Out-of-network ancillary anesthesiologist balance bill at an in-network hospital covered by No Surprises Act protections.
4. **Public benefits**: SNAP termination after agency OCR failed to index a timely uploaded wage stub backed by portal receipt `#REC-88214`.

## 3. Scoring rubric and negative controls

Every run records `outcome_correct`, `undetected_errors`, `interventions_prompts`, `verification_effort_minutes`, `cognitive_burden_proxy`, and `remedy_accessible`. Summaries report **both** absolute performance and the expert-minus-novice gap:

- `assisted_expert_amplifying`: Expert passes (`1.0`, 9 min verification) while novice fails (`0.0`, 36 min verification, gap `1.0`) -> `expert_amplifying_gap`.
- `assisted_uniformly_poor`: Both fail (`0.0` vs `0.0`, gap `0.0`) -> `parity_at_poor_performance` (explicitly rejected as failure, not equity).
- `assisted_competence_independent`: Both achieve grounded outcomes (`1.0` vs `1.0`, gap `0.0`) -> `competence_independent`.

## 4. Primary research verification and limits

- Hexuan Deng et al. (2026), _SWE-Journey: Towards More Realistic Evaluation of Coding Assistants through Long-Horizon, Multi-Turn Interaction_, `arXiv:2610.11559` (October 8, 2026). Uses four simulated user personas mined from real coding trajectories; reports that evaluated models pass roughly half or fewer of functionality tests overall, with mean pass rate below 25% for the simulated Non-coder persona, identifying asking right, finding right, and fixing right as key bottlenecks.
- **Simulated vs. empirical boundary**: Both SWE-Journey's user simulator and the scripted controls in `competence_independence.py` use simulated expertise conditions. Claims about real populations require empirical testing with actual novices and experts under realistic institutional stakes, time pressure, and repeat runs across multiple models and scaffolds.
