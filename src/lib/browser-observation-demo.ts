/**
 * Pure local browser observation model for /diagnostics/before-asking (#1233).
 *
 * Keeps every reading in memory only: no fingerprint, no durable ID, no storage,
 * and no transmission. Marks unavailable or imprecise browser values honestly.
 */

export type SignalCategory = "passive" | "exercise" | "opt-in";

export interface SignalReading {
  id: string;
  label: string;
  category: SignalCategory;
  observation: string;
  available: boolean;
  impreciseNote?: string;
  possibleInterpretation: string;
  whatRemainsUnknown: string;
  promptRequired: boolean;
  promptNote: string;
}

export interface PassiveSignalEnvironment {
  matchMedia?: (query: string) => { matches: boolean };
  hardwareConcurrency?: unknown;
  isExtended?: unknown;
  devicePixelRatio?: unknown;
}

export interface ContactSample {
  pointerType: string;
  width: number;
  height: number;
  pressure: number;
  pressureIsFallback: boolean;
}

export interface TapRhythmSummary {
  tapCount: number;
  meanIntervalMs: number | null;
  spreadMs: number | null;
}

export interface VisibilityLogSummary {
  currentState: "visible" | "hidden" | "unavailable";
  hiddenCount: number;
  visibleReturns: number;
}

export type MotionPermissionState =
  "idle" | "active" | "denied" | "unavailable" | "stopped";

export interface MotionReading {
  state: MotionPermissionState;
  peakMagnitude: number | null;
  sampleCount: number;
}

export interface DemoState {
  active: boolean;
  passiveSignals: SignalReading[];
  lastContact: ContactSample | null;
  tapTimestamps: number[];
  visibility: VisibilityLogSummary;
  motion: MotionReading;
}

/**
 * Reads a small set of passive browser signals available without any prompt.
 * Marks missing or privacy-coarsened values honestly instead of guessing.
 */
export function readPassiveSignals(
  env: PassiveSignalEnvironment,
): SignalReading[] {
  let reducedMotionObs = "Unavailable (matchMedia not supported)";
  let reducedMotionAvailable = false;
  try {
    if (typeof env.matchMedia === "function") {
      const reduced = env.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      reducedMotionAvailable = true;
      reducedMotionObs = reduced ? "reduce" : "no-preference";
    }
  } catch {
    reducedMotionObs = "Unavailable (media query blocked)";
  }

  let coresObs = "Unavailable in this browser";
  let coresAvailable = false;
  if (
    typeof env.hardwareConcurrency === "number" &&
    Number.isFinite(env.hardwareConcurrency) &&
    env.hardwareConcurrency > 0
  ) {
    coresAvailable = true;
    coresObs = `${Math.round(env.hardwareConcurrency)} logical processors reported`;
  }

  let extendedObs = "Unavailable (screen.isExtended not supported)";
  let extendedAvailable = false;
  if (typeof env.isExtended === "boolean") {
    extendedAvailable = true;
    extendedObs = env.isExtended
      ? "Multiple displays reported (true)"
      : "Single display reported (false)";
  }

  let pointerObs = "Unavailable (matchMedia not supported)";
  let pointerAvailable = false;
  try {
    if (typeof env.matchMedia === "function") {
      const coarse = env.matchMedia("(pointer: coarse)").matches;
      const fine = env.matchMedia("(pointer: fine)").matches;
      pointerAvailable = true;
      pointerObs = coarse
        ? "Coarse primary pointer (touch-like)"
        : fine
          ? "Fine primary pointer (mouse or trackpad)"
          : "None or unspecified";
    }
  } catch {
    pointerObs = "Unavailable (media query blocked)";
  }

  return [
    {
      id: "reduced-motion",
      label: "Reduced motion preference",
      category: "passive",
      observation: reducedMotionObs,
      available: reducedMotionAvailable,
      possibleInterpretation:
        "Often treated as a hint of motion sensitivity, vestibular discomfort, or battery-saving habits.",
      whatRemainsUnknown:
        "Accessibility preferences cannot establish a diagnosis, medical condition, or why the setting was turned on.",
      promptRequired: false,
      promptNote: "No permission prompt required.",
    },
    {
      id: "hardware-concurrency",
      label: "Logical processor count",
      category: "passive",
      observation: coresObs,
      available: coresAvailable,
      impreciseNote: coresAvailable
        ? "Browsers often cap or coarsen this integer to limit fingerprinting."
        : undefined,
      possibleInterpretation:
        "Rough hardware tier (older phone vs. desktop workstation).",
      whatRemainsUnknown:
        "Exact CPU model, device ownership, shared vs. personal computer, or whether the browser capped the count.",
      promptRequired: false,
      promptNote: "No permission prompt required.",
    },
    {
      id: "extended-display",
      label: "Extended display status",
      category: "passive",
      observation: extendedObs,
      available: extendedAvailable,
      impreciseNote: !extendedAvailable
        ? "Only Chromium-based browsers typically expose screen.isExtended."
        : undefined,
      possibleInterpretation:
        "Possible multi-monitor desk setup, docked laptop, or external presentation screen.",
      whatRemainsUnknown:
        "Whether the visitor is at home, in an office, sharing a screen, or using a virtual display.",
      promptRequired: false,
      promptNote: "No permission prompt required.",
    },
    {
      id: "pointer-precision",
      label: "Primary pointer precision",
      category: "passive",
      observation: pointerObs,
      available: pointerAvailable,
      possibleInterpretation:
        "Rough device class (touchscreen phone/tablet vs. mouse/trackpad computer).",
      whatRemainsUnknown:
        "Whether a hybrid laptop, external mouse, stylus, or assistive input switch is also attached.",
      promptRequired: false,
      promptNote: "No permission prompt required.",
    },
  ];
}

/**
 * Normalizes a pointer contact event inside the dedicated touch pad only.
 * Flags constant fallback pressure values (0 or 0.5 on mice/unsupported touch) honestly.
 */
export function buildContactSample(input: {
  pointerType?: string;
  width?: number;
  height?: number;
  pressure?: number;
}): ContactSample {
  const pointerType = input.pointerType || "unknown";
  const width =
    typeof input.width === "number" &&
    Number.isFinite(input.width) &&
    input.width > 0
      ? Math.round(input.width * 10) / 10
      : 1;
  const height =
    typeof input.height === "number" &&
    Number.isFinite(input.height) &&
    input.height > 0
      ? Math.round(input.height * 10) / 10
      : 1;
  const rawPressure =
    typeof input.pressure === "number" && Number.isFinite(input.pressure)
      ? Math.max(0, Math.min(1, input.pressure))
      : 0;
  const pressureIsFallback =
    pointerType === "mouse" || rawPressure === 0 || rawPressure === 0.5;

  return {
    pointerType,
    width,
    height,
    pressure: Math.round(rawPressure * 100) / 100,
    pressureIsFallback,
  };
}

export function contactSampleToReading(
  sample: ContactSample | null,
): SignalReading {
  if (!sample) {
    return {
      id: "contact-geometry",
      label: "Contact geometry (dedicated pad)",
      category: "exercise",
      observation:
        "No contact recorded yet. Touch or press inside the pad above.",
      available: false,
      possibleInterpretation:
        "Pointer type and contact footprint can hint at finger, stylus, or mouse input.",
      whatRemainsUnknown:
        "Finger size, grip, screen protector thickness, or whether the browser only reports a 1x1 fallback.",
      promptRequired: false,
      promptNote:
        "No permission prompt required once the user interacts with the page.",
    };
  }

  const pressureLabel = sample.pressureIsFallback
    ? `pressure ${sample.pressure} (likely browser fallback, not measured force)`
    : `pressure ${sample.pressure}`;
  return {
    id: "contact-geometry",
    label: "Contact geometry (dedicated pad)",
    category: "exercise",
    observation: `${sample.pointerType} contact: ${sample.width} x ${sample.height} px, ${pressureLabel}`,
    available: true,
    impreciseNote:
      sample.width <= 1 && sample.height <= 1
        ? "1 x 1 px usually means the browser did not measure physical contact area."
        : undefined,
    possibleInterpretation:
      "Distinguishes mouse clicks from finger or pen contact and shows rough contact footprint.",
    whatRemainsUnknown:
      "Hand size, posture, accessibility hardware, or whether the browser quantized or clamped contact area.",
    promptRequired: false,
    promptNote:
      "No permission prompt required once the user interacts with the page.",
  };
}

export function summarizeTapRhythm(timestamps: number[]): TapRhythmSummary {
  const tapCount = timestamps.length;
  if (tapCount < 2) {
    return { tapCount, meanIntervalMs: null, spreadMs: null };
  }
  const intervals: number[] = [];
  for (let i = 1; i < timestamps.length; i += 1) {
    const delta = timestamps[i] - timestamps[i - 1];
    if (Number.isFinite(delta) && delta >= 0) {
      intervals.push(delta);
    }
  }
  if (intervals.length === 0) {
    return { tapCount, meanIntervalMs: null, spreadMs: null };
  }
  const sum = intervals.reduce((acc, value) => acc + value, 0);
  const mean = sum / intervals.length;
  const min = Math.min(...intervals);
  const max = Math.max(...intervals);
  return {
    tapCount,
    meanIntervalMs: Math.round(mean),
    spreadMs: Math.round(max - min),
  };
}

export function tapRhythmToReading(timestamps: number[]): SignalReading {
  const summary = summarizeTapRhythm(timestamps);
  const observation =
    summary.tapCount === 0
      ? "No taps recorded yet. Tap or press Space/Enter on the rhythm button."
      : summary.meanIntervalMs === null
        ? "1 tap recorded. Tap at least once more to measure spacing."
        : `${summary.tapCount} taps, average ${summary.meanIntervalMs} ms apart (spread ${summary.spreadMs} ms).`;

  return {
    id: "tap-rhythm",
    label: "Tap rhythm (dedicated button)",
    category: "exercise",
    observation,
    available: summary.tapCount > 0,
    possibleInterpretation:
      "Coarse cadence between repeated presses inside a single exercise button.",
    whatRemainsUnknown:
      "Intent, fatigue, distraction, assistive switch timing, or device input latency. No typed text is captured.",
    promptRequired: false,
    promptNote: "No permission prompt required for button clicks or presses.",
  };
}

export function visibilityToReading(
  summary: VisibilityLogSummary,
): SignalReading {
  const observation =
    summary.currentState === "unavailable"
      ? "Unavailable (document.visibilityState not supported)"
      : `Current state: ${summary.currentState}. Hidden ${summary.hiddenCount} time${summary.hiddenCount === 1 ? "" : "s"}, returned ${summary.visibleReturns} time${summary.visibleReturns === 1 ? "" : "s"}.`;

  return {
    id: "visibility-change",
    label: "Tab visibility changes",
    category: "exercise",
    observation,
    available: summary.currentState !== "unavailable",
    possibleInterpretation:
      "Often used in proctoring or engagement scripts to flag tab switching or window minimizing.",
    whatRemainsUnknown:
      "A hidden tab cannot prove where someone looked, whether they stepped away, checked a password manager, or switched to a screen reader window.",
    promptRequired: false,
    promptNote: "No permission prompt required.",
  };
}

export function motionToReading(motion: MotionReading): SignalReading {
  let observation = "Not enabled. Click the opt-in motion button to test.";
  let available = false;
  if (motion.state === "unavailable") {
    observation =
      "Unavailable (DeviceMotionEvent is not supported on this device or browser).";
  } else if (motion.state === "denied") {
    observation = "Permission denied by the browser or user.";
  } else if (motion.state === "stopped") {
    observation =
      motion.sampleCount > 0 && motion.peakMagnitude !== null
        ? `Stopped after ${motion.sampleCount} samples (peak ${motion.peakMagnitude} m/s²).`
        : "Stopped. No motion samples kept.";
  } else if (motion.state === "active") {
    available = motion.sampleCount > 0;
    observation =
      motion.sampleCount > 0 && motion.peakMagnitude !== null
        ? `Active: ${motion.sampleCount} samples received (peak ${motion.peakMagnitude} m/s²).`
        : "Active: listening for device motion (stationary or no hardware sensor).";
  }

  return {
    id: "device-motion",
    label: "Device motion (separate opt-in)",
    category: "opt-in",
    observation,
    available,
    possibleInterpretation:
      "Can indicate whether a handheld device is moving, tilted, or resting on a desk.",
    whatRemainsUnknown:
      "Whether motion comes from walking, a bus, a desk vibration, or someone else holding the phone.",
    promptRequired: true,
    promptNote:
      "Requires a permission prompt on iOS Safari; many desktop and Android browsers expose it without a prompt if hardware exists.",
  };
}

export function createInitialDemoState(
  env: PassiveSignalEnvironment,
  initialVisibility: "visible" | "hidden" | "unavailable" = "visible",
): DemoState {
  return {
    active: true,
    passiveSignals: readPassiveSignals(env),
    lastContact: null,
    tapTimestamps: [],
    visibility: {
      currentState: initialVisibility,
      hiddenCount: 0,
      visibleReturns: 0,
    },
    motion: {
      state: "idle",
      peakMagnitude: null,
      sampleCount: 0,
    },
  };
}

export function resetDemoState(
  env: PassiveSignalEnvironment,
  initialVisibility: "visible" | "hidden" | "unavailable" = "visible",
): DemoState {
  return createInitialDemoState(env, initialVisibility);
}
