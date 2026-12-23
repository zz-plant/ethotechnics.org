import { useMemo, useState } from "react";
import { commissionedWork } from "../../content/commissioned-work";
import { ActionIcon } from "../action-icon/ActionIcon";
import {
  burdenCategories,
  burdenDrivers,
  MAX_DRIVER_SCORE,
  SEGMENT_IMBALANCE_THRESHOLD,
} from "./config";
import {
  buildDefaultRatings,
  calculateBurdenModel,
  categoryDescription,
} from "./modelUtils";
import type { BurdenRatings } from "./types";
import "./burdenModeler.css";

const burdenLevelCopy = {
  Healthy: {
    label: "Healthy",
    description:
      "Burden is manageable. Review runbooks and guardrails on a schedule so it stays that way.",
  },
  Watch: {
    label: "Watch",
    description:
      "Burden is rising. Pick one hotspot to mitigate before the next release cycle.",
  },
  Overloaded: {
    label: "Overloaded",
    description:
      "Burden is compounding. Move work off the top hotspots, add buffer capacity, and bring in operations staff.",
  },
} as const;

const ratingDescriptors = [
  "Resting",
  "Light",
  "Manageable",
  "Heavy",
  "Unsustainable",
];

const descriptorForRating = (rating: number) => {
  const bucket = Math.min(
    ratingDescriptors.length - 1,
    Math.floor((rating / MAX_DRIVER_SCORE) * 4),
  );
  return ratingDescriptors[bucket];
};

const deltaLabel = (delta: number) => {
  if (delta === 0) return "At the average";
  if (delta > 0) return `+${delta} pts above average`;
  return `${Math.abs(delta)} pts below average`;
};

const buildSnapshot = (
  scenario: string,
  ratings: BurdenRatings,
  results: ReturnType<typeof calculateBurdenModel>,
) => ({
  scenario,
  capturedAt: new Date().toISOString(),
  ratings,
  results,
});

const buildMarkdownMemo = (
  scenario: string,
  results: ReturnType<typeof calculateBurdenModel>,
) => {
  const date = new Date().toISOString().slice(0, 10);
  const name = scenario.trim() || "Scenario";
  const categoryLines = results.categoryScores
    .map(
      (cat) => `- **${cat.label}:** ${cat.value}% (${deltaLabel(cat.delta)})`,
    )
    .join("\n");
  const hotspotLines = results.hotspots
    .map((hotspot, index) => {
      const mitigations = hotspot.mitigations
        .map((item) => `  - ${item}`)
        .join("\n");
      return `${index + 1}. **${hotspot.label}** — rating ${hotspot.rating}/${MAX_DRIVER_SCORE} (${descriptorForRating(hotspot.rating)} load; -${hotspot.reliefEstimate} index ${hotspot.reliefEstimate === 1 ? "pt" : "pts"} if eliminated)\n${mitigations}`;
    })
    .join("\n");

  return [
    `# Workload burden readout: ${name}`,
    "",
    `- **Date:** ${date}`,
    `- **Burden index:** ${results.burdenIndex}/100 (${burdenLevelCopy[results.burdenLevel].label})`,
    `- **Assessment:** ${burdenLevelCopy[results.burdenLevel].description}`,
    "",
    "## Category breakdown",
    categoryLines,
    "",
    "## Top hotspots and mitigations",
    hotspotLines,
    "",
    "---",
    "Generated locally with Ethotechnics Workload Modeler (https://ethotechnics.org/diagnostics/burden-modeler). Scores reflect team ratings, not an external audit.",
  ].join("\n");
};

export function BurdenModeler() {
  const [scenario, setScenario] = useState("Baseline");
  const [ratings, setRatings] = useState<BurdenRatings>(buildDefaultRatings());
  const [copiedMemo, setCopiedMemo] = useState(false);

  const results = useMemo(() => calculateBurdenModel(ratings), [ratings]);
  const averageRating = useMemo(() => {
    const values = Object.values(ratings);
    if (!values.length) return 0;
    return values.reduce((sum, value) => sum + value, 0) / values.length;
  }, [ratings]);
  const topCategory = useMemo(() => {
    if (!results.categoryScores.length) return null;
    return results.categoryScores.reduce((leader, score) =>
      score.value > leader.value ? score : leader,
    );
  }, [results.categoryScores]);

  const [confirmReset, setConfirmReset] = useState(false);

  const updateRating = (driverId: keyof BurdenRatings, value: number) => {
    setRatings((prev) => ({ ...prev, [driverId]: value }));
  };
  const resetModeler = () => {
    setScenario("Baseline");
    setRatings(buildDefaultRatings());
  };
  const handleResetClick = () => {
    if (confirmReset) {
      resetModeler();
      setConfirmReset(false);
    } else {
      setConfirmReset(true);
      setTimeout(() => {
        setConfirmReset(false);
      }, 3000);
    }
  };
  const exportSnapshot = () => {
    const snapshot = buildSnapshot(scenario || "Scenario", ratings, results);
    const fileSafeScenario = (scenario || "scenario")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    const timestamp = new Date().toISOString().slice(0, 10);
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `burden-snapshot-${fileSafeScenario}-${timestamp}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };
  const copyMarkdownMemo = async () => {
    const memo = buildMarkdownMemo(scenario, results);
    try {
      await navigator.clipboard.writeText(memo);
      setCopiedMemo(true);
      setTimeout(() => setCopiedMemo(false), 2500);
    } catch {
      downloadMarkdownMemo();
    }
  };
  const downloadMarkdownMemo = () => {
    const memo = buildMarkdownMemo(scenario, results);
    const fileSafeScenario = (scenario || "scenario")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    const timestamp = new Date().toISOString().slice(0, 10);
    const blob = new Blob([memo], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `burden-memo-${fileSafeScenario}-${timestamp}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="panel panel--glass burden-modeler" data-burden-modeler>
      {/* The page's run section carries the heading; a second h2 here made
          two sibling sections out of one. */}
      <div className="burden-modeler__header">
        <p className="muted">
          Rate from 0 to 10 how much operational and cognitive load each driver
          adds to your scenario. The model returns a burden index, ranks the
          hotspots, and lists mitigations. Each mitigation shows how far the
          index would fall if that driver were zero; that is arithmetic on your
          ratings, not a measured result.
        </p>
      </div>

      <div className="burden-modeler__grid">
        <div className="burden-modeler__inputs">
          <div className="input-card">
            <label className="input-card__label" htmlFor="scenario-name">
              Scenario name
            </label>
            <p className="muted small">
              Name a release, queue, or incident stream so the export says what
              was rated.
            </p>
            <input
              id="scenario-name"
              className="input"
              name="scenario"
              value={scenario}
              onChange={(event) => setScenario(event.target.value)}
              placeholder="e.g., Q3 release train or support queue"
            />
          </div>

          <div className="input-card input-card--legend">
            <div className="input-card__header">
              <div>
                <p className="eyebrow">Rating scale</p>
                <p className="muted small">0 = resting, 10 = unsustainable.</p>
              </div>
              <button
                type="button"
                className={`button ghost button--compact ${confirmReset ? "button--warning" : ""}`}
                onClick={handleResetClick}
                style={
                  confirmReset
                    ? { borderColor: "var(--accent)", color: "var(--accent)" }
                    : {}
                }
              >
                {confirmReset ? "Confirm reset" : "Reset inputs"}
              </button>
            </div>
            <div className="scale-legend">
              <div className="scale-legend__bar" aria-hidden="true" />
              <div className="scale-legend__labels">
                <span>0</span>
                <span>2</span>
                <span>5</span>
                <span>8</span>
                <span>10</span>
              </div>
              <div className="scale-legend__descriptors">
                {ratingDescriptors.map((descriptor) => (
                  <span key={descriptor}>{descriptor}</span>
                ))}
              </div>
            </div>
          </div>

          {burdenCategories.map((category) => (
            <div key={category.id} className="input-card">
              <div className="input-card__header">
                <div>
                  <p className="eyebrow">{category.label}</p>
                  <p className="muted small">{category.description}</p>
                </div>
                <div className="badge">
                  {
                    results.categoryScores.find(
                      (score) => score.id === category.id,
                    )?.value
                  }
                  %
                </div>
              </div>

              <div className="input-card__body">
                {burdenDrivers
                  .filter((driver) => driver.category === category.id)
                  .map((driver) => (
                    <div key={driver.id} className="slider">
                      <div className="slider__header">
                        <div>
                          <p className="slider__label">{driver.label}</p>
                          <p className="muted small">{driver.prompt}</p>
                        </div>
                        <div
                          className="slider__value"
                          aria-live="polite"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "var(--space-2)",
                          }}
                        >
                          <input
                            type="number"
                            min={0}
                            max={MAX_DRIVER_SCORE}
                            step={1}
                            value={ratings[driver.id]}
                            onChange={(event) => {
                              let val = Number(event.target.value);
                              if (isNaN(val)) return;
                              if (val < 0) val = 0;
                              if (val > MAX_DRIVER_SCORE)
                                val = MAX_DRIVER_SCORE;
                              updateRating(driver.id, val);
                            }}
                            style={{
                              width: "48px",
                              textAlign: "center",
                              border: "1px solid var(--border)",
                              borderRadius: "var(--radius-xs)",
                              background: "var(--panel)",
                              color: "var(--text)",
                              fontSize: "var(--text-sm)",
                              padding: "2px",
                            }}
                            aria-label={`Numeric input for ${driver.label}`}
                          />
                          <span className="muted">
                            {descriptorForRating(ratings[driver.id])}
                          </span>
                        </div>
                      </div>

                      <input
                        type="range"
                        min={0}
                        max={MAX_DRIVER_SCORE}
                        step={1}
                        value={ratings[driver.id]}
                        onChange={(event) =>
                          updateRating(driver.id, Number(event.target.value))
                        }
                        aria-label={`Rate ${driver.label}`}
                      />
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>

        <div className="burden-modeler__results">
          <div className="result-card">
            <div className="result-card__header">
              <p className="eyebrow">{scenario || "Scenario"}</p>
              <h3>Burden index</h3>
              <p className="muted small">
                Composite score across task load, cognitive friction, and risk
                exposure.
              </p>
            </div>
            <div className="burden-meter" role="status" aria-live="polite">
              <div className="burden-meter__value">{results.burdenIndex}</div>
              <div
                className={`burden-meter__badge burden-meter__badge--${results.burdenLevel.toLowerCase()}`}
              >
                {burdenLevelCopy[results.burdenLevel].label}
              </div>
            </div>
            <p className="muted">
              {burdenLevelCopy[results.burdenLevel].description}
            </p>

            <div className="result-card__summary">
              <div className="summary-item">
                <p className="muted small">Average rating</p>
                <p className="summary-item__value">
                  {averageRating.toFixed(1)}
                </p>
              </div>
              <div className="summary-item">
                <p className="muted small">Top category</p>
                <p className="summary-item__value">
                  {topCategory?.label ?? "—"}
                </p>
              </div>
              <div className="summary-item">
                <p className="muted small">Top driver</p>
                <p className="summary-item__value">
                  {results.hotspots[0]?.label ?? "—"}
                </p>
              </div>
            </div>

            <div className="result-card__grid">
              {results.categoryScores.map((category) => (
                <div key={category.id} className="result-card__stat">
                  <p className="muted small">{category.label}</p>
                  <p className="result-card__stat-value">{category.value}%</p>
                  <p className="muted small">
                    {categoryDescription(category.id)}
                  </p>
                </div>
              ))}
            </div>

            <div className="actions">
              <button
                type="button"
                className="button ghost button--compact"
                onClick={() => {
                  void copyMarkdownMemo();
                }}
              >
                <ActionIcon action="copy" />
                {copiedMemo ? "Copied memo" : "Copy Markdown memo"}
              </button>
              <button
                type="button"
                className="button ghost button--compact"
                onClick={downloadMarkdownMemo}
              >
                <ActionIcon action="download" />
                Download .md
              </button>
              <button
                type="button"
                className="button ghost button--compact"
                onClick={exportSnapshot}
              >
                <ActionIcon action="download" />
                Export JSON
              </button>
            </div>
          </div>

          <div className="result-card">
            <div className="result-card__header">
              <div>
                <p className="eyebrow">Categories</p>
                <h3>Categories against their average</h3>
                <p className="muted small">
                  Each category&apos;s score against the average of all three. A
                  gap of {SEGMENT_IMBALANCE_THRESHOLD} points or more is
                  flagged.
                </p>
              </div>
            </div>

            <div
              className="segment-table"
              role="table"
              aria-label="Categories against their average"
            >
              <div
                className="segment-table__row segment-table__row--header"
                role="row"
              >
                <span role="columnheader">Category</span>
                <span role="columnheader">Score</span>
                <span role="columnheader">Gap from average</span>
                <span role="columnheader">Flag</span>
              </div>
              {results.topSegments.map((segment) => (
                <div key={segment.id} className="segment-table__row" role="row">
                  <span role="cell">{segment.label}</span>
                  <span role="cell">{segment.value}%</span>
                  <span role="cell">{deltaLabel(segment.delta)}</span>
                  <span role="cell">
                    {segment.isImbalanced ? (
                      <span className="badge badge--warning">Imbalance</span>
                    ) : (
                      <span className="muted small">Stable</span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="result-card">
            <div className="result-card__header">
              <p className="eyebrow">Hotspots</p>
              <h3>Where burden is peaking</h3>
              <p className="muted small">
                The three drivers with the highest weighted scores, each with
                mitigations.
              </p>
            </div>

            <ol className="hotspot-list">
              {results.hotspots.map((hotspot) => (
                <li key={hotspot.id} className="hotspot">
                  <div className="hotspot__meta">
                    <p className="hotspot__label">{hotspot.label}</p>
                    <p className="muted small">
                      {descriptorForRating(hotspot.rating)} load
                    </p>
                  </div>
                  <div className="hotspot__bar" aria-hidden="true">
                    <div
                      className="hotspot__bar-fill"
                      style={{
                        width: `${Math.min(100, Math.round((hotspot.rating / MAX_DRIVER_SCORE) * 100))}%`,
                      }}
                    />
                  </div>
                  <div className="hotspot__relief">
                    <span className="badge badge--ghost">
                      {hotspot.reliefEstimate} index{" "}
                      {hotspot.reliefEstimate === 1 ? "point" : "points"} if
                      this driver were zero (a formula, not an observed change)
                    </span>
                    <span className="muted small">
                      {categoryDescription(hotspot.category)}
                    </span>
                  </div>
                  <ul className="muted small hotspot__mitigations">
                    {hotspot.mitigations.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>

          <div className="result-card result-card--cta">
            <div>
              <p className="eyebrow">Outside help</p>
              <h3>Running a healthcare AI system?</h3>
              <p className="muted">
                If the index reads Overloaded, a safeguards review lists the
                gaps, ranked by the harm they could do.{" "}
                {commissionedWork.provider}, {commissionedWork.disclosure}, does
                them under commission.
              </p>
            </div>
            <a
              className="button primary"
              href={commissionedWork.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {commissionedWork.linkLabel}
              <ActionIcon action="external" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BurdenModeler;
