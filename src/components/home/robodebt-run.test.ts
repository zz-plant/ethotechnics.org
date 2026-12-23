import { describe, expect, it } from "bun:test";
import { casesBySlug } from "../../content/casebook";
import { robodebtRun } from "./robodebt-run";

describe("the homepage's Robodebt timeline", () => {
  const robodebt = casesBySlug.get("robodebt");
  const event = (id: string) => robodebtRun.find((entry) => entry.id === id);

  it("keeps the case's span, which the grid in home-revamp.css draws", () => {
    // Columns count months from January 2014: 19 is July 2015, 72 is the line
    // after November 2019. Move the bar there if these dates change.
    expect(robodebt?.haltSpan).toEqual({
      from: "2015-07-01",
      to: "2019-11-27",
    });
    expect(event("start")?.when).toBe("July 2015");
    expect(event("stop")?.when).toBe("November 2019");
    expect(event("bar")?.when).toBe(
      "Robodebt runs for four years and five months",
    );
  });

  it("keeps the case's figures", () => {
    expect(robodebt?.scale).toContain("About 470,000 debts raised unlawfully");
    expect(event("bar")?.what).toContain("470,000");
    const record = robodebt?.timeline?.map((entry) => entry.what).join(" ");
    expect(record).toContain("from about 20,000 a year to 20,000 a week");
    expect(record).toContain("individual debts unlawful dozens of times");
  });

  it("matches the score the self-test intro gives", () => {
    const count = (verdict: string) =>
      robodebt?.findings.filter((finding) => finding.verdict === verdict)
        .length;
    expect(count("failed")).toBe(4);
    expect(count("drifted")).toBe(2);
  });
});
