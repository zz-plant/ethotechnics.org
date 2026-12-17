import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, test } from "bun:test";

import {
  formatErrors,
  validate,
  type JsonSchema,
} from "../test/validate-schema";
import {
  EXPERTISE_REPRODUCTION_FIXTURES,
  evaluateExpertiseReproduction,
} from "./expertise-reproduction";

const standardsDir = join(import.meta.dir, "..", "..", "public", "standards");
const dependencySchema = JSON.parse(
  readFileSync(join(standardsDir, "dependency-record.schema.json"), "utf8"),
) as JsonSchema;
const dependencyExample = JSON.parse(
  readFileSync(
    join(standardsDir, "examples", "dependency-record.example.json"),
    "utf8",
  ),
) as Record<string, unknown>;

describe("STD-06 §5.4 expertise reproduction checker (#1191)", () => {
  test("dependency-record.example.json with expertise_reproduction validates against schema", () => {
    const errors = validate(dependencySchema, dependencyExample);
    expect(errors, formatErrors(errors)).toEqual([]);
  });

  test("flags depleted successor pipeline even when current staff pass withdrawal rehearsal", () => {
    const report = evaluateExpertiseReproduction(
      EXPERTISE_REPRODUCTION_FIXTURES["retained-now-unreproducible-later"],
    );

    expect(report.retention_passes).toBe(true);
    expect(report.reproduction_passes).toBe(false);
    expect(report.verdict).toBe("retained_only_pipeline_depleted");
    const codes = new Set(report.findings.map((f) => f.code));
    expect(codes.has("below_successor_floor")).toBe(true);
    expect(codes.has("reconstitution_exceeds_turnover")).toBe(true);
    expect(codes.has("no_unaided_successor_test")).toBe(true);
    expect(codes.has("unmitigated_training_displacement")).toBe(true);
    expect(codes.has("erosion_trigger_active")).toBe(true);
  });

  test("passes when alternative training methods reproduce independent competence without keeping obsolete tasks", () => {
    const report = evaluateExpertiseReproduction(
      EXPERTISE_REPRODUCTION_FIXTURES["reproducible-via-alternative-training"],
    );

    expect(report.retention_passes).toBe(true);
    expect(report.reproduction_passes).toBe(true);
    expect(report.verdict).toBe("reproducible");
    expect(report.findings).toEqual([]);
  });

  test("flags unassessed_reproduction when dependency_depth >= 1 omits expertise_reproduction", () => {
    const { expertise_reproduction: _omitted, ...withoutRepro } =
      EXPERTISE_REPRODUCTION_FIXTURES["reproducible-via-alternative-training"];
    const report = evaluateExpertiseReproduction(withoutRepro);

    expect(report.retention_passes).toBe(true);
    expect(report.reproduction_passes).toBe(false);
    expect(report.verdict).toBe("unassessed_reproduction");
    expect(report.findings[0]?.code).toBe("missing_reproduction_evidence");
  });
});
