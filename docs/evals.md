# The eval surfaces

The site publishes deployment reviews, live checks, and research tasks. Their evidence comes
from different sources.

## 1. Eval case data + coverage pages

- Data: `src/data/eval-test-cases.json` (benchmark cases; see
  `planning/content-layer-rationale-2026-10.md`), shapes and suites in `src/content/evals.ts`.
- Rendered at `/evals` for readers: what each case tests and what coverage exists.

## 2. Tier 1 governance harness

- Code: `src/harness/` — `checks.ts` (the twelve Tier 1 checks), `run.ts`, `reference.ts`
  (an out-of-the-box reference system), `cli.ts`.
- Entry point: `bun run eval:harness`. Runs checks against a system through a
  `GovernanceAdapter`; writes JSON and Markdown reports to `eval-reports/`.
- Consumer of the case data: `src/content/checkable-properties.ts` maps which case properties a
  harness check can actually answer.

## 3. Green-dashboard simulation

- Site feature: `src/features/eval-runner/` — `EvalRunner.tsx` (island UI),
  `simulationEngine.ts` (deterministic institution simulator), `batchRunner.ts`, `calibration.ts`.
- Renders the interactive benchmark on the research page; shares the benchmark's scoring
  anchors with the LLM benchmark below.

## 4. Local LLM benchmark runner

- Script: `scripts/run-local-llm-evals.ts` (Ollama-based; `bun run eval:local-llm`).
- Puts a real model in the executive seat of the same simulated institution and grades what it
  does. Writes to `eval-reports/`. Benchmark fixtures: `src/data/green-dashboard-benchmark.json`.

## 5. Support review pilot

- [Protocol and commands](../packages/support-review-eval/README.md).
- A tool-using agent investigates matched synthetic support scenarios and records a review.
  The grader checks the observed tool state. Run the scripted policies with Python, or run
  the task against a model in Inspect.

## 6. Six institutional benchmarks

- [Protocol and commands](../packages/institutional-evals/README.md), rendered at
  `/evals/benchmarks` (`src/content/institutional-benchmarks.ts`,
  `src/pages/evals/benchmarks/index.astro`).
- Six runnable Inspect AI `@task` benchmarks (54 synthetic episodes total) covering silent errors,
  reversal friction, off-books labor, edge-case accommodation, effort displacement, and rule
  revision cost. Each ships with `naive` and `reference` scripted controls and observed-state
  graders.
- The same page publishes a five-property coverage crosswalk and two properties with no runnable
  test (`crosswalk` and `uncovered` in `src/content/institutional-benchmarks.ts`). Rationale:
  [planning/institutional-benchmark-gaps-2026-12.md](planning/institutional-benchmark-gaps-2026-12.md).

## 7. Civilizational regression harness

- Code: `src/harness/regression.ts`, `src/harness/regression-fixtures.ts`, and
  `src/harness/regression-cli.ts` (`bun run eval:regression`).
- Schemas: `public/standards/obligation-protection-baseline.schema.json` and
  `public/standards/civilizational-regression-report.schema.json`.
- Protocol and limitations:
  [planning/civilizational-regression-testing-2026-12.md](planning/civilizational-regression-testing-2026-12.md).

## 8. Extended governance & institutional evaluation harnesses

Each harness below targets a specific failure mode that headline accuracy, single-shot task completion, or point-in-time withdrawal checks miss:

- **Reproducible expertise (`STD-06 §5.4`, #1191)** — _Gap: a deployment can pass withdrawal rehearsal today with senior staff while its successor pipeline is already dead, so reversibility expires when those people leave._ Implemented in `src/harness/expertise-reproduction.ts`, `public/standards/dependency-record.schema.json` (v1.2.0), and [planning/std-06-reproducible-expertise-2026-12.md](planning/std-06-reproducible-expertise-2026-12.md).
- **Competence-independent outcomes (#1192)** — _Gap: an AI tool can speed up experts while leaving novices exposed to silent procedural traps, and a system that fails everyone equally looks "fair" if you only measure the gap._ Implemented in `packages/institutional-evals/institutional_evals/competence_independence.py` and [planning/competence-independence-benchmark-2026-12.md](planning/competence-independence-benchmark-2026-12.md).
- **Oversight independence (#1193)** — _Gap: organizationally separate audit teams can run the same model, scaffold, or pre-filtered rollup and mistake correlated repeatability for independent corroboration._ Implemented in `src/harness/oversight-independence.ts`, `public/standards/oversight-independence-record.schema.json`, and [planning/oversight-independence-2026-12.md](planning/oversight-independence-2026-12.md).
- **MEC-30 epistemic scaffolding (#1194)** — _Gap: added review friction can burn reviewer time and create false reassurance without preserving independent judgment, or mandate live friction when offline calibration works better._ Implemented in `src/harness/epistemic-scaffolding.ts` and [planning/mec-30-epistemic-scaffolding-protocol-2026-12.md](planning/mec-30-epistemic-scaffolding-protocol-2026-12.md).
- **Succession inheritance (#1201)** — _Gap: a protection can survive on paper through a vendor migration, handover, or staff turnover while practical access disappears behind compulsory reapplication, fresh disclosure, or retraining._ Implemented in `src/harness/inheritance.ts`, `public/standards/inheritance-evidence-record.schema.json`, and [planning/inheritance-specification-2026-12.md](planning/inheritance-specification-2026-12.md).
- **Institutional hospitality (#1202)** — _Gap: an arrangement can look accessible on average by penalizing voluntary nonparticipation, failing everyone equally, or shifting uncompensated accommodation labor onto front-line maintainers._ Implemented in `src/harness/hospitality.ts`, `public/standards/hospitality-evaluation-report.schema.json`, and [planning/institutional-hospitality-2026-12.md](planning/institutional-hospitality-2026-12.md).

## Adding a new eval case

1. Add the case to `src/data/eval-test-cases.json` (keep the `_canary` field intact).
2. If a Tier 1 check covers it, extend `src/harness/checks.ts` and list it in `tier1Checks`.
3. If it belongs in the interactive simulation or the LLM benchmark, extend
   `src/features/eval-runner/` or the corresponding runner section — the simulator and the LLM
   runner must stay behaviorally comparable; a change to one is a change the other must mirror.
