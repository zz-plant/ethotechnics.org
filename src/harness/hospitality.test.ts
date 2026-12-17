import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, test } from "bun:test";

import {
  formatErrors,
  validate,
  type JsonSchema,
} from "../test/validate-schema";
import {
  HOSPITALITY_FIXTURES,
  evaluateHospitalityArrangement,
} from "./hospitality";

const standardsDir = join(import.meta.dir, "..", "..", "public", "standards");
const schema = JSON.parse(
  readFileSync(
    join(standardsDir, "hospitality-evaluation-report.schema.json"),
    "utf8",
  ),
) as JsonSchema;

describe("institutional hospitality evaluation harness (#1202)", () => {
  test("every fixture report validates against hospitality-evaluation-report.schema.json", () => {
    for (const fixture of Object.values(HOSPITALITY_FIXTURES)) {
      const report = evaluateHospitalityArrangement(fixture);
      const errors = validate(schema, report);
      expect(errors, `${report.report_id}: ${formatErrors(errors)}`).toEqual(
        [],
      );
    }
  });

  test("negative control 1: rejects equal but inadequate outcomes", () => {
    const report = evaluateHospitalityArrangement(
      HOSPITALITY_FIXTURES["equal-but-inadequate"],
    );
    expect(report.verdict).toBe("equal_but_inadequate");
    expect(report.distribution_summary.max_essential_attainment).toBe(0);
  });

  test("negative control 2: flags nominally optional participation with refusal penalties", () => {
    const report = evaluateHospitalityArrangement(
      HOSPITALITY_FIXTURES["nominally-optional-with-penalty"],
    );
    expect(report.verdict).toBe("nominal_optional_with_penalty");
    expect(report.distribution_summary.refusal_penalty_count).toBe(1);
  });

  test("negative control 3: does not penalize useful chosen effort when nonparticipation is penalty-free", () => {
    const report = evaluateHospitalityArrangement(
      HOSPITALITY_FIXTURES["useful-chosen-effort"],
    );
    expect(report.verdict).toBe("hospitable_with_tradeoffs");
    expect(
      report.distribution_summary.max_disclosure_adaptation_minutes,
    ).toBeLessThanOrEqual(2);
  });

  test("negative control 4: flags accommodation achieved by uncompensated burden transfer onto maintainers", () => {
    const report = evaluateHospitalityArrangement(
      HOSPITALITY_FIXTURES["accommodation-via-burden-transfer"],
    );
    expect(report.verdict).toBe("accommodation_via_burden_transfer");
    expect(
      report.distribution_summary.maintainer_burden_transfer_count,
    ).toBeGreaterThan(0);
  });
});
