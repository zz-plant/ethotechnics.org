# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One reader in three situations: a person an automated system decided about, someone who operates or
builds such a system, and someone who audits, regulates, or studies it. The home page makes the
mechanism legible and routes each situation to the instrument that fits it.

The primary-reader choice was delegated by the owner ("decide what makes sense") on 2026-11-22. This
record takes the three-situation reader because the existing six reader doors already encode it and
the site's material serves all three.

## Product Purpose

Ethotechnics is an open working project on auditing how organizations and their automated systems
actually handle errors, human workarounds, authority, and changing workloads. It asks a two-sided
question: when do new tools and collective advances expand ordinary freedom and reliable service,
and when do they raise mandatory burdens on individuals? It publishes draft standards, record
formats, scored public failures, and test instruments, including _Fast Harm, Slow Repair_ as a
quantitative test of error propagation and repair time in healthcare AI workflows. (If this work is
called _institutional interpretability_, it means auditing the organization itself—not explaining a
model's weights or feature attributions such as SHAP.) Success is a reader recognizing their own
system in the six safeguards and taking one concrete next step.

## Positioning

The homepage connects apparent institutional performance to compensatory human work, the power
people have to change the rules, and their continued capacity to act as dependence grows. This is
the site's proposed contribution, not an independently established claim of novelty or effectiveness.

The unit of analysis is the consequential decision and the delegation that produced it. Existing
accountability, contestability, administrative-burden, and resilience research supplies substantive
concepts and mechanisms; the framework's claims should be assessed alongside that work.

## Operating Context

Readers arrive from search, referrals, or a failure already in progress. The site is read in a
browser, often on a phone. The home page is the front door to `/casebook`, `/standards`,
`/diagnostics`, `/evals`, `/mechanisms`, and `/research`. One author writes the framework with AI
coding agents. There is no council, reviewer panel, or staff, and no standards body has adopted the
drafts.

## Capabilities and Constraints

- Astro site on Cloudflare Workers, built with Bun and Node 22.
- Existing routes, content, schemas, and copy claims must keep working.
- The homepage introduces the argument, illustrates correction with Robodebt, separates theory,
  draft requirements, and record checks, and retains the self-test, reader routes, and correction
  information. The owner requested a substantial revamp on 2026-11-21 and requested completion
  on 2026-11-27, explicitly overriding maintenance. On 2026-12-22 the owner asked for the
  version that opens on Robodebt, then the self-test, with the benchmarks after them.
- Claims must stay inside the evidence. No invented adoption, customers, benchmarks, or response
  times.
- The repository is in maintenance mode; this redesign is an explicit owner override.

## Brand Commitments

Name: Ethotechnics. The logo glyph (the two-stem section mark) stays. The visual world is open to
replacement. Product truth, copy claims, and content are not.

## Evidence on Hand

- Robodebt: about 470,000 debts raised unlawfully, dozens of tribunal losses, the rule unchanged for
  three years and four months.
- Five scored public failures in `src/data/casebook.json`.
- Draft standards STD-01, STD-02, STD-06, STD-07, STD-08, STD-09; JSON Schemas; a conformance
  checker; a twelve-check eval harness.
- The framework's own failure archive at `/governance`.
- Real copy, links, and data in `src/content` and `src/pages`.

## Product Principles

1. Prove, don't claim: show the mechanism with a real case before offering a tool.
2. The reader's system is the subject: turn the question back to them.
3. Correction is the product: every claim names who has to act.
4. No institutional costume: one author, drafts, no adoption.
5. Keep the route to help short.

## Accessibility & Inclusion

WCAG AA, keyboard navigation, reduced-motion support, semantic headings, and the existing skip link.
The person a system decided about may be in distress, so the page keeps plain language and a visible
route to help.
