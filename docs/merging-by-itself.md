# Fixes that merge by themselves

A layout or bug fix can merge without Kanav. Whoever opens the pull request marks it, with
**Enable auto-merge** on its page or `gh pr merge <number> --auto --squash`. GitHub merges it once
three checks pass: `check`, `Workers Builds: et3`, and `guard`, which fails when the change is
Kanav's to decide. Nothing merges by itself unless it was marked.

| Merges by itself, if marked                                   | Waits for Kanav                                                     |
| ------------------------------------------------------------- | ------------------------------------------------------------------- |
| Styles, and the markup of pages and components                | Any change of words, even one label                                 |
| Browser code, apart from the two tools that work out a result | Any change to the code above a page, which picks the facts it shows |
| Browser tests                                                 | Essays, standards, cases, scores, tools, `public/`, the API         |
|                                                               | The palette and fonts, workflows, dependencies, the release, docs   |

[`.github/CODEOWNERS`](../.github/CODEOWNERS) is the list. A new file waits too, unless it is
a browser test. A red `guard` on a pull request that waits is expected, not a broken build: it is finished on
the author's side. Don't move code or words around to get past it. To merge one, an admin ticks the
box on its page that merges without waiting for requirements, once the other two checks are green.

To see the answer before pushing, commit and run `bun run guard`. It names the files and the words.

## What it can't see

The guard sees which files and words changed. It can't tell a redesign from a fix, see that a page
looks wrong, or notice a script that now picks a different one of the words already there. Leave a
redesign unmarked.

When a bad change gets through, the [release check](deployment.md#release-check-and-undo) puts the
version before back if one of nine addresses broke. A page that loads but looks wrong stays up until
someone presses **Revert** on the pull request and merges that.

## How it is switched on

1. `.github/workflows/merge-guard.yml` runs `scripts/merge-guard.mjs` from `main` when a pull request's
   `Site checks` start, and puts the result on the pull request as `guard`. The repository is public, so
   this uses no paid Actions minutes.
2. The ruleset "Only layout and bug fixes merge by themselves" (Settings → Rules → Rulesets)
   requires the three checks on `main` and lets a repository admin merge past them.
3. **Allow auto-merge** is ticked under Settings → General → Pull Requests.

Before marking a pull request, check that the ruleset is on. Without it, GitHub waits for nothing:

```bash
gh api repos/zz-plant/ethotechnics.org/rules/branches/main
```

To turn it off, untick **Allow auto-merge**. Leave the ruleset on while that box is ticked.
