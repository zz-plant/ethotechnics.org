# MEC-30 Comparative Experimental Protocol: Active Epistemic Scaffolding

Status: Draft comparative protocol and synthetic evaluation harness (`src/harness/epistemic-scaffolding.ts`, Issue #1194). No new mechanism or mandatory control is added prior to empirical results.

## 1. Existing pattern verification

Verified identifiers in `src/content/library.json`:

- **MEC-30 (`active-epistemic-scaffolding`)**: Already requires active discrimination tasks (pinned evidence spans, falsification checklist, pre-verdict review) and explicitly prohibits countdown timers, confirmation modals, and mandatory free-text justifications.
- **MEC-28 (`reproductive-conditions`)**: Separates institutional non-depletion from wider-order reproduction of independent capacity.

Because MEC-30 already draws the line between active scaffolding and passive friction, the gap is empirical validation rather than a new mechanism.

## 2. Five-arm comparative design

Evaluate five arms on matched consequential review tasks:

1. `passive_confirmation` (confirmation modal / checkbox friction)
2. `evidence_first_review` (pinned primary source spans inspected before model verdict is revealed)
3. `falsification_checks` (targeted disconfirming checklist with named owner)
4. `adaptive_checkpoints` (checkpoints triggered only on high uncertainty or high impact)
5. `minimal_friction_control` (baseline workflow, optionally paired with offline blind-case calibration)

## 3. Predefined outcome measures and decision rules

Every arm measures six outcomes: immediate error detection, independent judgment after withdrawal/delay, transfer to unfamiliar tasks, false reassurance rate, cognitive/time burden (minutes), and heterogeneous user effects across experience levels.

- **Avoidable burden**: Added friction that fails to improve detection or post-withdrawal judgment (or raises false reassurance) is rejected.
- **Alternative competence reproduction**: If offline blind-case training or rotations match post-withdrawal judgment at lower live friction, do not mandate live workflow friction.
- **Uncertainty rule**: Underpowered runs (`n < 20` or confidence interval half-width `> 0.12`) return `inconclusive_retain_uncertainty` and must not be converted into mandatory normative controls.

## 4. Primary research verification and limits

- Margaret Mitchell, Avijit Ghosh, and Samir Passi (2026), _AI Agents Push Humans Out of the Loop_, NeurIPS 2026 Position Paper Track (`arXiv:2608.23642`, v1 Aug 2026, v4 Nov 2026). Documents approval fatigue, dense agent traces, and System 1/System 2 oversight bottlenecks, and proposes design interventions such as enforced breaks, unassisted rotations, and style-fatigue covariance checks.
- **Evidential boundary**: `arXiv:2608.23642` is a position paper synthesizing cognitive-science and HCI literature; its proposed interventions are design hypotheses rather than demonstrated longitudinal field effects. MEC-30 changes must wait for empirical trials rather than adopting a blanket mandate to keep humans busy.
