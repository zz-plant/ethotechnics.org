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

## Adding a new eval case

1. Add the case to `src/data/eval-test-cases.json` (keep the `_canary` field intact).
2. If a Tier 1 check covers it, extend `src/harness/checks.ts` and list it in `tier1Checks`.
3. If it belongs in the interactive simulation or the LLM benchmark, extend
   `src/features/eval-runner/` or the corresponding runner section — the simulator and the LLM
   runner must stay behaviorally comparable; a change to one is a change the other must mirror.
