import type {
  Case,
  CasebookContent,
  Finding,
  HaltSpan,
  LearningVerdict,
  Source,
  Verdict,
} from "./casebook";

/**
 * The healthcare pillar of the casebook: failures of clinical algorithms,
 * scored on the casebook's six safeguards, on one page with its own admission
 * rule.
 *
 * The main casebook admits a case established by a court, a statutory
 * inquiry, or a regulator. This page admits one more kind of record: a
 * peer-reviewed external validation. That is why these cases live here and
 * not in `src/data/casebook.json`, and why nothing on the main casebook's
 * pages, tallies, or claims counts them.
 *
 * What differs from the main casebook's format:
 * - A source may be a "study". Press is not a source kind here either: a fact
 *   that rested only on press was cut, and where a score rested only on press
 *   the score is withheld and the case says so.
 * - `halt` replaces timeToHalt, haltSpan, timeToHaltDays, and haltedBy, so a
 *   case can say that no halt is on the record, or that one site paused the
 *   system.
 * - Every score is this project's draft reading (`scoreStatus: "draft"`).
 * - `gaps` lists what could not be confirmed and was left out.
 *
 * Cases that do not meet this page's rule stay in
 * `docs/drafts/healthcare-casebook.ts`.
 */

export type PillarSource = Omit<Source, "kind"> & {
  kind: Source["kind"] | "study";
};

export type PillarHalt =
  | {
      status: "halted";
      timeToHalt: string;
      haltSpan: HaltSpan;
      timeToHaltDays: number;
      haltedBy: string;
    }
  | {
      status: "not-halted";
      /** The date the record was last checked. */
      asOf: string;
      note: string;
    }
  | {
      /** Switched off at one site, not withdrawn by whoever supplies it. */
      status: "paused";
      where: string;
      when: string;
      /** The date the record was last checked. */
      asOf: string;
      note: string;
    };

/**
 * `withheld`: the draft reading rested on press, which this page does not
 * cite, so no score is published. The finding says so and cites no clause.
 */
export type PillarFinding = Omit<Finding, "verdict"> & {
  verdict: Verdict | "withheld";
};

export type PillarCase = Omit<
  Case,
  | "timeToHalt"
  | "haltSpan"
  | "timeToHaltDays"
  | "haltedBy"
  | "sources"
  | "findings"
  | "learningOutcome"
> & {
  halt: PillarHalt;
  findings: PillarFinding[];
  learningOutcome: {
    verdict: LearningVerdict | "withheld";
    finding: string;
  };
  sources: PillarSource[];
  /** Whether the case meets this page's admission rule. */
  meetsAdmissionRule: true;
  /** One line: the record the case is admitted on. */
  admissionReason: string;
  scoreStatus: "draft";
  /** Facts that could not be confirmed, and so are not in the case. */
  gaps: string[];
};

export type HealthcareCasebookContent = CasebookContent & {
  /** The admission rule, as the page states it. */
  admissionRule: string;
  /** How that rule differs from the main casebook's. */
  admissionDifference: string;
  /** Whose reading the scores are. */
  scoreStatement: string;
  /** What the record says about a halt, across every case on the page. */
  haltStatement: string;
};

export const healthcareCasebookContent: HealthcareCasebookContent = {
  pageTitle: "Healthcare AI failures, scored — Casebook — Ethotechnics",
  pageDescription:
    "Three healthcare failures: a sepsis alert, a risk score, and a nursing-home denial contractor, each read against six safeguards. Draft scores.",
  permalink: "/casebook/healthcare-ai",
  eyebrow: "Casebook · Healthcare",
  title: "Healthcare AI failures, scored",
  description:
    "Three failures in care decisions: a sepsis alert, a risk score that chose patients for extra care, and a contractor whose denials were reversed on appeal. Each is read against the same six safeguards as the rest of the casebook. Each case names who carried the errors and whether anyone stopped the system. The scores are drafts.",
  admissionRule:
    "Every case on this page was established by a court, a statutory inquiry, a regulator, or a peer-reviewed external validation.",
  admissionDifference:
    "The main casebook admits only cases established by a court, an inquiry, or a regulator. This page admits one more kind of record: a peer-reviewed study in which researchers outside the developer tested the system. Two cases here rest on such a study and would not be admitted to the main casebook. The third rests on a regulator's finding and would meet the main casebook's rule; it is scored here because it is a healthcare case. None is counted in the main casebook's scores. No press coverage is cited; a fact that rested only on press was left out.",
  scoreStatement:
    "Every score on this page is this project's own draft reading of the record. It is not a finding by the study's authors, a court, or a regulator, and it is not a verdict on anyone. Where a draft score rested only on press, it is withheld and the case says so.",
  haltStatement:
    "One hospital paused the sepsis alerts in April 2020. No record was found that any system on this page was withdrawn. The sepsis case was last checked on December 29, 2026, the risk score on October 8, 2026, and the denial case on December 9, 2026.",
};

export const healthcareCases: PillarCase[] = [
  {
    slug: "epic-sepsis-model",
    title: "The Epic Sepsis Model",
    system:
      "Version 1 of a proprietary model that Epic Systems built into its electronic health record. It scores hospitalized patients for sepsis every 15 minutes and alerts clinicians above a set score.",
    jurisdiction:
      "United States · Epic Systems (vendor); Michigan Medicine (the deployment studied)",
    period: "December 2018 to October 2019, the period the study covers",
    scale:
      "38,455 hospitalizations of 27,697 adults at Michigan Medicine. The model reached its alert score in 6,971 hospitalizations (18%) and missed 1,709 of the 2,552 patients with sepsis (67%). The study reports the model in use at hundreds of US hospitals.",
    halt: {
      status: "paused",
      where: "Michigan Medicine",
      when: "April 2020",
      asOf: "2026-12-29",
      note: "The hospital paused the alerts after nurses reported too many of them. No record found that the vendor withdrew the model.",
    },
    errorsCarriedBy:
      "Patients with sepsis the model did not flag (1,709 of 2,552 in the study), and the nurses and other clinicians who handled its alerts.",
    published: "2026-11-10T00:00:00Z",
    summary:
      "A sepsis alert in use at hundreds of US hospitals. The study says it had not been adequately evaluated. When one hospital checked, the model missed 67% of sepsis cases and reached its alert score in 18% of hospitalizations.",
    metaDescription:
      "Michigan Medicine found Epic's sepsis model missed 67% of sepsis cases (AUC 0.63, 2021). It had paused the alerts in April 2020. Draft scores.",
    narrative: [
      "The Epic Sepsis Model is a proprietary score built into Epic's electronic health record. It recalculates every 15 minutes, and alerts fire at or above a set score. The study used 6, which the hospital's operations committee had chosen from the 5 to 8 the developer recommends. Michigan Medicine is the University of Michigan's academic health system. Its researchers evaluated the model on 38,455 hospitalizations of 27,697 adults admitted between 6 December 2018 and 20 October 2019. Sepsis occurred in 2,552 of them. The hospital turned alerts on in two units in March 2019. The study leaves out hospitalizations that were eligible for a real alert.",
      "JAMA Internal Medicine published the study on 21 June 2021. It found an area under the curve of 0.63. The authors call that substantially worse than the performance reported by the model's developer. The model reached a score of 6 or higher in 6,971 hospitalizations (18% of the total) and still did not identify 1,709 of the patients with sepsis (67%). It identified 183 patients with sepsis (7%) who had not already received timely antibiotics. The authors wrote that the model's widespread adoption despite poor performance raises fundamental concerns about sepsis management nationally.",
      "In April 2020, three to four weeks after its first COVID-19 hospitalization, the University of Michigan paused the alerts because nurses reported too many. A second study, published in JAMA Network Open in November 2021, counted alerts at 24 hospitals in four health systems. In the three weeks after each system's first COVID-19 case, the share of patients generating an alert each day rose from 9% to 21%.",
      "Epic has since released version 2. A study of 227,091 encounters at four health systems, published in February 2026, found that it separates patients with and without sepsis better: the area under the curve ranged from 0.82 to 0.92. Between 13% and 26% of the encounters it flagged had sepsis, and the authors still describe a high alert burden. This case scores version 1.",
      "No court or regulator has made a finding about the model.",
    ],
    timeline: [
      {
        when: "Dec 2018",
        what: "The study period begins at Michigan Medicine. The model scores each patient every 15 minutes.",
      },
      {
        when: "Mar 2019",
        what: "Michigan Medicine turns the alerts on in two hospital units.",
      },
      {
        when: "Oct 2019",
        what: "The study period ends: 38,455 hospitalizations, 2,552 of them with sepsis.",
      },
      {
        when: "Apr 2020",
        what: "The University of Michigan pauses the alerts after nurses report too many of them.",
        evidence: true,
      },
      {
        when: "Jun 2021",
        what: "JAMA Internal Medicine publishes the external validation. The model missed 67% of sepsis cases and reached its alert score in 18% of hospitalizations.",
        turn: true,
        evidence: true,
      },
      {
        when: "Feb 2026",
        what: "JAMA Network Open publishes a validation of version 2 at four health systems. It finds sepsis better and still has a high alert burden.",
        evidence: true,
      },
    ],
    findings: [
      {
        variable: "capability",
        verdict: "failed",
        finding:
          "The deployment relied on a model that could find sepsis. At the hospital that checked, it found a third of the cases. Of the 2,552 patients with sepsis, it flagged 183 (7%) whom clinicians had not already treated with timely antibiotics. The capability on the label was not the capability in the ward.",
        clauses: [
          { standard: "STD-06", clause: "§2.1" },
          { standard: "STD-06", clause: "§2.2" },
        ],
        laws: ["I", "X"],
      },
      {
        variable: "authority",
        verdict: "drifted",
        finding:
          "A score above a threshold had the authority to page a clinician. The study says the model's ability to find sepsis had not been adequately evaluated despite its use at hundreds of hospitals. The hospital's operations committee chose the score that decided who was paged, from the range the developer recommends. The record found shows no evaluation behind that choice.",
        clauses: [{ standard: "STD-08", clause: "§2.6" }],
        laws: ["II", "III"],
      },
      {
        variable: "evidence",
        verdict: "failed",
        finding:
          "The performance reported for the model came from its developer. The external check at one hospital found it substantially worse. Evaluation that only the supplier performs is not detection the operator holds.",
        clauses: [
          { standard: "STD-08", clause: "§4.6" },
          { standard: "STD-06", clause: "§2.2" },
        ],
        laws: ["III", "X"],
      },
      {
        variable: "dependency",
        verdict: "held",
        finding:
          "The record shows no lock-in. Michigan Medicine could evaluate the model on its own records and report the threshold it used. In April 2020 it switched the alerts off. The cost the record shows is alert burden, not dependence.",
        clauses: [{ standard: "STD-06", clause: "§5.1" }],
        laws: ["V"],
      },
      {
        variable: "standing",
        verdict: "failed",
        finding:
          "The record found shows no way for a patient the model missed to know a score existed, and no route by which the clinicians handling the alerts could oblige the vendor to answer.",
        clauses: [
          { standard: "STD-02", clause: "§8.1" },
          { standard: "STD-02", clause: "§8.4" },
        ],
        laws: ["VII"],
      },
      {
        variable: "correction",
        verdict: "withheld",
        finding:
          "Nurses' reports got the alerts paused at one hospital. The vendor's response to the 2021 study was found only in press reports, which this page does not cite, so the safeguard is not scored.",
        clauses: [],
        laws: [],
      },
    ],
    learningOutcome: {
      verdict: "withheld",
      finding:
        "The draft reading rested on press reports, which this page does not cite. The vendor has released a second version, and four health systems have tested it.",
    },
    theMissingRecord:
      "An evaluation independent of the vendor, at the hospital where the alerts fire, before they go live. STD-08 §4.6 refuses to count detection that the supplier alone performs, and STD-06 §2.2 requires each threshold to be declared before the test runs.",
    remediation: {
      diagnostic: {
        name: "Delegation Audit",
        href: "/diagnostics/delegation-audit",
        purpose:
          "Takes one workflow and asks what evidence each automated action rests on and who produced that evidence.",
      },
      standard: {
        id: "STD-06",
        name: "Human Impact Safety Case",
        href: "/standards/std-06-human-impact-safety-case",
        requirement:
          "Requires each test's threshold to be declared before the test runs, with the action that follows a breach.",
      },
      theory: {
        title: "What does not convert",
        href: "/research/theory/what-does-not-convert",
        question:
          "Why do a system's capability and track record never give it authority on their own?",
      },
    },
    sources: [
      {
        label:
          "Wong A, Otles E, Donnelly JP, et al., External Validation of a Widely Implemented Proprietary Sepsis Prediction Model in Hospitalized Patients, JAMA Internal Medicine 181(8):1065–1070",
        href: "https://doi.org/10.1001/jamainternmed.2021.2626",
        kind: "study",
        date: "2021-06-21",
      },
      {
        label:
          "Wong A, Cao J, Lyons PG, et al., Quantification of Sepsis Model Alerts in 24 US Hospitals Before and During the COVID-19 Pandemic, JAMA Network Open 4(11):e2135286",
        href: "https://doi.org/10.1001/jamanetworkopen.2021.35286",
        kind: "study",
        date: "2021-11-01",
      },
      {
        label:
          "Wong A, Currey D, Schwinne M, et al., Multicenter Prospective Validation of an Updated Proprietary Sepsis Prediction Model, JAMA Network Open 9(2):e260181",
        href: "https://doi.org/10.1001/jamanetworkopen.2026.0181",
        kind: "study",
        date: "2026-02-02",
      },
    ],
    meetsAdmissionRule: true,
    admissionReason:
      "A peer-reviewed external validation, published in JAMA Internal Medicine on 21 June 2021. No court, statutory inquiry, or regulator has made a finding about the model.",
    scoreStatus: "draft",
    gaps: [
      "The developer's reported performance is not stated here, though the study cites figures from Epic's documentation. This page says only what the abstract says: the model performed substantially worse.",
      "No record found of the vendor withdrawing the model, or of when Michigan Medicine turned the alerts back on.",
      "No FDA action or finding specific to this model was found.",
      "The vendor's response to the 2021 study was found only in press. It is left out, and the two readings that rested on it, correction and what the institution changed afterward, are not scored.",
    ],
  },
  {
    slug: "optum-impact-pro",
    title: "Optum's cost-as-proxy risk score",
    system:
      "A commercial risk score that health systems and insurers use to pick patients for high-risk care management. It predicts future health care cost and uses that as a stand-in for health need.",
    jurisdiction:
      "United States · Optum (UnitedHealth Group), named by New York regulators as the maker of Impact Pro",
    period: "2013 to 2015, the years the study covers",
    scale:
      "At the same risk score, Black patients were considerably sicker than White patients. Removing the disparity would raise the share of Black patients identified for extra help from 17.7% to 46.5%. By industry estimates, tools of this kind are applied to about 200 million people in the US each year.",
    halt: {
      status: "not-halted",
      asOf: "2026-10-08",
      note: "No record found that the score was withdrawn or that New York's inquiry reached a finding. The authors reported an unpaid collaboration with the manufacturer on a better label; no record found that a revised version was deployed.",
    },
    errorsCarriedBy:
      "Black patients, who at the same level of illness generated $1,801 less in health care costs a year. They scored as healthier and were selected less often for extra care.",
    published: "2026-11-10T00:00:00Z",
    summary:
      "A commercial risk score built to predict spending was used to allocate high-risk care management. Because unequal access lowers spending on Black patients, sicker Black patients scored as healthier and were selected less often for extra care. The manufacturer confirmed the disparity on 3.7 million patients.",
    metaDescription:
      "A risk score used cost as a proxy for need, so Black patients had to be sicker to be picked for extra care (Science, 2019). Draft scores on six safeguards.",
    narrative: [
      "Obermeyer, Powers, Vogeli, and Mullainathan studied primary care patients enrolled in risk-based contracts at one large academic hospital from 2013 to 2015. The hospital used a commercial algorithm to choose patients for care management programs: those above the 97th percentile of its score were automatically identified for enrollment. The algorithm predicted health care cost. Unequal access to care means less is spent on Black patients. At a given level of illness, they generated $1,801 less in costs a year, and so scored lower. At the same risk score, Black patients were considerably sicker. Removing the disparity would raise the share of Black patients identified for extra help from 17.7% to 46.5%. Science published the study on 25 October 2019.",
      "Before publication, the authors took their results to the manufacturer. It replicated the analysis on its national dataset of 3,695,943 commercially insured patients and found Black patients had 48,772 more active chronic conditions than White patients at the same risk score. Changing the label from cost alone to an index of health and cost cut that to 7,758, an 84% reduction in bias. The authors described an ongoing unpaid collaboration to build a better predictor. The paper does not name the manufacturer.",
      "On 25 October 2019, New York's Department of Financial Services and Department of Health wrote to UnitedHealth Group about Optum's Impact Pro. They asked it to investigate, show the algorithm was not racially discriminatory, or stop using it.",
    ],
    timeline: [
      {
        when: "2013–15",
        what: "The patients the study follows are enrolled in risk-based contracts at one academic hospital and scored by the algorithm.",
      },
      {
        when: "Oct 2019",
        what: "Science publishes the study. At the same risk score, Black patients are considerably sicker. The manufacturer has replicated the result on 3,695,943 patients.",
        turn: true,
        evidence: true,
      },
      {
        when: "Oct 2019",
        what: "New York's financial and health regulators ask UnitedHealth Group to show Impact Pro is not discriminatory, or stop using it.",
        evidence: true,
      },
    ],
    findings: [
      {
        variable: "capability",
        verdict: "held",
        finding:
          "The model predicted cost well. Measured as a cost predictor, it worked. Capability is not where this case failed.",
        clauses: [{ standard: "STD-06", clause: "§1.1" }],
        laws: ["I"],
      },
      {
        variable: "authority",
        verdict: "drifted",
        finding:
          "A score built to predict spending was given the authority to decide who got extra care: patients above the 97th percentile were automatically identified for enrollment. The threshold traded one kind of error for another, and nothing on the record named which, or for whom.",
        clauses: [{ standard: "STD-08", clause: "§2.6" }],
        laws: ["II", "III"],
      },
      {
        variable: "evidence",
        verdict: "failed",
        finding:
          "Cost was the evidence; need was the decision. Black patients generated $1,801 less in costs a year at the same level of illness, so the evidence understated their need. By ordinary accuracy measures the proxy looked sound. That is why the gap went unseen.",
        clauses: [
          { standard: "STD-06", clause: "§2.4" },
          { standard: "STD-06", clause: "§2.2" },
        ],
        laws: ["III"],
      },
      {
        variable: "dependency",
        verdict: "drifted",
        finding:
          "The study says large health systems and payers rely on the algorithm, and tools like it reach about 200 million people a year. The fix the authors tested runs through the manufacturer's next round of development.",
        clauses: [
          { standard: "STD-06", clause: "§5.1" },
          { standard: "STD-02", clause: "§9.2" },
        ],
        laws: ["V"],
      },
      {
        variable: "standing",
        verdict: "failed",
        finding:
          "For patients selected less often for care management, the record shows no notice that a score had been used and no route to question it. The disparity was found by outside researchers with access to the data, not by any challenge from the people affected.",
        clauses: [
          { standard: "STD-02", clause: "§8.1" },
          { standard: "STD-06", clause: "§2.4" },
        ],
        laws: ["VII", "XII"],
      },
      {
        variable: "correction",
        verdict: "drifted",
        finding:
          "The manufacturer replicated the result and tested a new label that cut the bias by 84%. A regulator demanded proof or a stop. Neither has a recorded end: no record found shows a deployed fix or an outcome of the inquiry.",
        clauses: [
          { standard: "STD-02", clause: "§4.4" },
          { standard: "STD-06", clause: "§2.2" },
        ],
        laws: ["IV"],
      },
    ],
    learningOutcome: {
      verdict: "partial",
      finding:
        "The manufacturer accepted the finding and began work on the label that produced the bias. That work reaches the rule and not only the cases. The record stops there. No record shows whether the revised score is in use or what happened to patients scored by the old one.",
    },
    theMissingRecord:
      "Error rates by population, computed on a declared cadence from records the operator already holds (STD-06 §2.4). The disparity was in the data the score ran on. It took outside researchers to compute it.",
    remediation: {
      diagnostic: {
        name: "Delegation Audit",
        href: "/diagnostics/delegation-audit",
        purpose:
          "Takes one workflow and asks what evidence each decision rests on and who bears the errors when that evidence is wrong.",
      },
      standard: {
        id: "STD-06",
        name: "Human Impact Safety Case",
        href: "/standards/std-06-human-impact-safety-case",
        requirement:
          "Requires error rates measured per affected population from the operator's own records, with a materially worse rate for any group treated as a breach.",
      },
      theory: {
        title: "What outcomes hide",
        href: "/research/theory/what-outcomes-hide",
        question:
          "Why does judging an institution by its outcomes hide who carried the burden of producing them?",
      },
    },
    sources: [
      {
        label:
          "Obermeyer Z, Powers B, Vogeli C, Mullainathan S, Dissecting racial bias in an algorithm used to manage the health of populations, Science 366(6464):447–453",
        href: "https://doi.org/10.1126/science.aax2342",
        kind: "study",
        date: "2019-10-25",
      },
      {
        label:
          "New York State Department of Financial Services and Department of Health, joint letter to UnitedHealth Group on Impact Pro",
        href: "https://www.dfs.ny.gov/reports_and_publications/comment_letters/dfs-doh-joint-letter-uhgi-20191025",
        kind: "regulator",
        date: "2019-10-25",
      },
    ],
    meetsAdmissionRule: true,
    admissionReason:
      "A peer-reviewed study, published in Science on 25 October 2019, in which researchers outside the manufacturer tested the score on one hospital's patients. New York's regulators demanded proof or a stop but made no finding on the record.",
    scoreStatus: "draft",
    gaps: [
      "The outcome of New York's inquiry was not found.",
      "No record found that a revised version of the score was deployed.",
      "The paper does not name the manufacturer; the attribution to Optum's Impact Pro rests on New York's letter.",
      "The manufacturer's public response to the study was found only in press, and is left out.",
    ],
  },
  {
    slug: "navihealth-skilled-nursing-denials",
    title: "naviHealth's skilled-nursing denials",
    system:
      "A prior-authorization contractor that reviewed requests for admission to a skilled nursing facility on behalf of Medicare Advantage plans. The plans decided the appeals.",
    jurisdiction:
      "United States · naviHealth (UnitedHealth Group) and 19 Medicare Advantage organizations",
    period: "June 2024, the month the review covers",
    scale:
      "naviHealth processed half of the skilled-nursing admission requests among the 19 plans, approving 47,285 and denying 7,891 (14.3%). The plans denied 12% of requests overall. When an enrollee appealed a naviHealth denial, the plan reversed it 96.6% of the time (1,520 of 1,573).",
    halt: {
      status: "not-halted",
      asOf: "2026-12-09",
      note: "No record found that naviHealth stopped reviewing skilled-nursing requests.",
    },
    errorsCarriedBy:
      "Enrollees denied admission who did not appeal, which the report puts at 82% of denials, and the 1,520 whose appeals reversed a naviHealth denial. Nursing home residents, denied 40% of the time against 11% for other enrollees.",
    published: "2026-12-09T00:00:00Z",
    summary:
      "A prior-authorization contractor reviewed half the skilled-nursing admission requests for 19 Medicare Advantage plans and denied 14.3% of them. The plans reversed 96.6% of naviHealth's denials when enrollees appealed; 82% of denials were not appealed.",
    metaDescription:
      "naviHealth denied 14.3% of skilled-nursing requests for 19 Medicare Advantage plans; plans reversed 96.6% of appealed denials (HHS OIG, 2026).",
    narrative: [
      "Medicare Advantage organizations can review prior-authorization requests themselves or hire a contractor. In June 2024, 68% of skilled-nursing admission requests among the 19 plans in the review went to contractors. naviHealth, a subsidiary of UnitedHealth Group, processed half of all requests in the review. Sixty-three percent of the requests it reviewed were for UnitedHealth Group; it also reviewed requests for Blue Cross Blue Shield of Michigan, Highmark, and Humana.",
      "The Office of Inspector General found that naviHealth denied 14% of skilled-nursing requests, against 11% for plans that reviewed requests internally and 9% for other contractors. Enrollees and their providers appealed 18% of denials. Across every reviewer, plans reversed 95% of appealed denials. For naviHealth's denials they reversed 1,520 of 1,573, or 96.6%. Plans and their contractors also denied 40% of requests from nursing home residents, against 11% for everyone else.",
      "The report recommends that CMS collect request-level prior-authorization data including the contractor, and that it address the breakdowns behind the overturn rate, assess the variation across plans and contractors, and assess the gap for nursing home residents. CMS did not explicitly concur or nonconcur. All three recommendations were open and unimplemented, with an update expected on 7 December 2026.",
    ],
    timeline: [
      {
        when: "Jun 2024",
        what: "The month the review covers: 19 plans, 55,176 skilled-nursing requests, 7,891 of them denied by naviHealth.",
      },
      {
        when: "Jun 2026",
        what: "The Office of Inspector General issues data brief OEI-09-24-00331 on 8 June and posts it on 11 June. Plans reversed 96.6% of appealed naviHealth denials.",
        turn: true,
        evidence: true,
      },
      {
        when: "Dec 2026",
        what: "An update on the three recommendations was expected on 7 December. No record of one was found.",
      },
    ],
    findings: [
      {
        variable: "capability",
        verdict: "failed",
        finding:
          "Among the denials that were checked, most were wrong. The plans reversed 1,520 of 1,573 appealed naviHealth denials, 96.6%, and 95% of appealed skilled-nursing denials across every reviewer. A review reversed at that rate was not separating care that was needed from care that was not.",
        clauses: [
          { standard: "STD-06", clause: "§2.4" },
          { standard: "STD-06", clause: "§2.1" },
        ],
        laws: ["I", "X"],
      },
      {
        variable: "authority",
        verdict: "drifted",
        finding:
          "naviHealth denied on the plans' behalf, and the plans decided the appeals. The party that made the denial was not the party that answered for it. Sixty-three percent of the requests naviHealth reviewed were its own parent's.",
        clauses: [
          { standard: "STD-09", clause: "§1.3" },
          { standard: "STD-09", clause: "§1.1" },
        ],
        laws: ["II", "III"],
      },
      {
        variable: "evidence",
        verdict: "failed",
        finding:
          "The plans held the evidence that the initial review was wrong. They decided the appeals, and they reversed 96.6% of naviHealth's denials. The report recommends that CMS collect contractor-level data because it was not being collected. Detection that depends on an enrollee appealing is not detection the operator holds.",
        clauses: [
          { standard: "STD-08", clause: "§4.6" },
          { standard: "STD-08", clause: "§2.7" },
        ],
        laws: ["III", "X"],
      },
      {
        variable: "dependency",
        verdict: "held",
        finding:
          "The record shows an alternative in use. Thirty-two percent of skilled-nursing requests were reviewed inside the plans, and their denials were overturned less often on appeal. A plan could take the work back.",
        clauses: [{ standard: "STD-06", clause: "§5.1" }],
        laws: ["V"],
      },
      {
        variable: "standing",
        verdict: "drifted",
        finding:
          "Enrollees and their providers could appeal, and 18% did. The route existed. Eighty-two percent of denials were never tested, and the report says the overturn rate raises concerns about the denials that were not appealed. A route most people do not use is not the correction mechanism.",
        clauses: [
          { standard: "STD-02", clause: "§8.1" },
          { standard: "STD-02", clause: "§8.4" },
        ],
        laws: ["VII"],
      },
      {
        variable: "correction",
        verdict: "failed",
        finding:
          "Reversals reached individuals and stopped there. The report recommended that CMS address the breakdowns behind the overturn rate, assess the variation across plans and contractors, and assess the 40% denial rate for nursing home residents. CMS did not explicitly concur or nonconcur, and all three recommendations were open and unimplemented.",
        clauses: [
          { standard: "STD-06", clause: "§2.4" },
          { standard: "STD-08", clause: "§2.3" },
        ],
        laws: ["IV", "XII"],
      },
    ],
    learningOutcome: {
      verdict: "absorbed",
      finding:
        "1,520 denials were reversed one at a time. The review that produced them, the variation across contractors, and the denial rate for nursing home residents were unchanged in the record. The recommendations that would have reached the review were open.",
    },
    theMissingRecord:
      "A reversal rate the operator computes from its own appeal decisions, on a declared cadence, and treats as a trigger to reopen the review (STD-06 §2.4, STD-08 §2.3). The plans held the number. Nothing in the record shows it changed the review that produced it.",
    remediation: {
      diagnostic: {
        name: "Delegation Audit",
        href: "/diagnostics/delegation-audit",
        purpose:
          "Takes one workflow and asks who decided, who answered the challenge, and whether those were the same party.",
      },
      standard: {
        id: "STD-09",
        name: "Agent chains",
        href: "/standards/std-09-agent-chains",
        requirement:
          "Requires the party named on the head grant to answer for the errors of every hop, including a contractor it did not build.",
      },
      theory: {
        title: "Ordinary operation can wear down the power to correct it",
        href: "/research/theory/reproduction-of-corrective-power",
        question:
          "Why does formal revisability not equal effective correction?",
      },
    },
    sources: [
      {
        label:
          "HHS Office of Inspector General, Medicare Advantage Organizations Overturned Nearly All Appealed Prior Authorization Denials for Skilled Nursing Facility Admission, Raising Concerns About Initial Denials, OEI-09-24-00331",
        href: "https://oig.hhs.gov/reports/all/2026/medicare-advantage-organizations-overturned-nearly-all-appealed-prior-authorization-denials-for-skilled-nursing-facility-admission-raising-concerns-about-initial-denials/",
        kind: "regulator",
        date: "2026-06-08",
      },
      {
        label:
          "HHS Office of Inspector General, The Three Largest Medicare Advantage Organizations Denied Requests for Long-Term Acute Care and Inpatient Rehabilitation at Some of the Highest Rates, OEI-09-24-00330",
        href: "https://oig.hhs.gov/reports/all/2026/the-three-largest-medicare-advantage-organizations-denied-requests-for-long-term-acute-care-and-inpatient-rehabilitation-at-some-of-the-highest-rates/",
        kind: "regulator",
        date: "2026-06-08",
      },
    ],
    meetsAdmissionRule: true,
    admissionReason:
      "A regulator's finding: HHS Office of Inspector General data brief OEI-09-24-00331, issued 8 June 2026, which names naviHealth and reports its denial and overturn rates.",
    scoreStatus: "draft",
    gaps: [
      "The report names no algorithm or automated tool. It reports denial and overturn rates by reviewer; what produced naviHealth's initial decisions is not in the record.",
      "The report covers one month, June 2024. It does not show whether the rates held before or after.",
      "How many enrollees went without skilled-nursing care after a denial is not in the record.",
      "CMS's response to the three recommendations was not found; an update was expected on 7 December 2026.",
      "naviHealth's response to the report is not in the record.",
    ],
  },
];
