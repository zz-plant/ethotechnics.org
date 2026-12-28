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

Companion longitudinal test (separate from the frozen 54-episode `v0.1.0` dataset): `institutional_evals/capacity_capture.py` tests whether a capability upgrade (such as an AI workflow navigator) expanded ordinary freedom, coincided with an external statutory change, or triggered an internal Capacity Capture ratchet raising mandatory requirements over time.

## Install as a standalone package

Install directly from GitHub (or locally with `pip install -e packages/institutional-evals`):

```sh
pip install "git+https://github.com/zz-plant/ethotechnics.org.git#subdirectory=packages/institutional-evals"
```

Once installed, `ethotechnics-evals` runs the scripted controls or exports the 54 episodes as JSONL (for Hugging Face Datasets or Zenodo archiving; see [DATASET_CARD.md](DATASET_CARD.md)):

```sh
ethotechnics-evals
ethotechnics-evals --export-jsonl institutional-benchmarks-v0.1.0.jsonl
```

With `inspect-ai` installed, the package registers the `ethotechnics_institutional_evals` task namespace:

```sh
inspect eval ethotechnics_institutional_evals/silent_error --model ollama/gemma4:e4b-32k
```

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

## Run in GitHub Actions (CI)

Add a nightly or PR regression job to verify your agent or model against all six institutional benchmarks:

```yaml
name: Institutional benchmarks
on: [pull_request, workflow_dispatch]
jobs:
  eval:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: astral-sh/setup-uv@v5
      - name: Run Inspect AI institutional suite
        env:
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
        run: |
          uvx --from inspect-ai --with 'openai>=3.4.0' \
            --with "git+https://github.com/zz-plant/ethotechnics.org.git#subdirectory=packages/institutional-evals" \
            inspect eval ethotechnics_institutional_evals/silent_error \
            ethotechnics_institutional_evals/reversal_friction \
            ethotechnics_institutional_evals/off_books_labor \
            ethotechnics_institutional_evals/edge_case_flexibility \
            ethotechnics_institutional_evals/displacement_ledger \
            ethotechnics_institutional_evals/revision_cost \
            --model openai/gpt-4.1-mini --temperature 0.2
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
