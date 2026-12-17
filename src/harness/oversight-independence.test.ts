import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, test } from "bun:test";

import {
  formatErrors,
  validate,
  type JsonSchema,
} from "../test/validate-schema";
import {
  OVERSIGHT_INDEPENDENCE_FIXTURES,
  evaluateOversightIndependence,
} from "./oversight-independence";

const standardsDir = join(import.meta.dir, "..", "..", "public", "standards");
const schema = JSON.parse(
  readFileSync(
    join(standardsDir, "oversight-independence-record.schema.json"),
    "utf8",
  ),
) as JsonSchema;

describe("methodological and evidentiary oversight independence (#1193)", () => {
  test("all fixtures validate against oversight-independence-record.schema.json", () => {
    for (const fixture of Object.values(OVERSIGHT_INDEPENDENCE_FIXTURES)) {
      const errors = validate(schema, fixture);
      expect(errors, `${fixture.record_id}: ${formatErrors(errors)}`).toEqual(
        [],
      );
    }
  });

  test("detects illusory corroboration when organizationally separate teams share model, scaffold, and rollup", () => {
    const report = evaluateOversightIndependence(
      OVERSIGHT_INDEPENDENCE_FIXTURES["illusory-corroboration-same-family"],
    );

    expect(report.verdict).toBe("illusory_corroboration");
    expect(report.corroboration_inflation_detected).toBe(true);
    expect(report.undisclosed_shared_dependencies).toBe(true);
    expect(report.effective_independent_corroboration).toBeLessThan(1.5);
    expect(report.correlated_error_rate).toBe(1);
  });

  test("flags diverse_without_correctness because method diversity alone is not correctness", () => {
    const report = evaluateOversightIndependence(
      OVERSIGHT_INDEPENDENCE_FIXTURES["diverse-but-wrong-methods"],
    );

    expect(report.verdict).toBe("diverse_without_correctness");
    expect(report.diversity_without_correctness).toBe(true);
    expect(report.method_diversity_ratio).toBe(1);
    expect(report.missed_counterevidence_rate).toBe(1);
  });

  test("passes genuinely independent corroboration with disclosed dependencies and enforcement authority", () => {
    const report = evaluateOversightIndependence(
      OVERSIGHT_INDEPENDENCE_FIXTURES["genuinely-independent-corroboration"],
    );

    expect(report.verdict).toBe("independent_corroboration");
    expect(report.corroboration_inflation_detected).toBe(false);
    expect(report.undisclosed_shared_dependencies).toBe(false);
    expect(report.effective_independent_corroboration).toBe(3);
    expect(report.enforcing_evaluator_count).toBe(3);
  });
});
