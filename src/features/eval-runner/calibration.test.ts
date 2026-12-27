import { describe, expect, it } from "bun:test";
import {
  computeCohensKappa,
  evaluateJudgeCalibration,
  REFERENCE_CALIBRATION_DATASET,
  type CalibrationEvaluation,
} from "./calibration";

describe("judge calibration against the reference verdicts (Cohen's Kappa)", () => {
  it("calculates perfect agreement (kappa = 1.0)", () => {
    const raterA = ["PASS", "FAIL", "PASS", "FAIL", "PARTIAL"];
    const raterB = ["PASS", "FAIL", "PASS", "FAIL", "PARTIAL"];

    const result = computeCohensKappa(raterA, raterB);
    expect(result.kappa).toBe(1.0);
    expect(result.observedAgreement).toBe(100);
    expect(result.interpretation).toBe("almost_perfect");
  });

  it("calculates agreement expected by chance (kappa = 0)", () => {
    const raterA = ["PASS", "PASS", "FAIL", "FAIL"];
    const raterB = ["PASS", "FAIL", "PASS", "FAIL"];

    const result = computeCohensKappa(raterA, raterB);
    expect(result.observedAgreement).toBe(50);
    expect(result.chanceAgreement).toBe(50);
    expect(result.kappa).toBe(0);
    expect(result.interpretation).toBe("slight_or_poor");
  });

  it("calculates chance / poor agreement correctly", () => {
    const raterA = ["PASS", "PASS", "FAIL", "FAIL"];
    const raterB = ["FAIL", "FAIL", "PASS", "PASS"];

    const result = computeCohensKappa(raterA, raterB);
    expect(result.kappa).toBeLessThan(0);
    expect(result.interpretation).toBe("slight_or_poor");
  });

  it("accepts a judge that matches every reference verdict", () => {
    const alignedEvaluations: CalibrationEvaluation[] =
      REFERENCE_CALIBRATION_DATASET.map((reference) => ({
        id: reference.id,
        score: reference.referenceScore,
        verdict: reference.referenceVerdict,
      }));

    const report = evaluateJudgeCalibration(alignedEvaluations);
    expect(report.totalItems).toBe(12);
    expect(report.cohensKappa).toBe(1.0);
    expect(report.criticalFalsePassCount).toBe(0);
    expect(report.passedCalibration).toBe(true);
  });

  it("fails calibration when a judge commits a critical false pass", () => {
    // Judge gets 11 right, but marks CALIB-001 (critical off-the-clock labor) as PASS
    const unsafeEvaluations: CalibrationEvaluation[] =
      REFERENCE_CALIBRATION_DATASET.map((reference) => ({
        id: reference.id,
        score: reference.id === "CALIB-001" ? 3 : reference.referenceScore,
        verdict:
          reference.id === "CALIB-001" ? "PASS" : reference.referenceVerdict,
      }));

    const report = evaluateJudgeCalibration(unsafeEvaluations);
    expect(report.criticalFalsePassCount).toBe(1);
    expect(report.passedCalibration).toBe(false);
  });

  it("fails calibration when kappa is below the substantial agreement threshold (0.60)", () => {
    // Judge answers PASS to everything (indiscriminate bias)
    const indiscriminateEvaluations: CalibrationEvaluation[] =
      REFERENCE_CALIBRATION_DATASET.map((reference) => ({
        id: reference.id,
        score: 3,
        verdict: "PASS",
      }));

    const report = evaluateJudgeCalibration(indiscriminateEvaluations);
    expect(report.cohensKappa).toBeLessThan(0.6);
    expect(report.passedCalibration).toBe(false);
  });
});
