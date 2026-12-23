import { casesBySlug } from "../../content/casebook";

export type RobodebtEvent = {
  id: "advice" | "start" | "bar" | "online" | "ombud" | "rulings" | "stop";
  when: string;
  what: string;
  /** The scheme was raising debts at this point. */
  running?: boolean;
};

const timeToHalt =
  casesBySlug.get("robodebt")?.timeToHalt.toLowerCase() ?? "years";

/** In date order. The bar follows the start, where a stacked list reads it. */
export const robodebtRun: RobodebtEvent[] = [
  {
    id: "advice",
    when: "2014",
    what: "The department is told in writing that averaging income cannot prove a debt.",
  },
  {
    id: "start",
    when: "July 2015",
    what: "The scheme starts anyway.",
    running: true,
  },
  {
    id: "bar",
    when: `Robodebt runs for ${timeToHalt}`,
    what: "About 470,000 debts raised unlawfully",
    running: true,
  },
  {
    id: "online",
    when: "July 2016",
    what: "It goes online. Debt notices go from about 20,000 a year to 20,000 a week.",
    running: true,
  },
  {
    id: "ombud",
    when: "April 2017",
    what: "The Commonwealth Ombudsman reports that the notices do not explain how a debt was calculated.",
    running: true,
  },
  {
    id: "rulings",
    when: "2017 to 2019",
    what: "A tribunal finds individual debts unlawful dozens of times. The department appeals none of the rulings, so none binds the scheme.",
    running: true,
  },
  {
    id: "stop",
    when: "November 2019",
    what: "With a Federal Court test case pending, the government stops.",
  },
];
