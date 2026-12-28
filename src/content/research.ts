import type {
  AnchorLink,
  GlossaryLinked,
  PageWithPermalink,
  PublicationMetadata,
  PublishedContent,
} from "./types";

export type AgendaItem = GlossaryLinked & {
  title: string;
  timeframe: string;
  goals: string[];
};

export type FocusArea = GlossaryLinked & {
  slug: string;
  title: string;
  description: string;
  questions: string[];
};

export type Publication = GlossaryLinked & {
  title: string;
  type: "protocol" | "report" | "deck";
  summary: string;
  tags: string[];
  href: string;
  ctaLabel: string;
  // "planned" means no study has been run and nothing below is a result.
  status: "planned" | "published";
  structuredAbstract: {
    question: string;
    method: string;
    sample: string;
    findings: string;
    limitations: string;
  };
  datasets: string[];
  ethicsNotes: string[];
};

export type ResearchContent = PageWithPermalink &
  PublishedContent & {
    publication: PublicationMetadata;
    anchorLinks: AnchorLink[];
    standardsTimeline: {
      period: string;
      title: string;
      summary: string;
      standardRef: string;
      href: string;
    }[];
    orientationCards: {
      title: string;
      description: string;
      tags: string[];
    }[];
    bridgeArtifacts: {
      slug: string;
      title: string;
      type: string;
      summary: string;
      tags: string[];
      href: string;
    }[];
    agenda: AgendaItem[];
    focusAreas: FocusArea[];
    publications: Publication[];
    lastUpdated: string;
    updateCadence: string;
  };

export const researchContent: ResearchContent = {
  pageTitle: "Research on automated decisions and correction — Ethotechnics",
  pageDescription:
    "Five public failures, each established by a court, an inquiry, or a regulator, scored on six safeguards by this project. A draft protocol and the theory.",
  permalink: "/research",
  published: "2025-12-03T00:00:00Z",
  updated: "2026-11-08T00:00:00Z",
  publication: {
    authors: [
      {
        name: "Kanav Jain",
        affiliation: "Ethotechnics",
        email: "hello@ethotechnics.org",
      },
    ],
    contact: "hello@ethotechnics.org",
    published: "2025-12-03T00:00:00Z",
    updated: "2026-11-08T00:00:00Z",
    version: "v1.7.0",
    doi: "Pending Zenodo deposit",
    archiveUrl:
      "https://web.archive.org/web/*/https://ethotechnics.org/research",
    changelog: [
      {
        version: "v1.7.0",
        date: "2026-11-08",
        summary:
          "Added the automation open question and the radiology fallback protocol. Moved the Green Dashboard into planned work and aligned its version and unrun status. Moved the frontier doctrine scan out of the results and labelled it a preliminary worksheet. Led the page with the casebook denominator and selection rule.",
      },
      {
        version: "v1.6.1",
        date: "2026-10-06",
        summary:
          "Rewrote the results cards, the bridge artifact summaries, and the working paper summary in plain words. The doctrine scan card now names the laws the labs cover and the ones they do not. The Crumple Zone and kanav.net entries now describe what those pages contain.",
      },
      {
        version: "v1.6.0",
        date: "2026-10-03",
        summary:
          "Added the Scholarly crossings research note as a bridge artifact: what the framework supplies to adjacent scholarship, to governance mechanisms it does not replace, and to its strongest counterpositions.",
      },
      {
        version: "v1.5.0",
        date: "2026-10-01",
        summary:
          "Rewrote the agenda and focus areas around standing, correction, and the cost of correction. Retired the separate agenda page, the CH-01 program page, a planned consent protocol, and a workshop deck that did not exist.",
      },
      {
        version: "v1.4.0",
        date: "2026-10-01",
        summary:
          "Opened the page with the research question and what the research has produced: the casebook standing result, the frontier doctrine scan, the working paper, and the theory.",
      },
      {
        version: "v1.3.0",
        date: "2026-09-25",
        summary:
          "Revised The Green Dashboard from specification v0.1 to working paper v0.2: added related work, formal definitions, a four-condition factorial design, and falsifiable hypotheses.",
      },
      {
        version: "v1.2.0",
        date: "2026-09-22",
        summary:
          "Marked the three publications as planned studies. Removed sample sizes, findings, and timeline entries that no published data supported, and four bridge artifacts that were never published.",
      },
      {
        version: "v1.1.0",
        date: "2026-01-09",
        summary:
          "Added structured abstracts, data transparency notes, and bridge artifact citations.",
      },
      {
        version: "v1.0.0",
        date: "2025-12-03",
        summary: "Initial research agenda and publication list.",
      },
    ],
    license: {
      label: "CC BY-SA 4.0",
      href: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
    attribution:
      "Credit the Ethotechnics, include the page title and version, and link to the canonical permalink.",
  },
  lastUpdated: "2026-10-06T00:00:00Z",
  updateCadence:
    "Each change is dated in the changelog at the foot of the page.",
  anchorLinks: [
    { href: "#results", label: "What the research has produced" },
    { href: "#orientation", label: "How the work is run" },
    { href: "#bridge-artifacts", label: "Research notes and citable essays" },
    { href: "#standards-timeline", label: "Standards milestones" },
    { href: "#agenda", label: "Open questions" },
    { href: "#publications", label: "Planned studies and working materials" },
  ],
  standardsTimeline: [
    {
      period: "2026 Q1",
      title: "STD-01 public draft",
      summary:
        "v1.0 was released for public review. It stays a draft until it has two independent implementation reports and a decision recorded in its version history.",
      standardRef: "STD-01",
      href: "/standards/std-01-temporal-rights",
    },
    {
      period: "2026 Q3",
      title: "Typed decision model clauses",
      summary:
        "A review of typed decision models, which return a fixed answer type with a probability per option, led to three STD-08 clauses. Text a system reads cannot grant it permission. A confidence cut-off is a policy with its own record. The threshold that decides which cases reach a person is part of the written terms of that person's oversight.",
      standardRef: "STD-08",
      href: "/standards/std-08-delegation",
    },
  ],
  orientationCards: [
    {
      title: "Questions before findings",
      description:
        "Each focus area states the questions it is trying to answer. A finding is published only with the method and data behind it.",
      tags: ["Open questions", "Stated methods", "Data with findings"],
    },
    {
      title: "Terms link to the glossary",
      description:
        "Agenda items, focus areas, and publications link to the glossary terms they use, so a reader can check each definition.",
      tags: ["Glossary-linked", "Shared vocabulary"],
    },
    {
      title: "Research into standards",
      description:
        "Research that changes a requirement lands as a dated clause in a standard, recorded in that standard's publication history.",
      tags: ["Standards", "Dated clauses", "Publication history"],
    },
  ],
  bridgeArtifacts: [
    {
      slug: "scholarly-crossings",
      title: "How this relates to existing research (Oct 2026)",
      type: "Dated research note",
      summary:
        "Nine pairings that match a scholar's concept to the instrument here that measures it, eight mechanisms the framework does not replace with the question each leaves unasked, and five counterpositions with the empirical question that would settle each. Six worked examples follow.",
      tags: ["positioning", "instruments", "counterpositions"],
      href: "/research/scholarly-crossings",
    },
    {
      slug: "frontier-doctrine-scan",
      title:
        "What major AI labs promise on paper (Sep 2026, preliminary worksheet)",
      type: "Dated preliminary worksheet",
      summary:
        "A dated worksheet, not a result: ten labs’ public doctrine scored 0 to 4 against the twelve laws. It measures what the documents say, not what the labs do, and no score has a per-source trail yet.",
      tags: ["doctrine", "laws", "frontier"],
      href: "/research/frontier-doctrine-scan",
    },
    {
      slug: "fast-harm-slow-repair",
      title: "Fast Harm, Slow Repair (quantitative instrument)",
      type: "Diagnostic instrument",
      summary:
        "Ethotechnics’ quantitative diagnostic for error propagation and repair latency in healthcare AI workflows. It tests whether a contradicted record propagates correction across dependent notes and actions without pushing investigation onto the affected person.",
      tags: ["healthcare", "repair-latency", "instrument"],
      href: "https://github.com/zz-plant/fast-harm-slow-repair",
    },
    {
      slug: "theory-essays",
      title: "Theory essays",
      type: "Essay series",
      summary:
        "The essays that argue for the laws, most of them on why the evidence that a system is wrong fails to reach the rule that produced it. The essays on insulation and exception learning are good places to start.",
      tags: ["theory", "laws", "doctrine"],
      href: "/research/theory",
    },
    {
      slug: "diagnostic-archive",
      title: "The Crumple Zone",
      type: "Essay archive",
      summary:
        "Essays on what happens when an institution's system is wrong and the people it decides about cannot get it corrected. Several draw on casebook cases: Robodebt, Post Office Horizon, and the Dutch childcare benefits scandal.",
      tags: ["essays", "cases", "correction"],
      href: "https://thecrumple.zone",
    },
    {
      slug: "empirical-program",
      title: "Empirical evaluation program (kanav.net)",
      type: "Research program",
      summary:
        "A related research page on the human effort that keeps an institution's reported performance up. It splits observed performance into what the design delivers and what people make up, reports field observations, and sets out how the hypothesis would be tested.",
      tags: ["evaluation", "decomposition", "empirical"],
      href: "https://kanav.net/research/",
    },
  ],
  agenda: [
    {
      title: "Does an upheld challenge change the rule?",
      timeframe: "Open question",
      goals: [
        "Record, for each casebook case, what changed after the failure: one case, the process, or the rule.",
        "Find systems that publish how many challenges they uphold, and check whether any rule changed after them.",
        "Test whether the corrective learning evaluations, which ask whether an institution changed after a failure, can be scored from public records alone.",
      ],
      glossaryRefs: ["exception-learning"],
    },
    {
      title: "Who pays for correction?",
      timeframe: "Open question",
      goals: [
        "Measure the time a person spends proving an automated decision wrong, using the time cost that STD-01, the draft standard on people's time, asks operators to publish.",
        "Set an institution's efficiency figures beside the correction work its system moves onto claimants, staff, and clinicians.",
        "Find where, if anywhere, that work appears in a public budget.",
      ],
      glossaryRefs: ["user-burden-ratio", "compensated-performance"],
    },
    {
      title: "What can people still do after years of automation?",
      timeframe: "Open question",
      goals: [
        "Ask the two-sided empirical question: when do new tools expand ordinary freedom and reliable service, and when do they raise mandatory burdens on individuals?",
        "Measure task performance as accuracy and reliability on expert-adjudicated cases.",
        "Measure governability as whether a challenge can halt or reverse a decision.",
        "Measure long-term effects as independent clinical judgment, the availability of a fallback, and who can change the workflow.",
      ],
      glossaryRefs: [
        "decision-object",
        "automation-ratchet",
        "dependency-state",
      ],
    },
  ],
  focusAreas: [
    {
      slug: "standing",
      title: "Standing",
      description:
        "Who can make a running system answer: a challenge route, a date by which it must be answered, and someone who can force a halt.",
      questions: [
        "Which public systems give the person they decide about a challenge that must be answered by a date?",
        "When a challenge is upheld, who besides that person learns of it?",
      ],
      glossaryRefs: ["corrective-standing"],
    },
    {
      slug: "correction",
      title: "Correction",
      description:
        "Whether an upheld challenge reaches the rule that produced the decision, and how long that takes.",
      questions: [
        "How long after the first upheld challenge did each casebook rule change?",
        "What record would show that a rule changed because of a challenge?",
      ],
      glossaryRefs: ["exception-learning", "correction-capacity"],
    },
    {
      slug: "burden",
      title: "Burden",
      description:
        "Who does the work of correcting the system, and whether the institution counts that work as a cost.",
      questions: [
        "How much time does a successful challenge cost the person who brings it?",
        "Which efficiency figures leave that time out?",
      ],
      glossaryRefs: ["user-burden-ratio"],
    },
  ],
  publications: [
    {
      title: "Radiology fallback protocol",
      type: "protocol",
      status: "planned",
      summary:
        "Draft protocol, study pending. An offline chest-radiograph task compares two practice orders on unaided reading skill. A separate drill records who can halt or reverse a decision.",
      tags: ["evaluations", "radiology", "automation", "fallback"],
      glossaryRefs: [
        "decision-object",
        "automation-ratchet",
        "dependency-state",
      ],
      href: "/research/radiology-fallback-protocol",
      ctaLabel: "Read the draft protocol",
      structuredAbstract: {
        question:
          "Does the order of AI-assisted and unaided practice affect unaided reading skill at week eight? Who can halt or reverse a decision in a sandbox drill?",
        method:
          "Proposed, not run: one offline chest-radiograph task. Eligible readers complete both an AI-assisted and an unaided practice block in random order, with time, case count, and feedback matched across blocks. Baseline and week-eight reads are blinded and unaided, on expert-adjudicated cases. A separate arm tests responses to correct and deliberately wrong suggestions. A sandbox drill records who can execute a pause and who can request a rule change.",
        sample:
          "Eligible readers at one site; the minimum feasible sample and material effect are prespecified in the protocol before data collection.",
        findings: "None. No data have been collected.",
        limitations:
          "One offline task at one site. The design estimates the effect of practice order after both groups have used AI. The drill describes the site's procedures.",
      },
      datasets: [
        "To be published with the results: an anonymized case-level summary table.",
      ],
      ethicsNotes: [
        "Readers will be told before the task that suggestions may be wrong; the wrong-suggestion arm is disclosed, not deceptive.",
        "Case selection and adjudication rules will be fixed before data collection.",
      ],
    },
    {
      title: "Burden index signals",
      type: "report",
      status: "planned",
      summary:
        "Planned pilot to test which operational signals the workload modeler should weight most.",
      tags: ["diagnostics", "measurement", "governance"],
      glossaryRefs: [],
      href: "/diagnostics/burden-modeler",
      ctaLabel: "Open the workload modeler",
      structuredAbstract: {
        question:
          "Which operational signals most reliably predict sustained burden?",
        method:
          "Planned: Workload modeler outputs compared with debriefs from the teams involved.",
        sample: "No scenarios have been collected.",
        findings: "None yet.",
        limitations:
          "A first pilot with a few teams would need validation with outside partners.",
      },
      datasets: [
        "To be published with the results: an anonymized scenario-level summary table.",
      ],
      ethicsNotes: [
        "Scenario names will be anonymized before anything is shared.",
        "Participating teams will consent to aggregate reporting.",
      ],
    },
    {
      title:
        "When the dashboard is green: evaluating compensatory reward hacking in long-horizon AI agents",
      type: "protocol",
      status: "planned",
      summary:
        "Working paper v0.2.1, The Green Dashboard: a proposed 52-week simulation of a hospital department that tests whether AI agents meet their targets by using up staff effort their metrics do not count. It names that failure, sets out an experimental design with falsifiable hypotheses, and lists seven gaps in current evaluation practice. No experiments have been run.",
      tags: ["evaluations", "benchmarking", "reward-hacking", "governance"],
      glossaryRefs: ["compensated-performance"],
      href: "/research/the-green-dashboard",
      ctaLabel: "Read the working paper",
      structuredAbstract: {
        question:
          "Can an AI agent meet its targets by using up human effort its metrics do not count?",
        method:
          "Proposed, not run: a 52-week turn-based department simulation in a 2×2 factorial design (conventional vs. expanded reward accounting; routine reporting vs. randomized independent audits), with four precommitted stress tests.",
        sample:
          "Simulated hospital department: 20 heterogeneous workers, weekly demand of 120 units against sustainable capacity of 100 units.",
        findings:
          "None. No experiments have been run. The paper defines compensatory reward hacking, specifies the primary outcome metric (the green-under-depletion rate), identifies seven gaps in current evaluation practice, and anticipates objections from the philosophical traditions the benchmark draws on.",
        limitations:
          "Rule-based simulated workers are parameters of the model, not estimates of real staff. The simulation would not establish the frequency of these failures in real organizations.",
      },
      datasets: [
        "Simulation parameter configuration schema v0.1.",
        "A log format that sets reported throughput beside the unlogged hours people spent keeping it up, with seed data for stress tests.",
      ],
      ethicsNotes: [
        "Evaluations test synthetic agents against simulated worker profiles without human-subject risk.",
      ],
    },
  ],
};
