---
version: 1
slug: "src-pages-index-astro"
primary_target: "src/pages/index.astro"
related_targets:
  - "src/styles/components/home-revamp.css"
---

# Home page surface brief

## Scope and mode

`/` — Read. A code-led editorial research front page. The owner authorized a substantial homepage
revamp, explicitly overriding maintenance; the completion request carries that authorization.
Product truth remains in `PRODUCT.md`. The design spec is
`docs/superpowers/specs/2026-11-21-home-revamp-design.md`; this brief records the implemented surface.

## Audience, job, action

One reader in three situations: a person an automated system decided about, someone who operates or
builds one, and someone who audits, regulates, or studies one. The reader should understand how
hidden human work, correction of rules, and continued capacity to act fit together, then follow the
relevant research or instrument. The opening action is “What Ethotechnics adds.” A visible triage
link serves a failure already in progress. The existing six-question self-test and six reader routes
remain further down the page.

## Proof and constraints

Robodebt illustrates the gap between correcting individual debts and changing the rule. The account
uses the existing casebook facts and links to sources. Research, draft standards, and the decision
record checker have separate reading routes and explicit limits. Drafts have no legal force; a
clean decision log does not establish a well-run institution. No adoption, novelty, effectiveness,
or response-time claims are invented. Keep `#record`, `#mechanism`, and `#self-test` destinations.
The self-test is a self-reported check with answers kept in the browser and a shareable result link.

## Chosen direction

The editorial research front page: a regular-weight serif thesis, rust italic continuation, a marginal
comparison of reported results and omitted human work, a forest green evidence passage, and ruled
reading lists. Preserve the existing shared navigation and current project branding. No approved
image composition or new raster asset is part of this code-led surface.

The memorable opening is the question “Who keeps the system working—and can they make it change?”
The companion comparison uses recognizable human work without invented measurements.

## Direction contract

THESIS: Apparent institutional success can conceal work absorbed by people; connect that cost to
who can change the rule and what keeps them able to act.

OWN-WORLD: Shared warm paper, ink, sapphire links, and rust marks. The platform serif at
regular weight and italic for homepage display, with no webfont; platform serif prose and platform sans controls. A square
forest green evidence section uses cream text. Fine rules and asymmetric columns organize reading.
Existing rounded navigation and tool controls retain their shared styles. Concern rows pair a
heading and explanation with a research link; they carry no redundant subject label. Arrows are
Lucide SVG icons.

STORY: Thesis and definition; three linked concerns; Robodebt and the casebook; separate routes into
theory, draft requirements, and record checks; self-test; reader routes; authorship, correction, and
commissioned-work information.

FIRST VIEWPORT: A large serif thesis with its second block in rust italic. Desktop pairs it with a
compact marginal comparison. A ruled lower band carries the definition, contribution action, and
triage route. At 900px and below, the comparison hides and columns stack. No fixed-height composition
is promised; what fits depends on viewport and text sizing.

FORM: Editorial reading surface. The session seed was `3a4638e4` (`direction`, `read`);
its terminal output assigned index 3 to the implementer's grounded directions. The local roll file
at `output/playwright/design-roll.json` corroborates the key and catalog challengers, not a
user-approved composition. The implemented editorial direction is recorded in
`docs/superpowers/specs/2026-11-21-home-revamp-design.md`; the owner delegated the substantial
revamp. No separate concept lock, approved comp, or quality-card approval is claimed.

Concern rows use two columns on desktop and tablet, then stack at
540px; reading descriptions also sit beneath titles at that width. The desktop self-test invitation becomes static below 900px. Evidence retains its forest
ground in both light and dark themes. The route stylesheet deliberately remains unlayered to
outrank the layered base and component styles. It holds every self-test rule: layout, wrapping
radios, selected colors, and visible keyboard focus.

FINISH: Documentation reflects source, not a claimed visual approval. Completion verification covers
repository checks, production build, desktop and 320px phone views in both themes, anchors, keyboard
focus, reduced motion, no-JS reading, and self-test completion/share restoration. This brief alone
is not evidence those checks passed. No new raster assets require provenance.

## Unresolved

No design choice awaits approval. Any verification failures or uncompleted browser checks must be
reported in the finish review rather than silently treated as complete.
