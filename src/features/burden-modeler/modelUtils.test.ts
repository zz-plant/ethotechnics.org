import { describe, expect, it } from "bun:test";
import { burdenDrivers } from "./config";
import { buildDefaultRatings, calculateBurdenModel } from "./modelUtils";
import type { BurdenRatings } from "./types";

const withUniformRating = (rating: number): BurdenRatings =>
  burdenDrivers.reduce<BurdenRatings>((acc, driver) => {
    acc[driver.id] = rating;
    return acc;
  }, {} as BurdenRatings);

describe("calculateBurdenModel", () => {
  it("returns a healthy burden level for low scores", () => {
    const result = calculateBurdenModel(withUniformRating(1));

    expect(result.burdenLevel).toBe("Healthy");
    expect(result.burdenIndex).toBeGreaterThan(0);
    expect(result.hotspots).toHaveLength(3);
    expect(result.topSegments).toHaveLength(3);
  });

  it("raises the burden index as scores climb", () => {
    const baseline = calculateBurdenModel(withUniformRating(2)).burdenIndex;
    const elevated = calculateBurdenModel(withUniformRating(8)).burdenIndex;

    expect(elevated).toBeGreaterThan(baseline);
  });

  it("builds default ratings at midpoint", () => {
    const defaults = buildDefaultRatings();
    const values = Object.values(defaults);

    expect(values).toHaveLength(burdenDrivers.length);
    expect(values.every((value) => value === 5)).toBe(true);
  });

  it("gives each driver the points the index drops when it is set to zero", () => {
    const ratings: BurdenRatings = {
      interruptions: 8,
      handoffs: 4,
      tooling: 7,
      runbooks: 3,
      incidents: 5,
      coverage: 6,
      "decision-debt": 9,
    };
    const result = calculateBurdenModel(ratings);

    expect(result.burdenIndex).toBe(60);
    expect(result.hotspots[0].id).toBe("interruptions");
    expect(result.hotspots[0].reliefEstimate).toBe(14);

    for (const scenario of [ratings, ...[1, 5, 10].map(withUniformRating)]) {
      const before = calculateBurdenModel(scenario);
      for (const hotspot of before.hotspots) {
        const after = calculateBurdenModel({ ...scenario, [hotspot.id]: 0 });
        expect(hotspot.reliefEstimate).toBe(
          before.burdenIndex - after.burdenIndex,
        );
      }
    }
  });

  it("offers no points from drivers already at zero", () => {
    const result = calculateBurdenModel(withUniformRating(0));

    expect(result.hotspots.map((hotspot) => hotspot.reliefEstimate)).toEqual([
      0, 0, 0,
    ]);
  });

  it("handles NaN, negative, and out-of-bound ratings without producing NaN", () => {
    const badRatings: BurdenRatings = {
      ...withUniformRating(NaN),
      "decision-cadence": -10,
      "exception-handling": 999,
    };
    const result = calculateBurdenModel(badRatings);

    expect(Number.isFinite(result.burdenIndex)).toBe(true);
    expect(result.burdenIndex).toBeGreaterThanOrEqual(0);
    expect(result.burdenIndex).toBeLessThanOrEqual(100);
    for (const score of result.categoryScores) {
      expect(Number.isFinite(score.value)).toBe(true);
      expect(Number.isFinite(score.delta)).toBe(true);
    }
  });
});
