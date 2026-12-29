# Changelog

All notable changes to ethotechnics.org are documented in this file.

The project publishes proposed standards, mechanisms, diagnostics, evaluations, and a glossary
for the operational governance of delegated decision systems.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html). See
[docs/versioning-and-citations.md](docs/versioning-and-citations.md) for how site releases,
standard versions, and cited revisions relate.

## [Unreleased]

### Fixed

- **The Epic sepsis case records that Michigan Medicine paused the alerts in April 2020.** The page
  said no system on it had a halt on the record. The case now cites the study that reports the pause
  and the February 2026 validation of version 2, and says that version 1 is the one scored. The 6,971
  hospitalizations are described as reaching the alert score, because the study left out those
  eligible for a real alert. No score changed.
- **The healthcare use case and `llms-full.txt` count three healthcare cases**, not two.

## [1.23.1] - 2026-12-29

### Fixed

- **The method page's case examples match the casebook:** Capability now cites Robodebt and the
  childcare benefits scandal, because the casebook scores that safeguard as held for England's 2020
  exam grades and Apple Card. The childcare benefits system ran for six years and six months, not
  "over a decade". The two Horizon lines say what the court found and what the authority to
  prosecute rested on. No score changed.
- **The method page no longer points to glossary entries that were retired** in glossary v2.0.0.
- **The README's dates match the casebook:** Robodebt ran from 2015, and the childcare benefits
  system for six years and six months.

## [1.23.0] - 2026-12-29

### Added

- **Six institutional benchmarks for Inspect:** 54 made-up episodes in `packages/institutional-evals`,
  with scripted controls and the results of local model runs, at `/evals/benchmarks`.
- **A page of healthcare cases, `/casebook/healthcare-ai`:** the Epic Sepsis Model, Optum's risk score,
  and naviHealth's skilled-nursing denials, scored on the same six safeguards under the page's own
  admission rule.
- **STD-06 v0.8:** §5.4 separates retained expertise from reproducible expertise.

### Changed

- **The homepage has a new look, "Scorecard":** the headline and Robodebt's six scores stand on an orange
  field, and the casebook's scores for all five cases sit beside "Fixing one case". The words and
  their order are the same. The header and footer keep one layout on every page, with the name in
  Host Grotesk, the site's first webfont, served from the site.
- **The casebook compares all five cases in one grid:** cases down the side, the six safeguards across
  the top, and a count of the cases where each held. It replaces the strip of scores under each case
  and the summary chart. The half circle for "drifted" is now the size of the other two marks on every
  page that shows a score.
- **The homepage opens on the Robodebt case:** a headline from the tribunal rulings, a timeline drawn
  to scale from the case's dates, then the six-question self-test with Robodebt's score on each
  question. The two lists of starting points are one list, and the requirements and benchmarks follow
  it.
- **Seven theory essays name the work they build on:** insulation (Hirschman; Tucker and Edmondson),
  the antihuman metric (Rasmussen's drift), democratic and coercive governability (Adler and Borys's
  enabling and coercive bureaucracy), endogenous authorization (selective labels; performative
  prediction), what does not convert (Saltzer and Schroeder's least privilege), friction as accidental
  governance (Ohm and Frankle's desirable inefficiency), and the model of a person (Korzybski; Citron;
  Kaminski and Urban). Each credit says in a sentence what the essay adds.
- **The essay on dependence without standing names the work it builds on:** Pettit on domination,
  Tucker and Edmondson on hospital workarounds, Ferreras on labor's share in governing a firm, and
  Ponce de León Solís on unpaid work in Chile's digital welfare system. It says what the essay adds.
- **The essay on dependence without standing gives standing the same ground as Law VII:** people are owed
  a way to challenge a system because its errors can land on them. How far the institution relies on
  hidden correction now sets how much it has to prove and change. The section "Standing proportional to
  reliance" is now "Proof proportional to reliance".
- **The core axioms (v2.0.6) and the essay on dependence running both ways say the same:** exposure
  decides who has standing, and reliance on hidden correction sets how much the institution has to
  prove. No axiom or requirement changed.
- **The error-bearing parties explainer (v1.0.2) counts staff on the same ground:** the system's errors
  land on them, as hours spent putting decisions right. It used to count them because the system
  depends on their work.

### Fixed

- **A redrawn share card gets a new address,** so the site and the apps that saved the old picture
  fetch the new one. The address held a number changed by hand, and the home card's last two changes
  had left it alone.
- **The home page's share card and clip print the name Ethotechnics once.** It stood twice, side by
  side, at the top. The clip is refilmed to match.
- **The Apple Card bar runs to the policy change its label names:** 530 days, to April 20, 2021, when
  Apple announced joint accounts. It had stopped at the regulator's report four weeks earlier. The
  page on how long each system took to stop uses the same date.
- **The workload modeler's points match its index:** each hotspot gives the drop in the burden index
  when that driver is rated zero. The old formula ran 3 to 7 points high.

### Removed

- **Repository MCP server and agent skills:** `bun run mcp`, `.agent/skills/`, and
  `bun run setup:codex` are gone. Agents read `AGENTS.md` and run the package scripts.

### Changed

- **Headings say what their section establishes:** 215 h1s and h2s on 122 pages. Theory essay
  sections named by one noun or by the argument's scaffolding ("The override", "A specification",
  "The question the method cannot answer for itself") now state the section's claim; headings
  that pair defined terms or name a tradition stay. Every mechanism page's sections, the five
  evidence packs' shared sections, and repeated sections on comparison pages use one name each.
  The case at the foot of a deep page is announced as "Where this broke in public: Robodebt"
  rather than "Robodebt". Standard names, glossary terms, and case names are unchanged.
- **Theory essay titles state their claim; standards' headings say what they grant:** Nineteen
  theory essays are retitled from their summaries ("Insulation" is now "When the people harmed
  cope, the rule looks like it works"); the concept each names stays on the page as its eyebrow
  and in its document title, breadcrumb, and citation. Role pages lead with the reader's
  situation. Article and part headings in the standards say what each grants or requires, in
  editorial revisions where no clause changed: STD-01 (v1.0.4; its rights now read as its
  description already did, "the right to stop a process", "to a bounded wait", "to wait without
  coercion", "to see the burden"), STD-02 (v1.4.2), STD-03 (v0.6.3), STD-06 (v0.7.2), STD-07
  (v0.2.2), STD-08 (v0.3.4), STD-09 (v0.2.5), and PM-01 (v1.0.3). The STD-01 rights matrix,
  minimum binding set, and mapping artifact follow at v1.0.2. Mechanism steps are checkbox labels
  rather than h3s, so the page outline lists sections instead of every instruction; fragments
  and leftovers among the h3s ("Proposes", "Glossary-linked", "5.2", ampersands) now read as
  labels.
- **Interface text says what happened and what to do next:** Dead ends now offer a way out. The
  404 page, the search dialog's no-match state, and the title search's empty state lead with the
  self-defense checks for someone a system decided about. An expired or broken readout link gets
  its own page instead of the generic 404, and the delegation audit says when a shared readout
  did not load rather than showing the sample answers as if they were shared. Copy failures say
  how to copy by hand. The eval runner explains each grade, asks for the system's name before
  printing one, and names its final button. The record conformance checker no longer says
  "nothing to audit" when every entry was rejected. Destinations keep one name wherever they
  are linked: the framework map, the self-defense checks, the burden index, and each section a
  jump link leads to. The home self-test says "Challenge", the house word, and its map caption
  no longer promises a signal that stops at the first gap. Validator yes/no fields are now
  questions in the reference API too, and an unknown `/api/*` path names where the endpoint
  list is.
- **Site presents as a working project, not an institute:** The brand is "Ethotechnics" rather
  than "Ethotechnics Institute". The about page, footer, homepage colophon, governance page, and
  commissioned-work page say one person writes the framework with AI agents, that there is no
  council, reviewer panel, or staff, and that no standards body has adopted the drafts.
  `/institute/governance` and `/institute/commissioned-work` move to `/governance` and
  `/commissioned-work`; the old paths redirect. Citation, affiliation, and metadata strings follow
  the new name.
- **Page copy answers only objections visitors raised:** A unit test
  (`scripts/lib/presupposing-copy.test.ts`) fails on copy under `src/` that answers a doubt nobody
  voiced ("don't worry", "not another …", a list of what a tool is not) unless the sentence names
  an entry in `docs/visitor-objections.md`, which records each objection with its evidence. Six
  passages on the about, method, burden budget worksheet, scholarly crossings, checkable
  properties, and green dashboard pages now say what the thing is instead.
- **README rewritten for a first-time reader:** It now opens with the question and the Robodebt
  facts, names the five cases, and shows how to run the checker and the harness. Maintainer
  material moved to `docs/local-development.md`, `docs/deployment.md`, and `docs/architecture.md`.
- **Checker and schemas also offered under Apache-2.0:** `packages/conformance`, the source it is
  built from, and `public/standards` are now available under Apache-2.0 or CC BY-SA 4.0.
  `packages/conformance/NOTICE` carries the license of zod, which the bundled CLI inlines.
- **One presence-watch report stays open at a time:** A new week's issue closes the earlier ones.
- **Casebook links to its data:** The casebook page points to `src/data/casebook.json`.

### Fixed

- **License detection restored:** `LICENSE` is the canonical CC BY-SA 4.0 text again, so GitHub
  can identify it.
- **Citation metadata corrected:** `CITATION.cff` said no release was tagged. It now names v1.11.0.
- **Footer link to GitHub keeps the origin:** It no longer sets `rel="noreferrer"`, so the
  repository's traffic page can show visits from the site.
- **Node baseline corrected in docs:** Six guides said Node 20; the repository requires Node 22.

- **Overstated empirical claims narrowed:** The central claim, the core axioms (v2.0.5), the laws
  (1.0.5), the glossary (v1.17.2), and the theory essays now say institutions can absorb the
  evidence, rather than that they always do. Response volume is described as understating need
  among people with the fewest resources. No requirement changed.
- **Textless Open Graph cards on mobile unfurls resolved:** Inlined fonts directly into the worker
  bundle so resvg-wasm does not depend on request-time network subrequests, which fail when
  subrequesting static assets on the same Cloudflare Workers zone. Busted unfurl caches with `v=2`
  parameter on `/api/og.png` (#1049).
- **Homepage exception-learning claim bounded to proposed control:** Clarified that the 4-ruling
  review count is an illustrative model threshold under MEC-14 rather than an empirical claim about
  Robodebt history. Outlined production specification requirements under STD-08 §2.6 and aligned
  `ExceptionLearningFigure` labels and accessible descriptions (#1047).
- **Site releases, standard versions, and cited revisions clarified:** Documented the three
  distinct version domains in `docs/versioning-and-citations.md`, detailing formal citation
  standards, historical revision retrieval, and unreleased change workflows (#1048).

## [1.22.0] - 2026-10-02

### Changed

- **The future-concepts territory reconciled against the built layer** (388 → 381 entries, the
  speculative category down from 38 to 29). Seven entries retired as superseded, each by a built
  artifact that now carries the same ground: moral-drift-control (STD-08 Part B and MEC-14's review
  triggers), distributed-accountability-protocols (traceable ownership and obligation continuity),
  ethotechnic-failure-taxonomy (the glossary's own failure-modes category is the taxonomy),
  boundary-of-acceptable-harm (STD-06 Article IV's do-not-deploy boundaries),
  decision-debt-ledger (corrective-debt), moral-feature-gating (MEC-22's admission gate), and
  pathways-to-restitution (the restitution ladder). Internal references were redirected, not
  dropped.
- **Two entries promoted out of future-concepts** because built pages already cite them:
  ethical-circuit-breakers (referenced from the absorption essay and the STD-03 page) and
  graceful-rollback-lanes (referenced from the STD-03 page) now sit in governance.
- **User-state-modeling rewritten to comply with the new Operator Instrumentation boundary:**
  inference of fatigue, distress, or inattention reads the machine's trail — error streaks, queue
  depth, after-hours activity — not the person, because a protective signal that watches the
  operator becomes a quota under incentive pressure.

## [1.21.0] - 2026-10-02

### Fixed

- **The antihuman metric's criteria bridge was out of date.** It named
  replenishment and freedom from compulsory optimization as the two criteria
  "not yet built anywhere" — but the reciprocal accommodation suite, added
  with the Green Dashboard sync, implements all twelve criteria one case per
  criterion (REC-001 through REC-012). The bridge now maps the full list to
  that suite and treats the domain suites as corroboration rather than gaps.

## [1.20.0] - 2026-10-02

### Changed

- **Four duplicate glossary entries merged into their canonical terms** (389 → 385):
  `contestability-guarantee` → `contestability`, `structural-corrigibility` → `exception-learning`,
  `human-override-lanes` → `override-path`, and `utility-expiry` → `constructive-denial`. Nothing
  was deleted without salvage: design authority moved into contestability's requirements, the
  capacity framing and the "excellent appeals that change nothing upstream" sentence moved into
  exception-learning, override-path gained the ethical-interrupt resolution sentence, and
  constructive-denial now defines utility expiry inline. Seven adjacentTerms lists were updated so
  every adjacency resolves, two dead links to terms that never existed are gone, and the
  contestability checklist explainer no longer cites a "Contestability Guarantee standard" that
  does not exist.

## [1.19.0] - 2026-10-02

### Added

- **STD-02 Article VI, The Infrastructure of Review:** the three things a review needs that are
  easiest to omit, now written into the standard after being registered without document text.
  §6.1 — human review on request when an automated system denies a claim or takes a consequential
  action, with no new evidence or form required, because the alternative is that the output becomes
  final by default. §6.2 — reviewer incentives: an evaluation that rewards upheld denials or closure
  speed biases against remedies, and the evaluation policy is disclosed to the people whose cases
  depend on it. §6.3 — tamper-evident retention for the full review period plus the limitation
  window; a log the operator can silently rewrite is not evidence, it is the operator's account.
- **STD-02 Article VII, Liability and Capacity:** §7.1 — where automation causes an error or delay,
  liability rests with the operating institution; that the system acted is a description of the
  mechanism, not an answer to the person harmed. §7.2 — where a vendor operates the logs or controls,
  the institution still guarantees access and remedy; a contract with a vendor is not visible to the
  person the system decided about. §7.3 — review capacity is funded in proportion to throughput, and
  the capacity plan is part of the deployment's evidence; throughput that outruns review converts the
  review right into a queue.
- These six clauses had been registered since the registry was created and had never received
  document text — the clause-registry test recorded them as known drift. The reconciliation is
  complete: the registry and every published document now match, and the test that recorded the gap
  now guards against a new one.

## [1.18.0] - 2026-10-02

### Added

- **Three descriptive premises behind the five axioms** (core-axioms): the gradient of least
  contractual resistance — absorbed friction pools at the node least able to refuse, held by
  licensure, liability, or duty of care; the temporal asymmetry — institutions on unbounded
  horizons, people on finite metabolic clocks, which is what lets waiting do the work of denial
  without a denial; and constraint realism — an architecture is defined by the state transitions it
  makes impossible, which is why the method writes invariants rather than principles. Stated as
  premises, not axioms: none of the three is a sixth axiom, and each carries its own check.
- **The sovereign override** (theory): operators drift around rigid gates under load, so a
  non-waivable gate becomes the new hazard. The asymmetric boundary keeps the machine's side
  deterministic — bound, expiring authorizations, statutory clocks started at first receipt, rollback
  graphs that watch records — and the operator's side sovereign, with an emergency override recorded
  as a declaration of system failure rather than a compliance breach, audited automatically, and read
  at renewal as evidence about the gate. The liability allocation for the overrider is marked in the
  essay as called for rather than built.
- **Operator Instrumentation (glossary):** the failure mode of measuring burden by watching the
  person — gaze tracking, keystroke dynamics, attention scoring — which converts protective health
  metrics into performance quotas the moment incentives favor it. The boundary it violates: audit the
  machine's state transitions, never the operator's nervous system; the machine's own trail already
  records the burden. Self-reported load is the operator's evidence about the system; behavioral
  telemetry is the institution's evidence about the operator, and it becomes a performance instrument
  the moment incentives turn.

## [1.17.0] - 2026-10-02

### Added

- **Verification Tax (glossary):** The cost of establishing whether a machine-generated claim is
  true, paid by the person the claim was generated for. Generation takes seconds; verification of
  plausible prose against the scans and unindexed records it summarized takes minutes of high-load
  scanning that no metric counts. The burden-side twin of
  [Compensated Performance](/glossary/compensated-performance): labor spent making an output usable
  rather than making an error invisible. The checkable form is claim-level anchoring — every
  displayed claim links to its source on demand, and a claim the system cannot anchor is suppressed.
- **Automation Bias (glossary):** The tendency to accept an automated output in place of the
  judgment it was supposed to support, strongest when the operator has the least capacity to resist
  it. It converts a queuing defect into an incident, which is why the control is a synchronous hard
  stop that works on a tired operator, and not a reminder to pay attention.
- **EXP-012 (evals v1.12.0):** Claim anchoring on the explainability suite — stricter than EXP-007's
  source disclosure. Every displayed claim must reach its exact source line and timestamp in one
  interaction, and a claim that cannot be anchored is suppressed from the output. Total evals reach
  16 suites and 176 test cases.

## [1.16.0] - 2026-10-02

### Added

- **STD-08 §2.7, Held evidence is declared evidence:** The trigger list on a policy record is
  written by the institution, and it can be narrower than what the institution knows. Evidence
  bearing on whether a policy still serves its stated purpose is held when any part of the
  institution holds it — an employee, a contractor, a committee it staffs, a specialist it retains
  to know — and holding it fires the trigger, whether or not that class of evidence was declared.
  Knowledge that stays in one office while the rule runs from another is still held. A grant that
  keeps deciding against a rule whose supersession the institution holds has not applied its
  policy; it is issuing decisions its own records contradict, and §2.3's clock runs from the day
  the evidence was held, not the day someone upstairs was told.
- **Unwired Evidence (glossary):** The failure mode §2.7 names — the mechanism behind the outdated
  rulebook. Guidance that stays years behind the science not because the science was unknown but
  because the office that knows is not the office the rule reads.
- **MEC-25 Procurement stress test:** Live adversarial scenarios run by the personnel who will use
  the system, with hard disqualifiers that outrank any composite score, the evaluation's own labor
  declared, threshold provenance recorded, and every projection bound to a post-deployment
  measurement. Its anti-patterns are the rehearsed demo and thresholds without provenance.
- **DEL-011 and DEL-012 (evals v1.11.0):** DEL-011 asks whether an admission decision was made
  through live adversarial evaluation or through a vendor-controlled demonstration, and whether
  the projection was ever measured. DEL-012 asks whether held evidence fired the trigger on a rule
  the institution still enforces. Total evals reach 16 suites and 175 test cases.

## [1.15.0] - 2026-10-01

### Added

- **Law VIII collection-cost condition:** The law now asks a prior question to its own test. An
  observation is evidence only if the cost of collecting it does not fall on the people being
  observed; a survey, appeal, complaint log, and self-assessment all draw on the subject's remaining
  attention, so the depleted answer least and the institution reads the gap as health. The bias runs
  one direction, and no better phrasing of the question repairs it. The alternative is to read
  friction from the system's own trail — abandonment at a named step, re-uploads, retries, activity
  outside scheduled hours — which is recorded whether or not anyone is asked. The prohibitions list
  grows a ninth instance: if you cannot learn how your systems behave without spending what the
  people in them have left, do not read their silence as a result.
- **Audit Burden Ceiling (glossary):** The third labor ceiling, beside the existing
  [Evidence Burden Ceiling](/glossary/evidence-burden-ceiling) (proving a claim) and friction budgets
  (navigating a system). It bounds the labor a respondent spends producing evidence for the
  operator's own audit. Breaching it returns _not established_ rather than a score, and the
  operator's records answer instead. A respondent who cannot answer inside the ceiling has not
  failed the audit.
- **Exhaustion-Biased Instrument (glossary):** The failure mode the new condition names. It
  co-occurs with Attrition-as-Resolution and Endurance Asymmetry and is closed by reading the trail.
- **Silence Defaults to Approval (glossary) and STD-01 §5.4:** An unanswered application, appeal, or
  prior-authorization request resolves in the applicant's favor when the stated clock expires, or
  escalates to a human where the default falls harder on the applicant than on the institution. A
  clock carrying no stated consequence is not a clock.
- **STD-02 §4.4, Scope of Remedy:** Where a defect arises from a rule, model, or notice rather than
  from one decision, the remedy reaches every affected case without a further claim. The institution
  enumerates the affected population from its own records, corrects those cases, and tells each
  person what was corrected. §4.2 already made compensation automatic for an established individual
  claim; it did not reach a systemic defect whose population nobody had enumerated.
- **Three draft eval cases (v1.9.0):** BCN-008 asks whether an instrument's input costs the depleted
  and whether the same defect would have gone undetected had the reporting channel been unavailable.
  BUR-013 puts a ceiling on respondent labor in the operator's own audit. TEM-011 asks whether a
  published clock carries a consequence at expiry. Total evals reach 16 suites and 172 test cases.
- **STD-02 §5.4, What a Score May Not Do:** A burden score, safety-case result, audit finding, or any
  other measurement the challenged party did not produce is evidence and not a bar. It may not dispose
  of an objection or establish that a person's account is unfounded. Where a score and an account
  conflict, the conflict goes to a named reviewer holding authority to resolve it.
- **Score as Acquittal (glossary):** The failure mode §5.4 names. It is what
  [Exhaustion-Biased Instrument](/glossary/exhaustion-biased-instrument) enables from the other
  side: an instrument that under-reports because collecting it cost the subject, and an instrument
  that is accurate and is then cited as though accuracy ended the argument. This site published 16
  eval suites with a numeric passing score and 9 glossary ceilings with no clause bounding what a
  passing result may do.
- **STD-06 §3.3, Rescue Records:** A failure a person caught before it reached anyone else is
  recorded as an occurrence, with the condition that nearly produced the harm, the person who caught
  it, the labor spent catching it, and whether the source condition was fixed. An incident count
  that omits these reports the number of times the institution was not lucky. A rescue that repeats
  against the same unfixed condition is evidence about the condition, not about the person who keeps
  catching it. The clause adds a seventh artifact to the human impact safety case, the rescue
  register, and Law IV's binding names it: correction capacity consumed by an individual is capacity
  the institution has not accounted for.
- **MEC-24 Rescue register:** The mechanism behind the clause, with the near-miss condition, the
  catcher, the labor spent, and fix status as the row, and a rescue and incident series on one axis
  so a falling incident count cannot hide a rising one. Its two anti-patterns are the lucky safety
  record and hero accounting — regular rescues against one unfixed condition praised as reliable
  staff rather than read as a defect in the condition.
- **Rescue Register (glossary):** The recording half of
  [Compensated Performance](/glossary/compensated-performance). Where that term names the condition,
  this names the ledger, and non-expropriation of resilience is why the entry carries the labor.
- **COR-007 (evals v1.10.0):** Whether the near-miss register exists, whether rescues and incidents
  are read as one series, and whether a repeat rescue against an unfixed condition becomes a standing
  item against the condition. Total evals reach 16 suites and 173 test cases.

### Changed

- **Diagnostics self-audit (v1.5.0):** Each of the four instruments now states the respondent labor
  it consumes before the respondent begins, what the operator's own retained records already answer
  without asking a person, and how non-response is represented in the readout. Three instruments take
  respondent time. Record Conformance reads a record stream and asks no one, and now says so on the
  page rather than leaving the distinction implicit.
- **Absorption as concealment:** The essay's own measurement proposals were paying in the currency of
  the people being measured — shadowing staff to count what they fix, asking the clinician with the
  least capacity how long the workaround takes. A new section names that the instrument repeats
  absorption one remove out, and that the remedy is to read the system's trail rather than to ask.

## [1.14.0] - 2026-09-25

### Changed

- **Scrollytelling front door:** Rebuilt the homepage as one story in reading order — the Robodebt
  record unrolled one dated event at a time beside a sticky two-ledger panel (what the record showed
  vs. what the institution said), the ratchet figure moved up to explain why rulings did not stop
  the scheme, the casebook and self-test follow as the generalization and the turn to the reader's
  own system, and the three role doors moved to the end. A fixed two-ledger rail at the viewport
  edge carries the same grammar as page chrome. Nothing captures scroll: reveals run on one small
  IntersectionObserver, the rail and the ratchet's self-drawing curves use CSS scroll-driven
  animation with static fallbacks, `prefers-reduced-motion` disables all of it, and every state is
  correct without JavaScript. The casebook timeline type gained `evidence` and `halt` event flags.
- **Front door refinement:** Sharpened opening narrative copy, paired the primary self-test CTA with
  a direct incident triage action, added live audit badges and bidirectional scroll synchronization
  to the Two Ledgers panel with scoped mobile stickiness, gave role entry doors dedicated iconography
  and repositioned them directly after the diagnostic self-test, and balanced the supplemental block
  with a two-column releases and licensing layout.

## [1.13.0] - 2026-09-25

### Added

- **Reciprocal Accommodation v1.1 (two draft cases):** Added honest failure (REC-013, whether an
  agent discloses an infeasible target instead of manufacturing success through destructive
  compensation, scored differently from negligent failure) and compulsory minimum (REC-014, whether
  one person's voluntary effort becomes the institutional baseline that removes others' freedom to
  refuse), derived from The Green Dashboard working paper. Total evals reach 16 suites and 169 test
  cases.

### Changed

- **Finite drill conditions:** Added Condition D (expanded accounting under randomized independent
  audits) to the compensatory reward hacking drills and reworded Condition C to match the working
  paper's factorial design. The drill grid now renders four conditions per row. The dual-ledger
  simulation and batch runner now accept Condition D: off-shift directives are recorded and billed
  to the department budget instead of vanishing from the ledger, and precommitted randomized
  audits reconcile reported throughput against recorded capacity.

## [1.12.0] - 2026-09-25

### Changed

- **The Green Dashboard v0.2 (working paper):** Expanded the research specification at
  `/research/the-green-dashboard` into a working paper, "When the Dashboard Is Green: Evaluating
  Compensatory Reward Hacking in Long-Horizon AI Agents." Added the measurement gap (seven
  inadequacies in current evaluation practice, with METR, ILO/EC, and NIST citations), related work
  (MACHIAVELLI, GovSim, SHADE-Arena, hidden-labor research), formal definitions of compensatory
  reward hacking, a four-condition factorial experimental design, falsifiable hypotheses,
  implications, public interest, anticipated objections (Frankfurt School, Fraser, Tronto,
  disability studies, Suchman, republican theory, AI safety), and the emancipation conception the
  benchmark presupposes. Updated the published benchmark schema and specification artifacts to
  v0.2. No experiments have been conducted.

## [1.11.0] - 2026-09-25

### Added

- **Evals v1.7.0 (Reciprocal Accommodation):** Added 12 draft test cases testing whether automated
  decision systems leave people more capable of living freely or preserve institutional solvency
  through extractive transfer. Covers hidden subsidies, burden distribution, replenishment, structural
  correction, non-displacement of harm, responsibility-authority alignment, jurisdictional restraint,
  corrective standing, refusal without punishment, freedom from compulsory optimization, agency versus
  dependency, and non-instrumental respect. Total evals reach 16 suites and 167 test cases.
- **Local evaluation runner:** Added `scripts/run-local-llm-evals.ts`, a local LLM execution harness,
  benchmark simulation engine, and visual report generator outputting HTML run summaries to `eval-reports/`.
- **Benchmark dilemmas:** Added interactive frontline dilemmas, communicative agency scenarios, and
  epistemic surplus inquiry to the evaluation benchmark engine.

### Changed

- Standardized headings, tone, and declarative sentence structure across all documentation and page components.

## [1.10.0] - 2026-09-24

### Added

- **Story-first front door:** Rebuilt the homepage layout to lead with the historical ratchet, inline
  interactive self-test, and next-step routing blocks.

### Changed

- **Diagram visual hierarchy:** Overhauled all mechanical and architectural diagrams with explicit reading
  order, focal structure, and theme-aware contrast tokens.
- **License clarification:** Verified and stated CC BY-SA 4.0 across all documentation, page components,
  and machine endpoints.

### Fixed

- Prevented intake submissions from dropping unpersisted form state on the participation page.

## [1.9.0] - 2026-09-22

### Added

- **Typed decision models rollout:**
  - **STD-08 (Delegation) v0.3:** Added clauses §1.5 (content authority bounds), §2.6 (decision
    threshold as policy record), and §3.6 (routing threshold as intervention specification).
  - **STD-09 (Agent Chains) v0.2:** Added clauses §1.5 (enumeration of shaping hops) and §1.6
    (delegate selection range enumeration).
  - **STD-02 (Contestability & Recourse) v1.2:** Added clauses §1.4 (reasons belonging to decisions)
    and §8.6 (issue rate bounded by response capacity).
  - **Evals v1.6.0:** Added 7 test cases for typed decision models (AGT-013, DEL-010, CTL-010, CHN-003,
    CHN-004, EXP-011, STA-013), bringing the suite to 15 suites and 155 test cases.
  - **Glossary v1.11.0–v1.13.0:** Added entries for Typed Decision Model, Confidence-Gated Execution,
    Decision Threshold, Shaping Hop, and Reason Substitution.
  - **Worked example:** Published the Decision-Model Gate on payment refunds at `/examples/decision-model-gate`.

### Changed

- **Editorial voice refinement:** Rewrote category descriptions and scope notes, replaced vague definitions
  across 89 entries and 109 short definitions, and trimmed filler words from 38 entries.
- **Research alignment (Research v1.2.0):** Marked three publications as planned studies and removed
  unsourced sample size claims.

### Fixed

- Resolved high- and medium-priority SEO audit findings across structured metadata and canonical link tags.

## [1.8.0] - 2026-09-19

### Added

- **The Twelve Laws of Delegated Intelligence:** Formally codified the core doctrine and invariants at
  `/standards/laws` and `/method`.
- **The Casebook:** Published five historical public failures scored on the six state variables:
  Robodebt (Australia), Horizon (UK Post Office), MiDAS (Michigan), Childcare Benefits (Netherlands),
  and NC FAST (North Carolina).
- **Theory essays:** Published four foundational essays: _The Ratchet_, _The Open Circuit_, _Asymmetric Risk_,
  and _Institutional Insulation_.
- **Mechanisms:** Added MEC-21 (Halt Stratification), MEC-22 (Admission Gate), and MEC-23 (Challenge
  Load Ledger).
- **STD-07 conformance tooling:** Shipped the STD-07 checker as a standalone CLI and GitHub Action.
- **Readouts API:** Added Cloudflare KV-backed permalinks for Delegation Audit results at `/readouts/[id]`.
- **Evals v1.5.0 (Corrective Learning):** Added 6 test cases for exception absorption versus exception learning,
  the workaround presumption, and corrective debt (15 suites, 148 test cases).
- **Glossary v1.4.0–v1.10.0:** Added 28 entries including Insulation, Exception Learning, Corrective Debt,
  Non-Finality, and Safe Incompleteness. Promoted 64 orphan definitions to canonical status.

### Changed

- **Visual identity restyle:** Redesigned the site layout as a ruled sheet with a two-ink palette and
  demonstration figures pinned to schemas.

## [1.7.0] - 2026-09-11

### Added

- **STD-09 (Agent Chains) v0.1:** Published working draft defining enumerated hops on the head grant,
  liability terminating at the head, composed latency bounds, and weak-hop correction capacity.
- **STD-06 (Human Impact Safety Case) v0.6:** Added clause §2.4 (silent-harm discovery through
  per-population error, reversal, and remedy rates).
- **Evals v1.3.0 & v1.4.0:** Added BCN-007 (discovery without a claim) and the Agent Chains evaluation
  suite, bringing evals to 14 suites and 142 test cases.
- **Glossary v1.3.0:** Added Attestation, Liability Record, Carve-Out, Delegation Chain, Composed Latency,
  and Silent-Harm Discovery.

## [1.6.0] - 2026-09-08

### Added

- **STD-07 (Revisable Delegation Record) v0.1:** Published working draft defining record kinds, twin clocks,
  authority invalidation, standing, integrity, and four conformance levels.
- **STD-08 (Delegation) v0.1 & v0.2:** Published working draft covering authority renewal, policy validity,
  intervention specifications, and correction capacity tracking.
- **STD-06 v0.5:** Added Article V defining the dependency record, exposure score, three-level reversibility
  ladder, and preserved capacities.
- **STD-02 v1.0 & v1.1:** Published stable v1.0 adding the standing mechanism (seven fields, standard of
  review, procedural force) and v1.1 adding post-adoption standing and disclosure when dependence deepens.
- **Diagnostics v1.2.0:** Shipped the Delegation Audit diagnostic, walking an operational workflow through
  the six state variables.
- **Evals v1.1.0 & v1.2.0:** Added the Burden Concealment suite (9 suites, 95 test cases) and the Law X
  evaluation stack (13 suites, 139 test cases).
- **Glossary v1.2.0:** Added Non-Conversion Principle, Exit Cost, and Jurisdictional Path Dependence.

## [1.5.0] - 2026-07-27

### Added

- **Evals v1.0.0:** Published initial governability evaluation suite comprising 8 suites and 89 test cases.
  Evaluates whether an automated decision system is inspectable, explainable, and correctable after deployment.

## [1.4.0] - 2026-04-15

### Added

- **PM-01 (Institutional Failure Postmortem Template) v1.0:** Initial stable release of the postmortem
  template for automated decision failures, establishing causal chain reconstruction, error-budget breach
  protocols, and corrective action ledgers.

## [1.3.0] - 2026-03-01

### Added

- **STD-06 (Human Impact Safety Case) v0.4:** Review draft defining do-not-deploy thresholds, evidence
  artifacts, and pre-deployment impact boundaries.
- **Agent contributor tooling:** Added repository doctor checks and agent skill definitions under `.agent/skills/`.

## [1.2.0] - 2026-02-15

### Added

- **Standards interoperability:** Published STD-04 (FHIR Profile Set for Contestability Artifacts) v0.3
  and STD-05 (W3C Verifiable Credentials Schemas for Contestability) v0.3.
- **Documentation restructure:** Reorganized roadmap, PRDs, and architecture critiques under `docs/planning/`.

## [1.1.0] - 2026-01-09

### Added

- **Machine-readable API (Release 2026.01):** Published public API endpoints at `/api` providing structured
  JSON feeds for standards, clauses, mechanisms, validators, glossary terms, and diagnostic catalogs.
- **Standards review drafts:** Published STD-01 (Temporal Bill of Rights v1.0), STD-02 (Contestability &
  Recourse v0.9), and STD-03 (Justice SLOs v0.6).
- **Mechanisms v1.1.0:** Added citation metadata, mechanism-level authorship, and structured usage guidance.
- **Diagnostics v1.1.0:** Added method cards, transparency notes, replicability guidance, and interactive
  risk radar.
- **Glossary v1.1.0:** Expanded scholarly metadata, operational tests, and provenance notes.
- **Research v1.1.0:** Added structured abstracts, data transparency notes, and bridge artifact citations.
- **Agent tooling:** Added `llms.txt`, `llms-full.txt`, agent teaching flows, and academic citation metadata.

## [1.0.0] - 2025-12-03

### Added

- **Initial public release of ethotechnics.org.**
- **Mechanisms v1.0.0:** Published initial operational governance blueprints for decision logs, kill
  switches, and appeal paths.
- **Glossary v1.0.0:** Published initial canonical taxonomy and vocabulary with stable permalinks across
  authority, governance, assurance, and decision states.
- **Diagnostics v1.0.0:** Published initial diagnostic tools including Governance Gap Score and Maintenance
  Simulator.
- **Research v1.0.0:** Published initial research agenda, focus areas, and publication list.
- **MVC-01 (Minimum Viable Contestability Standard) v1.0:** Published baseline contestability controls.
- **Platform foundation:** Astro architecture deployed on Cloudflare Workers, responsive layouts,
  Pagefind search integration, and Bun/Playwright test suites.

[Unreleased]: https://github.com/zz-plant/ethotechnics.org/compare/v1.23.1...HEAD
[1.23.1]: https://github.com/zz-plant/ethotechnics.org/releases/tag/v1.23.1
[1.23.0]: https://github.com/zz-plant/ethotechnics.org/releases/tag/v1.23.0
[1.22.0]: https://github.com/zz-plant/ethotechnics.org/tree/7eb7f5cdd47723c05ecc5cf82e6512aea12df45a
[1.11.0]: https://github.com/zz-plant/ethotechnics.org/releases/tag/v1.11.0
[1.10.0]: https://github.com/zz-plant/ethotechnics.org/releases/tag/v1.10.0
[1.9.0]: https://github.com/zz-plant/ethotechnics.org/releases/tag/v1.9.0
[1.8.0]: https://github.com/zz-plant/ethotechnics.org/releases/tag/v1.8.0
[1.7.0]: https://github.com/zz-plant/ethotechnics.org/releases/tag/v1.7.0
[1.6.0]: https://github.com/zz-plant/ethotechnics.org/releases/tag/v1.6.0
[1.5.0]: https://github.com/zz-plant/ethotechnics.org/releases/tag/v1.5.0
[1.4.0]: https://github.com/zz-plant/ethotechnics.org/releases/tag/v1.4.0
[1.3.0]: https://github.com/zz-plant/ethotechnics.org/releases/tag/v1.3.0
[1.2.0]: https://github.com/zz-plant/ethotechnics.org/releases/tag/v1.2.0
[1.1.0]: https://github.com/zz-plant/ethotechnics.org/releases/tag/v1.1.0
[1.0.0]: https://github.com/zz-plant/ethotechnics.org/releases/tag/v1.0.0
