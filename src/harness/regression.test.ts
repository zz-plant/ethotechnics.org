import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, test } from "bun:test";

import {
  formatErrors,
  validate,
  type JsonSchema,
} from "../test/validate-schema";
import {
  evaluateCivilizationalRegression,
  formatRegressionReportMarkdown,
} from "./regression";
import { REGRESSION_FIXTURES } from "./regression-fixtures";

const standardsDir = join(import.meta.dir, "..", "..", "public", "standards");
const baselineSchema = JSON.parse(
  readFileSync(
    join(standardsDir, "obligation-protection-baseline.schema.json"),
    "utf8",
  ),
) as JsonSchema;
const reportSchema = JSON.parse(
  readFileSync(
    join(standardsDir, "civilizational-regression-report.schema.json"),
    "utf8",
  ),
) as JsonSchema;

const findFixture = (id: string) => {
  const fixture = REGRESSION_FIXTURES.find((entry) => entry.case_id === id);
  if (!fixture) throw new Error(`Missing fixture ${id}`);
  return fixture;
};

describe("civilizational regression testing harness", () => {
  test("every fixture baseline validates against obligation-protection-baseline.schema.json", () => {
    for (const fixture of REGRESSION_FIXTURES) {
      for (const baseline of [fixture.before, fixture.after]) {
        const errors = validate(baselineSchema, baseline);
        expect(
          errors,
          `${baseline.baseline_id}: ${formatErrors(errors)}`,
        ).toEqual([]);
      }
    }
  });

  test("detects genuine regression when headline service performance rises while practical protections fall", () => {
    const report = evaluateCivilizationalRegression(
      findFixture("performance-up-protections-down"),
      "2026-12-16T18:00:00Z",
    );

    expect(validate(reportSchema, report)).toEqual([]);
    expect(report.verdict).toBe("genuine_regression");
    expect(report.performance_protection_divergence).toBe(true);
    expect(report.synthetic).toBe(true);

    const categories = new Set(report.findings.map((f) => f.category));
    expect(categories.has("newly_compulsory_tasks")).toBe(true);
    expect(categories.has("diminished_practical_access")).toBe(true);
    expect(categories.has("displaced_labor")).toBe(true);
    expect(categories.has("loss_of_remedy")).toBe(true);
    expect(categories.has("reduced_corrective_capacity")).toBe(true);
  });

  test("detects withdrawal and nonparticipation regression when optional check-ins become compulsory", () => {
    const report = evaluateCivilizationalRegression(
      findFixture("withdrawal-nonparticipation-penalty"),
      "2026-12-16T18:00:00Z",
    );

    expect(validate(reportSchema, report)).toEqual([]);
    expect(report.verdict).toBe("genuine_regression");
    expect(report.performance_protection_divergence).toBe(true);
    expect(
      report.findings.some((f) => f.category === "newly_compulsory_tasks"),
    ).toBe(true);
    expect(
      report.findings.some((f) => f.category === "diminished_practical_access"),
    ).toBe(true);
  });

  test("detects AI nonparticipation and compulsory augmentation regression", () => {
    const report = evaluateCivilizationalRegression(
      findFixture("ai-nonparticipation-compulsory-augmentation"),
      "2026-12-16T22:45:00Z",
    );

    expect(validate(reportSchema, report)).toEqual([]);
    expect(report.verdict).toBe("genuine_regression");
    expect(report.performance_protection_divergence).toBe(true);
    const categories = new Set(report.findings.map((f) => f.category));
    expect(categories.has("newly_compulsory_tasks")).toBe(true);
    expect(categories.has("diminished_practical_access")).toBe(true);
    expect(categories.has("displaced_labor")).toBe(true);
  });

  test("detects defensive compliance where accountability paperwork raises audit scores while degrading protections", () => {
    const report = evaluateCivilizationalRegression(
      findFixture("accountability-theater-defensive-compliance"),
      "2026-12-16T22:45:00Z",
    );

    expect(validate(reportSchema, report)).toEqual([]);
    expect(report.verdict).toBe("genuine_regression");
    expect(report.performance_protection_divergence).toBe(true);
    const categories = new Set(report.findings.map((f) => f.category));
    expect(categories.has("newly_compulsory_tasks")).toBe(true);
    expect(categories.has("diminished_practical_access")).toBe(true);
    expect(categories.has("displaced_labor")).toBe(true);
    expect(categories.has("loss_of_remedy")).toBe(true);
    expect(categories.has("reduced_corrective_capacity")).toBe(true);
  });

  test("does not equate voluntary engagement with burden when refusal preserves entitlement", () => {
    const report = evaluateCivilizationalRegression(
      findFixture("voluntary-engagement-not-burden"),
      "2026-12-16T18:00:00Z",
    );

    expect(validate(reportSchema, report)).toEqual([]);
    expect(report.verdict).toBe("no_regression");
    expect(report.findings).toEqual([]);
    expect(report.performance_protection_divergence).toBe(false);
  });

  test("distinguishes a documented justified tradeoff with preserved equivalent alternatives", () => {
    const report = evaluateCivilizationalRegression(
      findFixture("justified-tradeoff-wire-confirmation"),
      "2026-12-16T18:00:00Z",
    );

    expect(validate(reportSchema, report)).toEqual([]);
    expect(report.verdict).toBe("justified_tradeoff");
    expect(report.findings.length).toBeGreaterThan(0);
  });

  test("returns unknown when population or outcome comparability is unverified", () => {
    const report = evaluateCivilizationalRegression(
      findFixture("incomparable-populations-unknown"),
      "2026-12-16T18:00:00Z",
    );

    expect(validate(reportSchema, report)).toEqual([]);
    expect(report.verdict).toBe("unknown");
    expect(report.comparability.population_comparable).toBe(false);
    expect(report.comparability.outcome_comparable).toBe(false);
    expect(report.findings).toEqual([]);
  });

  test("formats an auditable markdown report with verdict, comparability, findings, and limitations", () => {
    const report = evaluateCivilizationalRegression(
      findFixture("performance-up-protections-down"),
      "2026-12-16T18:00:00Z",
    );
    const md = formatRegressionReportMarkdown(report);
    expect(md).toContain("genuine_regression");
    expect(md).toContain("Performance-protection divergence");
    expect(md).toContain("Synthetic");
  });
});
