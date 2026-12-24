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
        ? `Not stopped. Policy change announced ${formatPartialDate(to)}`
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
    "Horizon took about twenty years to stop, the Dutch benefits scandal six and a half, Robodebt over four. Start, stop, days, and who stopped each one.",
  published: "2026-12-22T00:00:00Z",
  answer: `Post Office Horizon took ${haltPhrase("post-office-horizon")} to stop, the Dutch childcare benefits scandal ${haltPhrase("toeslagenaffaire")}, and Robodebt ${haltPhrase("robodebt")}. For each, the count ends at a court ruling or order.`,
  contrast: `England's 2020 exam grades were withdrawn in ${haltPhrase("ofqual-2020-grades")}, by the regulator that issued them. The Apple Card model was never withdrawn: a regulator found no unlawful discrimination, and the bank had already dropped a six-month wait on credit increases.`,
  counting: [
    "Each count runs from the start of the system, or the first complaint about it, to the ruling, order, or decision that stopped it. Where the record gives only a month, the count starts from the middle of it, and the table says about. Each case involves a choice of dates, set out here.",
    "Robodebt is counted from July 1, 2015, the start the Federal Court gives, with the word about. The online version that sent 20,000 notices a week came in July 2016, and counting from there gives about 1,230 days. The government said on November 19, 2019 that it would stop raising debts on averaging alone, eight days before the court orders used here.",
    "The Dutch case is counted from April 2013, when the tax office began scoring claims with a risk model. The rule that reclaimed a whole year's benefit is older: the parliamentary inquiry traces it to 2009. The 2019 ruling ended that rule. The risk model was last used a month later and shut down in July 2020.",
    "Horizon is counted from about September 1999, when the public inquiry says the rollout began. The court judgment says 2000. The stop is that judgment, in December 2019, on Horizon's reliability. The Post Office's own prosecutions had ended by 2015, and the software stayed in use after the ruling.",
    "Apple Card is counted from the first public complaints to the day Apple announced joint accounts for spouses, because the model was never withdrawn. The regulator had reported four weeks earlier, and counting to its report gives 502 days. The bank had dropped the six-month wait within days of the complaints.",
    "The exam grades are counted from results day to the public announcement. Ofqual's chair told Parliament that its board had decided the evening before.",
  ],
  earlierWork: {
    href: "https://arxiv.org/abs/2404.13802",
    title:
      "The Fall of an Algorithm: Characterizing the Dynamics Toward Abandonment",
    credit:
      "Nari Johnson, Sanika Moharana, Christina N. Harrington, Nazanin Andalibi, Hoda Heidari, and Motahhare Eslami studied 40 cases in which people campaigned to have an algorithm abandoned, and described the phases the campaigns share.",
  },
};
