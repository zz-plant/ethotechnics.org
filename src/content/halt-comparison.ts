import {
  cases,
  casesBySlug,
  type Case,
  type HaltSpan,
  type Source,
} from "./casebook";
import { formatDate, formatMonth } from "../utils/dates";

/**
 * One page that sets the five casebook systems side by side on a single
 * question: how long each ran before it was stopped. The days, dates, and
 * causes are read from the casebook, so the page cannot disagree with the case
 * pages; `halt-comparison.test.ts` holds the two together.
 */
export type HaltRow = {
  entry: Case;
  started: string;
  stopped: string;
  days: string;
  /** False where the record gives only a month or a year for an end. */
  exact: boolean;
  /** The ruling or report that dates the stop. */
  source: Source;
};

const isFullDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);

/** A partial date at the precision the record gives: "2012", "Jul 2016". */
const formatPartialDate = (value: string) => {
  if (/^\d{4}$/.test(value)) return value;
  return isFullDate(value) ? formatDate(value) : formatMonth(value);
};

/** The earliest source dated on or after the stop, which is the one it rests on. */
const sourceForStop = (sources: Source[], span: HaltSpan): Source => {
  const [first] = sources
    .filter((source) => source.date >= span.to)
    .sort((a, b) => a.date.localeCompare(b.date));
  if (!first) throw new Error(`No source dates the stop on ${span.to}`);
  return first;
};

/** Longest first, because the question is how long. */
export const haltRows: HaltRow[] = cases
  .map((entry) => {
    const { from, to } = entry.haltSpan;
    const exact = isFullDate(from) && isFullDate(to);
    const days = entry.timeToHaltDays.toLocaleString("en-US");
    return {
      entry,
      started: formatPartialDate(from),
      stopped: entry.haltedBy.startsWith("Nobody")
        ? `Not stopped. Regulator reported ${formatPartialDate(to)}`
        : formatPartialDate(to),
      days: exact ? days : `About ${days}`,
      exact,
      source: sourceForStop(entry.sources, entry.haltSpan),
    };
  })
  .sort((a, b) => b.entry.timeToHaltDays - a.entry.timeToHaltDays);

/** A case's time to halt as it reads inside a sentence. */
export const haltPhrase = (slug: string): string => {
  const entry = casesBySlug.get(slug);
  if (!entry) throw new Error(`No casebook case called ${slug}`);
  const [phrase = ""] = entry.timeToHalt.split(";");
  return phrase.charAt(0).toLowerCase() + phrase.slice(1);
};

export const haltComparison = {
  permalink: "/casebook/how-long-to-stop",
  title:
    "How long did it take to stop Robodebt, Horizon and the Dutch benefits scandal?",
  pageDescription:
    "Horizon took about twenty years to stop, the Dutch benefits scandal about seven, Robodebt just over three. Start, stop, days, and who stopped each one.",
  published: "2026-12-22T00:00:00Z",
  answer: `Post Office Horizon took ${haltPhrase("post-office-horizon")} to stop, the Dutch childcare benefits scandal ${haltPhrase("toeslagenaffaire")}, and Robodebt ${haltPhrase("robodebt")}. For each, the stop is a court ruling or order.`,
  contrast: `England's 2020 exam grades were withdrawn in ${haltPhrase("ofqual-2020-grades")}, by a minister. The Apple Card model was never withdrawn: a regulator found no unlawful discrimination, and the bank changed its policies.`,
  counting: [
    "Each count runs from the first harm to the ruling, order, or decision that stopped the system. Where the record gives only a month or a year, the count starts from the middle of it, and the table says about.",
    "For Horizon, the stop is the December 2019 judgment on its reliability. The prosecutions had ended by 2015, and the software stayed in use after the ruling.",
    "Apple Card is counted to the regulator's report, because the model kept running.",
  ],
  earlierWork: {
    href: "https://arxiv.org/abs/2404.13802",
    title:
      "The Fall of an Algorithm: Characterizing the Dynamics Toward Abandonment",
    credit:
      "Nari Johnson, Sanika Moharana, Christina N. Harrington, Nazanin Andalibi, Hoda Heidari, and Motahhare Eslami studied 40 cases in which people campaigned to have an algorithm abandoned, and described the phases the campaigns share.",
  },
};
