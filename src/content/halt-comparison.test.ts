import { describe, expect, it } from "bun:test";

import { cases } from "./casebook";
import { haltComparison, haltPhrase, haltRows } from "./halt-comparison";

describe("the time-to-stop comparison", () => {
  it("lists every casebook case once, longest first", () => {
    expect(haltRows.map((row) => row.entry.slug).sort()).toEqual(
      cases.map((entry) => entry.slug).sort(),
    );
    const days = haltRows.map((row) => row.entry.timeToHaltDays);
    expect(days).toEqual([...days].sort((a, b) => b - a));
  });

  it("shows each date at the precision the record gives", () => {
    const row = (slug: string) =>
      haltRows.find((candidate) => candidate.entry.slug === slug);
    expect(row("robodebt")).toMatchObject({
      started: "Jul 1, 2015",
      stopped: "Nov 27, 2019",
      days: "1,610",
    });
    expect(row("toeslagenaffaire")).toMatchObject({
      started: "Apr 2013",
      stopped: "Oct 23, 2019",
      days: "About 2,382",
    });
    // The Apple Card model kept running, so the row must not claim a stop.
    expect(row("apple-card")).toMatchObject({
      stopped: "Not stopped. Policy change announced Apr 20, 2021",
      days: "530",
    });
    // Both ends are dated to the day, so the count is not approximate.
    expect(row("ofqual-2020-grades")).toMatchObject({ days: "4", exact: true });
  });

  it("dates each stop from a source in the case's own record", () => {
    for (const row of haltRows) {
      expect(row.entry.sources).toContain(row.source);
      expect(row.source.date >= row.entry.haltSpan.to).toBe(true);
    }
  });

  // The search description is written by hand; the casebook is the record.
  it("keeps the search description in step with the casebook", () => {
    expect(haltPhrase("post-office-horizon")).toBe("about twenty years");
    expect(haltPhrase("toeslagenaffaire")).toBe("six years and six months");
    expect(haltPhrase("robodebt")).toBe("four years and five months");
    expect(haltPhrase("ofqual-2020-grades")).toBe("four days");
    expect(haltComparison.pageDescription).toContain("about twenty years");
    expect(haltComparison.pageDescription.length).toBeLessThanOrEqual(160);
  });
});
