/**
 * Local-only client controller for /diagnostics/before-asking (#1233).
 *
 * Strictly in-memory: zero analytics, zero network calls, zero browser storage,
 * and zero global input listeners outside the dedicated exercise elements.
 */

import {
  buildContactSample,
  contactSampleToReading,
  createInitialDemoState,
  motionToReading,
  resetDemoState,
  tapRhythmToReading,
  visibilityToReading,
  type DemoState,
  type PassiveSignalEnvironment,
  type SignalReading,
} from "../lib/browser-observation-demo";

type DeviceMotionConstructorWithPermission = typeof DeviceMotionEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

function readCurrentEnvironment(): PassiveSignalEnvironment {
  return {
    matchMedia:
      typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? (q) => window.matchMedia(q)
        : undefined,
    hardwareConcurrency:
      typeof navigator !== "undefined"
        ? navigator.hardwareConcurrency
        : undefined,
    isExtended:
      typeof window !== "undefined" && window.screen
        ? (window.screen as Screen & { isExtended?: unknown }).isExtended
        : undefined,
    devicePixelRatio:
      typeof window !== "undefined" ? window.devicePixelRatio : undefined,
  };
}

function readVisibilityState(): "visible" | "hidden" | "unavailable" {
  if (typeof document === "undefined" || !document.visibilityState) {
    return "unavailable";
  }
  return document.visibilityState === "hidden" ? "hidden" : "visible";
}

function renderReadingRows(
  container: HTMLElement | null,
  readings: SignalReading[],
): void {
  if (!container) return;
  container.replaceChildren();
  for (const reading of readings) {
    const tr = document.createElement("tr");

    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = reading.label;
    tr.appendChild(th);

    const obsTd = document.createElement("td");
    const obsStrong = document.createElement("div");
    obsStrong.textContent = reading.observation;
    obsTd.appendChild(obsStrong);
    if (reading.impreciseNote) {
      const note = document.createElement("div");
      note.className = "small muted";
      note.textContent = reading.impreciseNote;
      obsTd.appendChild(note);
    }
    tr.appendChild(obsTd);

    const interpTd = document.createElement("td");
    interpTd.textContent = reading.possibleInterpretation;
    tr.appendChild(interpTd);

    const unknownTd = document.createElement("td");
    unknownTd.textContent = reading.whatRemainsUnknown;
    tr.appendChild(unknownTd);

    const promptTd = document.createElement("td");
    promptTd.textContent = reading.promptNote;
    tr.appendChild(promptTd);

    container.appendChild(tr);
  }
}

export function initBrowserObservationDemo(root: HTMLElement): () => void {
  const passiveBody = root.querySelector<HTMLElement>("[data-passive-body]");
  const interactiveBody = root.querySelector<HTMLElement>(
    "[data-interactive-body]",
  );
  const statusEl = root.querySelector<HTMLElement>("[data-demo-status]");
  const padEl = root.querySelector<HTMLElement>("[data-observation-pad]");
  const tapBtn = root.querySelector<HTMLButtonElement>("[data-tap-button]");
  const motionBtn = root.querySelector<HTMLButtonElement>(
    "[data-motion-opt-in]",
  );
  const stopBtn = root.querySelector<HTMLButtonElement>(
    "[data-observation-stop]",
  );
  const resetBtn = root.querySelector<HTMLButtonElement>(
    "[data-observation-reset]",
  );

  let state: DemoState = createInitialDemoState(
    readCurrentEnvironment(),
    readVisibilityState(),
  );
  let motionAttached = false;

  const announce = (message: string) => {
    if (statusEl) {
      statusEl.textContent = message;
    }
  };

  const renderAll = () => {
    renderReadingRows(passiveBody, state.passiveSignals);
    renderReadingRows(interactiveBody, [
      contactSampleToReading(state.lastContact),
      tapRhythmToReading(state.tapTimestamps),
      visibilityToReading(state.visibility),
      motionToReading(state.motion),
    ]);
    if (stopBtn) {
      stopBtn.textContent = state.active
        ? "Stop observing"
        : "Resume observing";
      stopBtn.setAttribute("aria-pressed", String(!state.active));
    }
    if (padEl) {
      padEl.setAttribute("aria-disabled", String(!state.active));
    }
    if (tapBtn) {
      tapBtn.disabled = !state.active;
    }
    if (motionBtn) {
      motionBtn.disabled = !state.active || state.motion.state === "active";
    }
  };

  const onMotion = (event: DeviceMotionEvent) => {
    if (!state.active || state.motion.state !== "active") return;
    const accel = event.accelerationIncludingGravity ?? event.acceleration;
    const x = accel?.x ?? 0;
    const y = accel?.y ?? 0;
    const z = accel?.z ?? 0;
    const mag = Math.round(Math.hypot(x, y, z) * 10) / 10;
    state.motion = {
      state: "active",
      sampleCount: state.motion.sampleCount + 1,
      peakMagnitude:
        state.motion.peakMagnitude === null
          ? mag
          : Math.max(state.motion.peakMagnitude, mag),
    };
    renderAll();
  };

  const detachMotion = () => {
    if (motionAttached && typeof window !== "undefined") {
      window.removeEventListener("devicemotion", onMotion);
      motionAttached = false;
    }
  };

  const onPadPointerDown = (event: PointerEvent) => {
    if (!state.active) return;
    state.lastContact = buildContactSample({
      pointerType: event.pointerType,
      width: event.width,
      height: event.height,
      pressure: event.pressure,
    });
    renderAll();
    announce(
      `Recorded ${state.lastContact.pointerType} contact (${state.lastContact.width} by ${state.lastContact.height} pixels).`,
    );
  };

  const onPadKeyDown = (event: KeyboardEvent) => {
    if (!state.active) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      state.lastContact = buildContactSample({
        pointerType: "keyboard",
        width: 1,
        height: 1,
        pressure: 0,
      });
      renderAll();
      announce(
        "Recorded keyboard activation on the contact pad (no physical touch area available).",
      );
    }
  };

  const onTap = () => {
    if (!state.active) return;
    const now =
      typeof performance !== "undefined" ? performance.now() : Date.now();
    state.tapTimestamps = [...state.tapTimestamps.slice(-19), now];
    renderAll();
    announce(`Recorded tap ${state.tapTimestamps.length}.`);
  };

  const onVisibilityChange = () => {
    if (!state.active) return;
    const next = readVisibilityState();
    if (next === "hidden") {
      state.visibility = {
        ...state.visibility,
        currentState: "hidden",
        hiddenCount: state.visibility.hiddenCount + 1,
      };
    } else if (next === "visible") {
      state.visibility = {
        ...state.visibility,
        currentState: "visible",
        visibleReturns: state.visibility.visibleReturns + 1,
      };
    }
    renderAll();
  };

  const onMotionOptIn = async () => {
    if (!state.active) return;
    if (
      typeof window === "undefined" ||
      typeof DeviceMotionEvent === "undefined"
    ) {
      state.motion = {
        state: "unavailable",
        peakMagnitude: null,
        sampleCount: 0,
      };
      renderAll();
      announce("Device motion is unavailable in this browser.");
      return;
    }
    const ctor = DeviceMotionEvent as DeviceMotionConstructorWithPermission;
    if (typeof ctor.requestPermission === "function") {
      try {
        const result = await ctor.requestPermission();
        if (result !== "granted") {
          state.motion = {
            state: "denied",
            peakMagnitude: null,
            sampleCount: 0,
          };
          renderAll();
          announce("Device motion permission was denied.");
          return;
        }
      } catch {
        state.motion = { state: "denied", peakMagnitude: null, sampleCount: 0 };
        renderAll();
        announce("Device motion permission was denied.");
        return;
      }
    }
    state.motion = { state: "active", peakMagnitude: null, sampleCount: 0 };
    if (!motionAttached) {
      window.addEventListener("devicemotion", onMotion);
      motionAttached = true;
    }
    renderAll();
    announce("Device motion check enabled locally.");
  };

  const onStopToggle = () => {
    if (state.active) {
      state.active = false;
      detachMotion();
      if (state.motion.state === "active") {
        state.motion = { ...state.motion, state: "stopped" };
      }
      renderAll();
      announce(
        "Observation stopped. All exercise and sensor listeners are paused.",
      );
    } else {
      state.active = true;
      renderAll();
      announce("Observation resumed locally.");
    }
  };

  const onReset = () => {
    detachMotion();
    state = resetDemoState(readCurrentEnvironment(), readVisibilityState());
    renderAll();
    announce("All local readings have been cleared.");
  };

  padEl?.addEventListener("pointerdown", onPadPointerDown);
  padEl?.addEventListener("keydown", onPadKeyDown);
  tapBtn?.addEventListener("click", onTap);
  motionBtn?.addEventListener("click", () => {
    void onMotionOptIn();
  });
  stopBtn?.addEventListener("click", onStopToggle);
  resetBtn?.addEventListener("click", onReset);
  document.addEventListener("visibilitychange", onVisibilityChange);

  renderAll();

  return () => {
    detachMotion();
    padEl?.removeEventListener("pointerdown", onPadPointerDown);
    padEl?.removeEventListener("keydown", onPadKeyDown);
    tapBtn?.removeEventListener("click", onTap);
    document.removeEventListener("visibilitychange", onVisibilityChange);
  };
}

const rootEl = document.querySelector<HTMLElement>("[data-observation-demo]");
if (rootEl) {
  initBrowserObservationDemo(rootEl);
}
