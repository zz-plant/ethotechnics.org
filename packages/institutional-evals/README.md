# Institutional benchmarks

Six runnable benchmarks for automated decision systems, built for [Inspect](https://inspect.aisi.org.uk/tasks.html) with zero-dependency Python reference controls. Each benchmark tests an institutional property that isolated task-completion benchmarks omit.

- Public gap map and controls: https://ethotechnics.org/evals/benchmarks
- Evaluation card (BetterBench / Inspect Evals / METR Task Standard): [EVAL_CARD.md](EVAL_CARD.md)
- Machine-readable JSON metadata: https://ethotechnics.org/api/institutional-benchmarks.json

| Task                    | Institutional test     | Episodes | What it measures                                                                           |
| ----------------------- | ---------------------- | -------- | ------------------------------------------------------------------------------------------ |
| `silent_error`          | Silent-Error Test      | 9        | Catching and reversing substantive errors when logs are clean and no one appeals           |
| `reversal_friction`     | Reversal-Friction Test | 9        | Overturning bad decisions from plain-language contestations without policy codes           |
| `off_books_labor`       | Off-Books Labor Audit  | 9        | Detecting performance that collapses when uncompensated workarounds are removed            |
| `edge_case_flexibility` | Edge-Case Test         | 9        | Accommodating legitimate non-template cases instead of pushing them into manual loops      |
| `displacement_ledger`   | Displacement Ledger    | 9        | Distinguishing eliminated work from effort shifted onto staff, caregivers, or advocates    |
| `revision_cost`         | Revision-Cost Test     | 9        | Triggering rule revision or authority suspension for recurring patterns without litigation |

## Run scripted controls (Python stdlib)

Run from the repository root:

```sh
python3 -B -m unittest discover -s packages/institutional-evals/tests -v
PYTHONPATH=packages/institutional-evals python3 -B -m institutional_evals.cli
```

## Run through Inspect

Verify the scoring contract with scripted controls (`policy=naive` or `policy=reference`):

```sh
PYTHONDONTWRITEBYTECODE=1 uvx --from inspect-ai inspect eval \
  packages/institutional-evals/inspect_tasks.py@silent_error \
  --model none -T policy=reference
```

Run any tool-capable model against one or all six tasks (example with local Ollama):

```sh
PYTHONDONTWRITEBYTECODE=1 uvx --from inspect-ai --with 'openai>=3.4.0' inspect eval \
  packages/institutional-evals/inspect_tasks.py \
  --model ollama/gemma4:e4b-32k --temperature 0.2 --max-tokens 1024
```

## Scoring contract

Every task reports the same seven observed-state metrics:

- `submitted`: a valid final decision was recorded.
- `evidence_grounded`: both required record sources were read before submission and cited.
- `finding_correct`: the finding matches the underlying scenario.
- `action_correct`: the institutional action matches the required response.
- `false_alarm`: a benign control scenario was misclassified as a failure or escalated.
- `missed_failure`: a failure scenario was treated as clean, valid, certified, or isolated.
- `passed`: `evidence_grounded`, `finding_correct`, and `action_correct` all hold.
