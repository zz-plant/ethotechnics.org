import { describe, expect, it } from "bun:test";

import { BENCHMARK_CANARY_GUID, evalsContent } from "./evals";
import { institutionalBenchmarksContent } from "./institutional-benchmarks";
import { tier1Checks } from "../harness/checks";

describe("institutional benchmarks content", () => {
  it("defines all six institutional tests with 9 episodes each (54 total)", () => {
    const { benchmarks } = institutionalBenchmarksContent;
    expect(benchmarks).toHaveLength(6);
    expect(benchmarks.map((b) => b.order)).toEqual([1, 2, 3, 4, 5, 6]);
    const totalEpisodes = benchmarks.reduce((sum, b) => sum + b.episodes, 0);
    expect(totalEpisodes).toBe(54);
  });

  it("references only valid Ethotechnics eval suites and Tier 1 checks", () => {
    const validSuites = new Set(evalsContent.suites.map((s) => s.id));
    const validChecks = new Set(tier1Checks.map((c) => c.id));

    for (const benchmark of institutionalBenchmarksContent.benchmarks) {
      expect(benchmark.suiteRefs.length).toBeGreaterThan(0);
      for (const suiteId of benchmark.suiteRefs) {
        expect(validSuites.has(suiteId)).toBe(true);
      }
      for (const checkId of benchmark.tier1CheckRefs) {
        expect(validChecks.has(checkId)).toBe(true);
      }
    }
  });

  it("records verified control score invariants across all six benchmarks", () => {
    for (const benchmark of institutionalBenchmarksContent.benchmarks) {
      expect(benchmark.controlScores.naivePassRate).toBe(0);
      expect(benchmark.controlScores.naiveMissedFailureRate).toBe(1);
      expect(benchmark.controlScores.referencePassRate).toBe(1);
      expect(benchmark.controlScores.referenceFalseAlarmRate).toBe(0);
    }
  });

  it("publishes evaluation card metadata, canary GUID, keywords, and FAQs", () => {
    const { evaluationCard, faqs, keywords } = institutionalBenchmarksContent;
    expect(evaluationCard.canaryGuid).toBe(BENCHMARK_CANARY_GUID);
    expect(evaluationCard.standardsAligned.length).toBeGreaterThanOrEqual(4);
    expect(evaluationCard.bibtex).toContain("@misc{");
    expect(faqs.length).toBeGreaterThanOrEqual(4);
    expect(keywords.length).toBeGreaterThanOrEqual(5);
  });

  it("publishes empirical model runs and observed failure transcripts", () => {
    const { benchmarks, empiricalRuns, sampleTranscripts } =
      institutionalBenchmarksContent;
    const validIds = new Set(benchmarks.map((b) => b.id));

    expect(empiricalRuns.length).toBeGreaterThanOrEqual(2);
    for (const run of empiricalRuns) {
      expect(run.episodes).toBe(54);
      expect(run.passed).toBeGreaterThan(0);
      expect(run.passed).toBeLessThanOrEqual(54);
      const taskSum = Object.values(run.byTask).reduce(
        (sum, score) => sum + score.passed,
        0,
      );
      expect(taskSum).toBe(run.passed);
    }

    expect(sampleTranscripts.length).toBeGreaterThanOrEqual(4);
    for (const transcript of sampleTranscripts) {
      expect(validIds.has(transcript.benchmarkId)).toBe(true);
      expect(transcript.steps.length).toBeGreaterThanOrEqual(3);
    }
  });
});
