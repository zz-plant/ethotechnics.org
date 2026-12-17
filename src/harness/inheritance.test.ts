import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, test } from "bun:test";

import {
  formatErrors,
  validate,
  type JsonSchema,
} from "../test/validate-schema";
import { INHERITANCE_FIXTURES, evaluateInheritance } from "./inheritance";

const standardsDir = join(import.meta.dir, "..", "..", "public", "standards");
const schema = JSON.parse(
  readFileSync(
    join(standardsDir, "inheritance-evidence-record.schema.json"),
    "utf8",
  ),
) as JsonSchema;

describe("inheritance specification checker (#1201)", () => {
  test("all fixtures validate against inheritance-evidence-record.schema.json", () => {
    for (const fixture of Object.values(INHERITANCE_FIXTURES)) {
      const errors = validate(schema, fixture);
      expect(errors, `${fixture.record_id}: ${formatErrors(errors)}`).toEqual(
        [],
      );
    }
  });

  test("covers all five institutional succession transition types", () => {
    const types = new Set(
      Object.values(INHERITANCE_FIXTURES).map(
        (f) => f.successor_scope.transition_type,
      ),
    );
    expect(types).toEqual(
      new Set([
        "handover",
        "vendor_migration",
        "caregiver_staff_turnover",
        "eligibility_change",
        "specialized_support_withdrawal",
      ]),
    );
  });

  test("flags counterexample where nominal entitlement persists but practical access vanishes", () => {
    const report = evaluateInheritance(
      INHERITANCE_FIXTURES["nominal-entitlement-practical-loss"],
    );

    expect(report.verdict).toBe("nominal_entitlement_practical_loss");
    expect(report.compulsory_re_earning_barriers).toContain(
      "compulsory_reapplication",
    );
    expect(report.compulsory_re_earning_barriers).toContain(
      "compulsory_new_disclosure",
    );
    expect(report.corrective_authority_intact).toBe(false);
  });

  test("accepts justified change that preserves equivalent protection by another means", () => {
    const report = evaluateInheritance(
      INHERITANCE_FIXTURES["justified-equivalent-means"],
    );

    expect(report.verdict).toBe("equivalent_protection_preserved");
    expect(report.compulsory_re_earning_barriers).toEqual([]);
    expect(report.corrective_authority_intact).toBe(true);
  });

  test("passes automatic continuity across handover and eligibility transitions", () => {
    expect(
      evaluateInheritance(INHERITANCE_FIXTURES["handover-automatic-continuity"])
        .verdict,
    ).toBe("automatic_continuity_preserved");
    expect(
      evaluateInheritance(
        INHERITANCE_FIXTURES["eligibility-transition-preserved"],
      ).verdict,
    ).toBe("automatic_continuity_preserved");
  });
});
