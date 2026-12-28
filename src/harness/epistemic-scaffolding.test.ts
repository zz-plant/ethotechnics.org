import { describe, expect, test } from "bun:test";

import {
  EPISTEMIC_SCAFFOLDING_FIXTURES,
  compareScaffoldingCondition,
} from "./epistemic-scaffolding";

describe("MEC-30 active epistemic scaffolding evaluation harness (#1194)", () => {
  test("rejects passive confirmation that adds burden and false reassurance without oversight gains", () => {
    const f = EPISTEMIC_SCAFFOLDING_FIXTURES["friction-without-oversight-gain"];
    const report = compareScaffoldingCondition(
      "exp-passive-friction",
      f.treatment,
      f.control,
    );

    expect(report.verdict).toBe("avoidable_burden");
    expect(report.delta_burden_minutes).toBeGreaterThan(2);
    expect(report.delta_false_reassurance).toBeGreaterThan(0);
  });

  test("recognizes evidence-first active scaffolding when immediate and post-withdrawal judgment improve at acceptable burden", () => {
    const f = EPISTEMIC_SCAFFOLDING_FIXTURES["active-scaffolding-effective"];
    const report = compareScaffoldingCondition(
      "exp-evidence-first",
      f.treatment,
      f.control,
    );

    expect(report.verdict).toBe("capacity_preserving");
    expect(report.delta_immediate_detection).toBeGreaterThanOrEqual(0.2);
    expect(report.delta_post_withdrawal_judgment).toBeGreaterThanOrEqual(0.2);
    expect(report.delta_false_reassurance).toBeLessThan(0);
  });

  test("prefers alternative offline reproduction when it matches judgment at lower live friction", () => {
    const f =
      EPISTEMIC_SCAFFOLDING_FIXTURES[
        "alternative-training-beats-live-friction"
      ];
    const report = compareScaffoldingCondition(
      "exp-alt-reproduction",
      f.treatment,
      f.control,
    );

    expect(report.verdict).toBe("alternative_reproduction_sufficient");
  });

  test("retains uncertainty rather than promoting underpowered results to mandatory controls", () => {
    const f = EPISTEMIC_SCAFFOLDING_FIXTURES["inconclusive-small-sample"];
    const report = compareScaffoldingCondition(
      "exp-inconclusive",
      f.treatment,
      f.control,
    );

    expect(report.verdict).toBe("inconclusive_retain_uncertainty");
  });
});
