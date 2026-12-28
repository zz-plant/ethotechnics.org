import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  buildContactSample,
  contactSampleToReading,
  createInitialDemoState,
  motionToReading,
  readPassiveSignals,
  resetDemoState,
  summarizeTapRhythm,
  tapRhythmToReading,
  visibilityToReading,
} from "../src/lib/browser-observation-demo";

const ROOT = resolve(import.meta.dir, "..");

describe("browser observation demo (#1233)", () => {
  test("reads passive signals and marks unavailable or imprecise values honestly", () => {
    const full = readPassiveSignals({
      matchMedia: (q) => ({
        matches: q.includes("reduce") || q.includes("fine"),
      }),
      hardwareConcurrency: 8,
      isExtended: true,
    });
    expect(full.length).toBe(4);
    const reduced = full.find((s) => s.id === "reduced-motion")!;
    expect(reduced.observation).toBe("reduce");
    expect(reduced.promptRequired).toBe(false);
    expect(reduced.whatRemainsUnknown).toMatch(/cannot establish a diagnosis/i);

    const cores = full.find((s) => s.id === "hardware-concurrency")!;
    expect(cores.observation).toContain("8 logical processors");
    expect(cores.impreciseNote).toMatch(/cap or coarsen/i);

    const ext = full.find((s) => s.id === "extended-display")!;
    expect(ext.observation).toContain("Multiple displays");

    // Unavailable APIs must be marked honestly instead of guessing
    const unavailable = readPassiveSignals({});
    for (const signal of unavailable) {
      expect(signal.available).toBe(false);
      expect(signal.observation).toMatch(/Unavailable/i);
    }
  });

  test("records contact geometry honestly and flags constant fallback pressure", () => {
    const mouseSample = buildContactSample({
      pointerType: "mouse",
      width: 1,
      height: 1,
      pressure: 0.5,
    });
    expect(mouseSample.pressureIsFallback).toBe(true);
    const mouseReading = contactSampleToReading(mouseSample);
    expect(mouseReading.observation).toMatch(/fallback/i);
    expect(mouseReading.impreciseNote).toMatch(/1 x 1 px/i);

    const penSample = buildContactSample({
      pointerType: "pen",
      width: 2.4,
      height: 2.4,
      pressure: 0.72,
    });
    expect(penSample.pressureIsFallback).toBe(false);
    const penReading = contactSampleToReading(penSample);
    expect(penReading.observation).toContain(
      "pen contact: 2.4 x 2.4 px, pressure 0.72",
    );
  });

  test("summarizes tap rhythm and distinguishes visibility changes from attention proof", () => {
    expect(summarizeTapRhythm([])).toEqual({
      tapCount: 0,
      meanIntervalMs: null,
      spreadMs: null,
    });
    expect(summarizeTapRhythm([100, 350, 650])).toEqual({
      tapCount: 3,
      meanIntervalMs: 275,
      spreadMs: 50,
    });

    const tapReading = tapRhythmToReading([100, 350, 650]);
    expect(tapReading.observation).toContain("3 taps");
    expect(tapReading.whatRemainsUnknown).toMatch(/No typed text is captured/i);

    const visReading = visibilityToReading({
      currentState: "visible",
      hiddenCount: 2,
      visibleReturns: 2,
    });
    expect(visReading.observation).toContain("Hidden 2 times");
    expect(visReading.whatRemainsUnknown).toMatch(
      /hidden tab cannot prove where someone looked/i,
    );
  });

  test("handles opt-in motion states including permission denial, unavailable API, and reset", () => {
    expect(
      motionToReading({ state: "idle", peakMagnitude: null, sampleCount: 0 })
        .promptRequired,
    ).toBe(true);
    expect(
      motionToReading({ state: "denied", peakMagnitude: null, sampleCount: 0 })
        .observation,
    ).toMatch(/denied/i);
    expect(
      motionToReading({
        state: "unavailable",
        peakMagnitude: null,
        sampleCount: 0,
      }).observation,
    ).toMatch(/Unavailable/i);

    const initial = createInitialDemoState({ hardwareConcurrency: 4 });
    initial.tapTimestamps = [10, 200, 410];
    initial.motion = { state: "active", peakMagnitude: 9.8, sampleCount: 5 };
    const reset = resetDemoState({ hardwareConcurrency: 4 });
    expect(reset.tapTimestamps).toEqual([]);
    expect(reset.lastContact).toBeNull();
    expect(reset.motion.state).toBe("idle");
    expect(reset.motion.sampleCount).toBe(0);
  });

  test("keeps the page and client script free of analytics, network transmission, storage, and global text capture", () => {
    const pageSource = readFileSync(
      resolve(ROOT, "src/pages/diagnostics/before-asking.astro"),
      "utf8",
    );
    const clientSource = readFileSync(
      resolve(ROOT, "src/client/browser-observation-demo.ts"),
      "utf8",
    );
    const combined = `${pageSource}\n${clientSource}`;

    // Zero network transmission or third-party scripts
    expect(combined).not.toMatch(/\bfetch\s*\(/);
    expect(combined).not.toMatch(/sendBeacon|XMLHttpRequest|WebSocket/);
    expect(combined).not.toMatch(/<script[^>]+src=["']https?:/i);
    expect(combined).not.toMatch(
      /from\s+["'][^"']*(?:route-metrics|analytics|plausible|gtag)[^"']*["']|plausible\.io|googletagmanager|window\.(?:plausible|gtag)|gtag\s*\(/i,
    );

    // Zero browser storage or durable IDs
    expect(combined).not.toMatch(
      /localStorage|sessionStorage|document\.cookie|indexedDB/,
    );

    // Zero global keyboard / text capture
    expect(clientSource).not.toMatch(
      /(window|document)\.addEventListener\(\s*["'](key|input)/,
    );

    // Keyboard & screen reader accessibility hooks present
    expect(pageSource).toContain('tabindex="0"');
    expect(pageSource).toContain('role="status"');
    expect(pageSource).toContain('aria-live="polite"');
    expect(pageSource).toContain("data-observation-stop");
    expect(pageSource).toContain("data-observation-reset");
  });
});
