---
name: Ethotechnics
description: An editorial reading system for research, draft requirements, and checks for decision records.
colors:
  paper: "#f4f6f8"
  sheet: "#ffffff"
  panel: "#e8ecf1"
  ink: "#1c1917"
  muted: "#545b64"
  rule: "#d5dbe3"
  sapphire: "#1e3a5f"
  sapphire-strong: "#142842"
  link: "#2a5089"
  rust: "#b5481f"
  signal: "#ff5233"
  home-ink: "#150705"
  home-muted: "#5a4a46"
  home-accent: "#d92d0c"
  home-band: "#ffe3dc"
  dark-bg: "#171412"
  dark-sheet: "#1f1b18"
  dark-panel: "#282320"
  dark-ink: "#f1ece3"
  dark-muted: "#a69f95"
  dark-rule: "#3a332d"
  dark-sapphire: "#93b8dc"
  dark-sapphire-strong: "#bfd6ee"
  dark-rust: "#e6996e"
  dark-button: "#2e6093"
  dark-button-hover: "#3d72a7"
  dark-signal: "#ff6a4a"
  home-dark-field: "#5c1408"
  home-dark-ground: "#170b08"
  home-dark-ink: "#ffe9e2"
  home-dark-muted: "#cfada4"
  home-dark-accent: "#ff7455"
  home-dark-band: "#2b130d"
typography:
  display:
    fontFamily: '"Host Grotesk", "Host Grotesk Fallback", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(2.1rem, 1.35rem + 4.85vw, 5.5rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.038em"
  headline:
    fontFamily: '"Host Grotesk", "Host Grotesk Fallback", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(2rem, 1.45rem + 2.1vw, 3.25rem)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  row-title:
    fontFamily: '"Host Grotesk", "Host Grotesk Fallback", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(1.4rem, 1.25rem + 0.7vw, 1.8rem)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.018em"
  body:
    fontFamily: '"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Palatino, Charter, Georgia, "Times New Roman", serif'
    fontSize: "clamp(1rem, 0.3vw + 0.95rem, 1.1rem)"
    fontWeight: 400
    lineHeight: 1.65
  title:
    fontFamily: '"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Palatino, Charter, Georgia, "Times New Roman", serif'
    fontSize: "clamp(1.25rem, 1.1rem + 0.5vw, 1.5rem)"
    fontWeight: 500
    lineHeight: 1.3
  control:
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    fontSize: "0.875rem"
    fontWeight: 600
  label:
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    fontSize: "0.75rem"
    fontWeight: 600
rounded:
  sharp: "0"
  xs: "3px"
  md: "8px"
  pill: "999px"
spacing:
  hair: "0.125rem"
  1: "0.25rem"
  2: "0.5rem"
  3: "0.75rem"
  4: "1rem"
  5: "1.5rem"
  6: "clamp(1.5rem, 1.1667rem + 1.1111vw, 2rem)"
  7: "clamp(2rem, 1.3333rem + 2.2222vw, 3rem)"
  8: "clamp(3rem, 2.3333rem + 2.2222vw, 4rem)"
  9: "clamp(4rem, 2.6667rem + 4.4444vw, 6rem)"
components:
  button-primary:
    backgroundColor: "{colors.sapphire}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1.5rem"
  button-primary-hover:
    backgroundColor: "{colors.sapphire-strong}"
    textColor: "{colors.sheet}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1.5rem"
  newsletter-field:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1rem"
  pill:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0.5rem 1rem"
  home-action:
    backgroundColor: "{colors.home-ink}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.sharp}"
    padding: "0.75rem 1.5rem"
  home-row:
    textColor: "{colors.home-ink}"
    padding: "{spacing.5} 0"
  home-field:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.home-ink}"
    rounded: "{rounded.sharp}"
  home-band:
    backgroundColor: "{colors.home-band}"
    textColor: "{colors.home-ink}"
    rounded: "{rounded.sharp}"
  self-test:
    backgroundColor: "{colors.home-ink}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.sharp}"
---

# Design System: Ethotechnics

## Overview

**Creative North Star: "The Scorecard."** The home page is a scorecard held up: one orange field, one
grotesk, and six discs that show how Robodebt did. The disc is the site's own scoring mark at poster
size, solid for held, half for drifted, open for failed, and it is the page's only picture above the
benchmarks. The owner chose this look on 2026-12-23. It replaces the editorial front page of cool
paper, serif display type, a rust italic, and a forest green evidence section.

**The rest of the site is still "The Editorial Research" system:** cool paper, readable serif text,
quiet sans controls, and ruled lists. The header and footer are the join. They share the home page's
face and layout on every page, and a line of the home page's orange runs across the top of the
header wherever the header is not orange itself.

Shared tokens live in `src/styles/theme.css`; base reading styles live in `src/styles/base.css`; the
webfont is declared in `src/styles/fonts.css`. The home page resets the shared tokens on `:root` in
`src/styles/components/home-revamp.css`, through the `home-page` class that `index.astro` puts on
`<html>`, so the header, menus, search, and footer follow it with no copy of their own. The route
stylesheet stays unlayered so its rules, the self-test's included, outrank the layered base and
component styles.

**Key Characteristics:**

- One face on the home page, Host Grotesk, in weights 400 to 700; serif headings and prose elsewhere.
- Color in whole fields that run to the window's edges, never in cards, chips, or gradients.
- The scoring disc in one drawing everywhere a verdict appears.
- Flat sections, 2px ink rules, and reading rows rather than repeated boxed panels.
- Clear hierarchy between argument, evidence, source links, and limits.

## Colors

Cool neutrals carry reading in light mode (warm greige until 2026-12-03); sapphire identifies
shared actions; rust adds a short editorial mark.
The frontmatter records light-theme values and their observed dark counterparts.

### Home page

- **Signal:** The field behind the home header, headline, and discs. On other pages, only the 4px line
  across the top of the header. In dark mode the field is a deep oxide and Signal moves to the
  self-test block and the main button.
- **Home Accent:** A darker orange for the timeline bar, the score grid, and coverage words on a
  light ground, where Signal itself would be too pale for text.
- **Home Band / Home Ink / Home Muted:** The timeline's tint, near-black text and blocks with a red
  cast, and secondary text.

### Other pages

- **Sapphire / Strong Sapphire / Link:** Shared action grounds, hover treatment, and inline links.
- **Rust:** Shared navigation's active rule and short editorial marks.

### Neutral

- **Paper / Sheet / Panel:** Page ground, shared fields and sheets, and quiet tonal layers.
- **Ink / Muted / Rule:** Reading text, supporting text, and fine dividers.
- **Dark counterparts:** Shared dark mode uses warm obsidian, cream ink, blue sapphire, and pale rust.
  The system preference and stored-choice blocks in the theme stylesheet must stay equivalent.

**The Field Rule.** Signal is a ground for ink, 6.1:1 with Home Ink. Never set white text on it and
never use it for text on white. The home palette belongs to `:root.home-page`; another page takes it
only when that page is redesigned as a whole.

## Typography

**Home, header, and footer font:** Host Grotesk, one variable Latin file of 20 KB under the SIL Open Font
License, served from the site. Every weight has the same advance width, so bold never reflows a line.
**Body Font elsewhere:** The shared platform serif stack, beginning with Iowan Old Style.
**Control Font elsewhere:** The shared platform sans stack.
**Data Font:** The platform mono stack remains available for identifiers and code.

The home page preloads the font. Everywhere it swaps in over a fallback scaled to the same width and
line, so slow loading moves little. Instrument Serif was removed at the owner's request on 2026-12-01.

### Hierarchy

- **Display:** The homepage h1, one sentence after another in one color, no wider than 13em.
- **Headline:** Homepage section h2 headings, the timeline's title, and the self-test's score.
- **Row title:** Homepage h3 headings: routes, requirements, benchmarks, and the self-test heading.
- **Body:** Shared reading uses the body role. The Robodebt account is set one step up. Supporting
  prose is generally limited to 55–65ch. On every page, paragraphs and plain list items inside
  `main` stop at `--measure` (68ch, about 72 characters); a component that needs a wider line sets
  its own width. Body text is never below 1rem; phones keep the base size and tighten line height to
  1.55.
- **Control / Label:** Actions and controls use the control role; small metadata and self-test
  variable names use the label role. Homepage labels remain sentence case.

**The One Webfont Rule.** Host Grotesk is the only webfont, for the home page and for the shared header
and footer. Keep platform serif prose and platform sans controls on every other page until that page
is redesigned, and never load a second display face.

## Layout

The homepage uses the shared 1180px content container and fluid side gutter
(`clamp(1rem, 5vw, 4rem)`). The global 1420px wide-container token remains available to other surfaces.
Small spacing steps are fixed on a 4px grid; large steps remain fluid as recorded in the frontmatter.
Do not flatten them to their desktop endpoints.

The opening is the orange field, holding the headline and Robodebt's six discs, then two columns below
it: the account of the case, and what Ethotechnics scores with the main button. The timeline sits on
a tinted band and the self-test on a solid block. A band is painted by a border image that reaches the
window's edges while the content keeps the page's column. The self-test invitation is sticky at 5rem
on desktop; in-page destinations have a 5rem scroll margin.

The six discs stand in one row, and in two rows of three at 640px and below. At 900px and below the
major columns and rows stack and the self-test invitation becomes static. The timeline stacks below
1100px, where a month is too narrow for the text under it. Shared navigation has its own 1024px
desktop breakpoint; do not substitute the homepage breakpoints for chrome behavior.

## Elevation & Depth

Homepage content is flat: rules, spacing, and color fields provide structure without content shadows. Shared floating chrome uses `shadow-float`; ordinary card and panel shadow aliases
resolve to none. The shared sticky header's translucent background and blur are functional chrome; on
the home page the header is solid Signal.
Focus rings are interaction feedback, not a content-elevation layer.

**The Flat Content Rule.** Preserve flat reading surfaces; reserve the float shadow for menus,
popovers, dialogs, and other floating chrome.

Nothing on the home page animates on arrival. Link color changes use the shared 150ms duration.

## Shapes

The homepage has two shapes, the square-cornered field and the circle. Major divisions use a 6px rule
and rows a 2px rule. Buttons and fields are square there. On other pages shared buttons and fields
use the medium radius. The header's search, theme, and menu controls are bare icons with 44px targets
on a phone; hover adds a round tint.

## Components

### Buttons and actions

Shared primary buttons use sapphire, sheet text, medium corners, and 12px by 24px padding. Ghost
buttons are transparent, with an understated border; hover adds a panel tint. Shared buttons have a
44px minimum target, increased for coarse pointers. The navigation Start action is an underlined text
link.

The homepage's main action is a solid ink block, orange in dark mode, at least 3.5rem high with a
trailing inline SVG arrow. It fills the column on a phone. Homepage links are underlined at 2px in the
text's own color, and get a 3px outline with a 5px offset on keyboard focus.

### Fields and pills

The shared newsletter field uses sheet ground, ink text, a fine interactive border, medium corners,
and 12px by 16px padding. Its focus treatment uses the shared outline and ring. Shared pills remain
label-width, rounded controls or tags; their presence does not change the homepage's ruled lists.

### Navigation

One header serves every page: the mark, the name in Host Grotesk with only its first letter capital,
an underlined Start here, search, and the menu. At desktop widths the section triggers are quiet
labels with a rust active underline; popover surfaces use medium corners, a fine border, and the
float shadow. The home page changes its colors through tokens and never its layout.

### Scoring disc

`VerdictMark.astro` draws the one mark for a verdict: solid held, half drifted, open failed. The home
page shows it three ways. `RobodebtScore.astro` sets six at column width under the headline, each with
its safeguard and its verdict in words. `CaseScores.astro` sets every case against the six safeguards,
marks only, with the words kept for screen readers. The self-test draws the same shapes beside each
question. All three read `src/data/casebook.json`, and `stateVariablesByScore` and `casesByScore` give
them the casebook grid's order, so a score is changed in one place.

### Rows

Routes, requirements, and benchmarks are rows under 2px rules, not cards. A row title that is a link
runs the width of its column with a trailing SVG arrow and gains its underline on hover. Titles and
descriptions stack at 900px and below.

### Timeline

What the department was told about Robodebt and how long the scheme ran, on the tinted band. One grid
column is one month, so the bar is drawn to scale, and a short rule marks each event with a known
month. Below 1100px the same list stacks with a 44px bar down its side for as long as the scheme ran.
`src/components/home/robodebt-run.test.ts` holds the dates and figures to the case in
`src/data/casebook.json`.

### Evidence passage

"Fixing one case" stands beside the casebook's scores, with the note on whose scores they are under
the grid. On a phone the safeguard names stand on end so all six marks fit.

### Self-test

Six semantic fieldsets form a ruled list on a solid block, ink in light mode and orange in dark.
Route-local rules define the fieldsets, cleared legends, wrapping flex choices, hidden native radios,
and label focus. Each choice is a ring beside its word with a 44px target; choosing it fills the ring.
A visible outline tracks keyboard focus on the associated label. A small disc and a short label under
each question give Robodebt's score on the same variable. The result sits between two 6px rules.

## Do's and Don'ts

### Do:

- **Do** retain cool paper, serif reading, and platform sans controls on pages other than the home page.
- **Do** use the shared fluid spacing and type tokens rather than raw one-off sizes.
- **Do** draw every verdict with the scoring disc, and take the verdict from the casebook's data.
- **Do** preserve visible keyboard focus, semantic headings, reduced-motion behavior, and source links.
- **Do** distinguish evidence, interpretation, draft requirements, and self-reported results.

### Don't:

- **Don't** carry the superseded transit colors, station signs, rail, or halt clock into this homepage.
- **Don't** add decorative kickers or eyebrows above homepage headings.
- **Don't** replace ruled reading sequences with nested cards or a repeated tile grid.
- **Don't** set prose in mono, add gradient text, or introduce hard offset shadows.
- **Don't** use the disc or the circle as decoration; on this site a circle is a score or a choice.
- **Don't** bring back a serif headline with an italic second color, or a dark green evidence panel.
