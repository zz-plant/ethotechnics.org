import { useEffect, useMemo, useState } from "react";
import { copyText } from "../../utils/clipboard";
import {
  downloadFile,
  isoDateStamp,
  slugifyFilename,
} from "../../utils/download";
import { ActionIcon } from "../action-icon/ActionIcon";
import {
  buildDefaultInput,
  createActionClass,
  createDependent,
  CRITICALITY_OPTIONS,
  DEPENDENT_KIND_OPTIONS,
  EXPIRY_OPTIONS,
  EXPOSURE_UNITS,
  RECENCY_OPTIONS,
  STATE_VARIABLE_QUESTIONS,
} from "./config";
import { buildReadout, buildSnapshot, runDelegationAudit } from "./auditLogic";
import { delegationAuditInputSchema } from "../../utils/readouts";
import type {
  ActionClass,
  AuditInput,
  Dependent,
  ReversibilityStatus,
} from "./types";
import "./delegationAudit.css";

const STATUS_LABEL: Record<ReversibilityStatus, string> = {
  evidenced: "Evidenced",
  "not-evidenced": "Not evidenced",
  "not-feasible": "Not feasible",
};

let idCounter = 0;
const SHARE_FALLBACK = "Copy readout and Export JSON still work.";

// The API's error strings are written for whoever reads the response. The
// person sharing a readout gets the status in words they can act on.
const shareFailureMessage = (status: number) => {
  if (status === 429) {
    return `Too many readouts saved from this connection. Wait a minute, then try again. ${SHARE_FALLBACK}`;
  }
  if (status === 413) {
    return "This readout is too long to save. Shorten what you typed, or use Export JSON.";
  }
  if (status === 503) {
    return `Saving readouts is switched off on this copy of the site. ${SHARE_FALLBACK}`;
  }
  return `The readout could not be saved. ${SHARE_FALLBACK}`;
};

const nextId = (prefix: string) => {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
};

export function DelegationAudit() {
  const [input, setInput] = useState<AuditInput>(buildDefaultInput());
  const [copied, setCopied] = useState(false);
  // Set when a /readouts/<id> link opened the tool but its answers could not
  // be loaded. Without it the form shows the sample workflow, and a reader
  // cannot tell it from the shared answers.
  const [readoutFailed, setReadoutFailed] = useState(false);
  const [share, setShare] = useState<
    | { state: "idle" }
    | { state: "saving" }
    | { state: "saved"; url: string; copied: boolean }
    | { state: "failed"; message: string }
  >({ state: "idle" });

  // A readout link (/readouts/<id>) opens the tool with the inputs it holds,
  // so the team that received it can change an answer and share again.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("readout");
    if (!id) return;
    const controller = new AbortController();
    fetch(`/readouts/${encodeURIComponent(id)}.json`, {
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((snapshot: unknown) => {
        const inputs = (snapshot as { inputs?: unknown } | null)?.inputs;
        const parsed = delegationAuditInputSchema.safeParse(inputs);
        if (parsed.success) setInput(parsed.data);
        else setReadoutFailed(true);
      })
      .catch((error: unknown) => {
        if ((error as { name?: string } | null)?.name !== "AbortError") {
          setReadoutFailed(true);
        }
      });
    return () => controller.abort();
  }, []);

  const result = useMemo(() => runDelegationAudit(input), [input]);

  const update = <Key extends keyof AuditInput>(
    key: Key,
    value: AuditInput[Key],
  ) => {
    setInput((previous) => ({ ...previous, [key]: value }));
  };

  const updateActionClass = <Key extends keyof ActionClass>(
    id: string,
    key: Key,
    value: ActionClass[Key],
  ) => {
    setInput((previous) => ({
      ...previous,
      actionClasses: previous.actionClasses.map((entry) =>
        entry.id === id ? { ...entry, [key]: value } : entry,
      ),
    }));
  };

  const updateDependent = <Key extends keyof Dependent>(
    id: string,
    key: Key,
    value: Dependent[Key],
  ) => {
    setInput((previous) => ({
      ...previous,
      dependents: previous.dependents.map((entry) =>
        entry.id === id ? { ...entry, [key]: value } : entry,
      ),
    }));
  };

  const addActionClass = () => {
    setInput((previous) => ({
      ...previous,
      actionClasses: [
        ...previous.actionClasses,
        createActionClass(nextId("ac")),
      ],
    }));
  };

  const removeActionClass = (id: string) => {
    setInput((previous) => ({
      ...previous,
      actionClasses: previous.actionClasses.filter((entry) => entry.id !== id),
    }));
  };

  const addDependent = () => {
    setInput((previous) => ({
      ...previous,
      dependents: [...previous.dependents, createDependent(nextId("dep"))],
    }));
  };

  const removeDependent = (id: string) => {
    setInput((previous) => ({
      ...previous,
      dependents: previous.dependents.filter((entry) => entry.id !== id),
    }));
  };

  const copyReadout = async () => {
    const readout = buildReadout(result, new Date().toISOString());
    if (await copyText(readout)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      downloadFile(
        `delegation-audit-${slugifyFilename(result.workflow || "workflow")}-${isoDateStamp()}.txt`,
        readout,
        "text/plain;charset=utf-8",
      );
    }
  };

  const shareReadout = async () => {
    setShare({ state: "saving" });
    try {
      const response = await fetch("/api/readouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tool_id: "delegation-audit", inputs: input }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        url?: string;
      };
      if (!response.ok || !body.url) {
        setShare({
          state: "failed",
          message: shareFailureMessage(response.status),
        });
        return;
      }
      const copied = await copyText(body.url);
      setShare({ state: "saved", url: body.url, copied });
    } catch {
      setShare({
        state: "failed",
        message: `The readout did not reach ethotechnics.org. Check your connection, then try again. ${SHARE_FALLBACK}`,
      });
    }
  };

  const exportSnapshot = () => {
    const capturedAt = new Date().toISOString();
    const snapshot = buildSnapshot(input, result, capturedAt);
    downloadFile(
      `delegation-audit-${slugifyFilename(result.workflow || "workflow")}-${capturedAt.slice(0, 10)}.json`,
      JSON.stringify(snapshot, null, 2),
      "application/json",
    );
  };

  return (
    <div className="delegation-audit" data-delegation-audit>
      {readoutFailed && (
        <p className="delegation-audit__note" role="alert">
          This shared readout could not be opened. Readouts expire a year after
          they are saved, and a link with missing characters will not open. The
          form below shows the sample workflow, not the shared answers.
        </p>
      )}
      <div className="delegation-audit__grid">
        <div className="delegation-audit__panel">
          <div className="delegation-audit__step">
            <h3 className="delegation-audit__step-title">
              The workflow you are auditing
            </h3>
            <p className="delegation-audit__step-question">
              Audit one workflow at a time. Name the piece of work the system
              takes part in, not the system.
            </p>
            <div className="delegation-audit__field">
              <label className="delegation-audit__label" htmlFor="da-workflow">
                Workflow
              </label>
              <input
                id="da-workflow"
                className="delegation-audit__input"
                type="text"
                value={input.workflow}
                onChange={(event) => update("workflow", event.target.value)}
                placeholder="e.g., Refund decisions in the support queue"
              />
            </div>
          </div>

          <div className="delegation-audit__step">
            <h3 className="delegation-audit__step-title">
              1. Capability and authority
            </h3>
            <p className="delegation-audit__step-question">
              {STATE_VARIABLE_QUESTIONS.capability}
            </p>
            <div className="delegation-audit__field">
              <label
                className="delegation-audit__label"
                htmlFor="da-capability-list"
              >
                Is there a list of what it could do, kept separate from what it
                may do?
              </label>
              <select
                id="da-capability-list"
                className="delegation-audit__select"
                value={input.capabilityListSeparate}
                onChange={(event) =>
                  update(
                    "capabilityListSeparate",
                    event.target.value as AuditInput["capabilityListSeparate"],
                  )
                }
              >
                <option value="yes">Yes, two separate lists</option>
                <option value="partial">Partly, they overlap</option>
                <option value="no">No, only a permission list</option>
              </select>
            </div>

            <p className="delegation-audit__step-question">
              {STATE_VARIABLE_QUESTIONS.authority}
            </p>
            <p className="delegation-audit__note">
              List each kind of action the system takes in this workflow, one
              per card.
            </p>
            {input.actionClasses.map((entry, index) => (
              <div className="delegation-audit__card" key={entry.id}>
                <div className="delegation-audit__card-header">
                  <h4 className="delegation-audit__card-title">
                    Action {index + 1}
                  </h4>
                  <button
                    type="button"
                    className="button ghost button--compact"
                    onClick={() => removeActionClass(entry.id)}
                  >
                    Remove
                  </button>
                </div>
                <div className="delegation-audit__field">
                  <label
                    className="delegation-audit__label"
                    htmlFor={`${entry.id}-name`}
                  >
                    What it does
                  </label>
                  <input
                    id={`${entry.id}-name`}
                    className="delegation-audit__input"
                    type="text"
                    value={entry.name}
                    onChange={(event) =>
                      updateActionClass(entry.id, "name", event.target.value)
                    }
                    placeholder="e.g., Approve a refund up to 200"
                  />
                </div>
                <div className="delegation-audit__row">
                  <div className="delegation-audit__field">
                    <label
                      className="delegation-audit__label"
                      htmlFor={`${entry.id}-authorizer`}
                    >
                      Who authorized it (leave blank if nobody can be named)
                    </label>
                    <input
                      id={`${entry.id}-authorizer`}
                      className="delegation-audit__input"
                      type="text"
                      value={entry.authorizer}
                      onChange={(event) =>
                        updateActionClass(
                          entry.id,
                          "authorizer",
                          event.target.value,
                        )
                      }
                      placeholder="e.g., Support operations lead"
                    />
                  </div>
                  <div className="delegation-audit__field">
                    <label
                      className="delegation-audit__label"
                      htmlFor={`${entry.id}-evidence`}
                    >
                      On what evidence: what had to be true for it to be allowed
                    </label>
                    <input
                      id={`${entry.id}-evidence`}
                      className="delegation-audit__input"
                      type="text"
                      value={entry.evidenceBasis}
                      onChange={(event) =>
                        updateActionClass(
                          entry.id,
                          "evidenceBasis",
                          event.target.value,
                        )
                      }
                      placeholder="e.g., Pilot accuracy review, March 2026"
                    />
                  </div>
                </div>
                <div className="delegation-audit__row">
                  <div className="delegation-audit__field">
                    <label
                      className="delegation-audit__label"
                      htmlFor={`${entry.id}-for-whom`}
                    >
                      Who it decides about
                    </label>
                    <input
                      id={`${entry.id}-for-whom`}
                      className="delegation-audit__input"
                      type="text"
                      value={entry.forWhom}
                      onChange={(event) =>
                        updateActionClass(
                          entry.id,
                          "forWhom",
                          event.target.value,
                        )
                      }
                      placeholder="e.g., Retail customers in the EU"
                    />
                  </div>
                  <div className="delegation-audit__field">
                    <label
                      className="delegation-audit__label"
                      htmlFor={`${entry.id}-expiry`}
                    >
                      Until when, or until what changes
                    </label>
                    <select
                      id={`${entry.id}-expiry`}
                      className="delegation-audit__select"
                      value={entry.expiry}
                      onChange={(event) =>
                        updateActionClass(
                          entry.id,
                          "expiry",
                          event.target.value as ActionClass["expiry"],
                        )
                      }
                    >
                      {EXPIRY_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="delegation-audit__field">
                  <label
                    className="delegation-audit__label"
                    htmlFor={`${entry.id}-checked`}
                  >
                    When was that evidence last checked?
                  </label>
                  <select
                    id={`${entry.id}-checked`}
                    className="delegation-audit__select"
                    value={entry.lastChecked}
                    onChange={(event) =>
                      updateActionClass(
                        entry.id,
                        "lastChecked",
                        event.target.value as ActionClass["lastChecked"],
                      )
                    }
                  >
                    {RECENCY_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
            <div className="delegation-audit__actions">
              <button
                type="button"
                className="button ghost button--compact"
                onClick={addActionClass}
              >
                Add an action
              </button>
            </div>
          </div>

          <div className="delegation-audit__step">
            <h3 className="delegation-audit__step-title">2. Evidence</h3>
            <p className="delegation-audit__step-question">
              {STATE_VARIABLE_QUESTIONS.evidence}
            </p>
            <div className="delegation-audit__row">
              <div className="delegation-audit__field">
                <label
                  className="delegation-audit__label"
                  htmlFor="da-policy-trigger"
                >
                  Does the policy it applies have a review trigger?
                </label>
                <select
                  id="da-policy-trigger"
                  className="delegation-audit__select"
                  value={input.policyReviewTrigger}
                  onChange={(event) =>
                    update(
                      "policyReviewTrigger",
                      event.target.value as AuditInput["policyReviewTrigger"],
                    )
                  }
                >
                  <option value="yes">Yes, written down</option>
                  <option value="no">No</option>
                  <option value="unknown">Nobody knows</option>
                </select>
              </div>
              <div className="delegation-audit__field">
                <label
                  className="delegation-audit__label"
                  htmlFor="da-policy-expiry"
                >
                  Does that policy have an expiry?
                </label>
                <select
                  id="da-policy-expiry"
                  className="delegation-audit__select"
                  value={input.policyExpiry}
                  onChange={(event) =>
                    update(
                      "policyExpiry",
                      event.target.value as AuditInput["policyExpiry"],
                    )
                  }
                >
                  <option value="yes">Yes, a date</option>
                  <option value="no">No</option>
                  <option value="unknown">Nobody knows</option>
                </select>
              </div>
            </div>
          </div>

          <div className="delegation-audit__step">
            <h3 className="delegation-audit__step-title">3. Dependency</h3>
            <p className="delegation-audit__step-question">
              {STATE_VARIABLE_QUESTIONS.dependency}
            </p>
            {input.dependents.map((entry, index) => (
              <div className="delegation-audit__card" key={entry.id}>
                <div className="delegation-audit__card-header">
                  <h4 className="delegation-audit__card-title">
                    Dependent {index + 1}
                  </h4>
                  <button
                    type="button"
                    className="button ghost button--compact"
                    onClick={() => removeDependent(entry.id)}
                  >
                    Remove
                  </button>
                </div>
                <div className="delegation-audit__row">
                  <div className="delegation-audit__field">
                    <label
                      className="delegation-audit__label"
                      htmlFor={`${entry.id}-kind`}
                    >
                      Kind
                    </label>
                    <select
                      id={`${entry.id}-kind`}
                      className="delegation-audit__select"
                      value={entry.kind}
                      onChange={(event) =>
                        updateDependent(
                          entry.id,
                          "kind",
                          event.target.value as Dependent["kind"],
                        )
                      }
                    >
                      {DEPENDENT_KIND_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="delegation-audit__field">
                    <label
                      className="delegation-audit__label"
                      htmlFor={`${entry.id}-dep-name`}
                    >
                      Name
                    </label>
                    <input
                      id={`${entry.id}-dep-name`}
                      className="delegation-audit__input"
                      type="text"
                      value={entry.name}
                      onChange={(event) =>
                        updateDependent(entry.id, "name", event.target.value)
                      }
                      placeholder="e.g., Tier 1 support queue"
                    />
                  </div>
                  <div className="delegation-audit__field">
                    <label
                      className="delegation-audit__label"
                      htmlFor={`${entry.id}-criticality`}
                    >
                      What happens to it without the system
                    </label>
                    <select
                      id={`${entry.id}-criticality`}
                      className="delegation-audit__select"
                      value={entry.criticality}
                      onChange={(event) =>
                        updateDependent(
                          entry.id,
                          "criticality",
                          event.target.value as Dependent["criticality"],
                        )
                      }
                    >
                      {CRITICALITY_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ))}
            <div className="delegation-audit__actions">
              <button
                type="button"
                className="button ghost button--compact"
                onClick={addDependent}
              >
                Add a dependent
              </button>
            </div>

            <div className="delegation-audit__row">
              <div className="delegation-audit__field">
                <label
                  className="delegation-audit__label"
                  htmlFor="da-substitution"
                >
                  Staff-weeks to run this workflow without it
                </label>
                <input
                  id="da-substitution"
                  className="delegation-audit__input"
                  type="number"
                  min={0}
                  step={1}
                  value={input.substitutionCostStaffWeeks}
                  onChange={(event) =>
                    update(
                      "substitutionCostStaffWeeks",
                      Math.max(0, Number(event.target.value) || 0),
                    )
                  }
                />
              </div>
              <div className="delegation-audit__field">
                <label className="delegation-audit__label" htmlFor="da-latency">
                  Hours from deciding to intervene to the intervention taking
                  effect
                </label>
                <input
                  id="da-latency"
                  className="delegation-audit__input"
                  type="number"
                  min={0}
                  step={1}
                  value={input.correctionLatencyHours}
                  onChange={(event) =>
                    update(
                      "correctionLatencyHours",
                      Math.max(0, Number(event.target.value) || 0),
                    )
                  }
                />
              </div>
              <div className="delegation-audit__field">
                <label
                  className="delegation-audit__label"
                  htmlFor="da-alternative"
                >
                  When was the alternative last run?
                </label>
                <select
                  id="da-alternative"
                  className="delegation-audit__select"
                  value={input.alternativeExercised}
                  onChange={(event) =>
                    update(
                      "alternativeExercised",
                      event.target.value as AuditInput["alternativeExercised"],
                    )
                  }
                >
                  {RECENCY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <p className="delegation-audit__note">{EXPOSURE_UNITS}</p>
          </div>

          <div className="delegation-audit__step">
            <h3 className="delegation-audit__step-title">
              4. Standing: who can challenge it
            </h3>
            <p className="delegation-audit__step-question">
              {STATE_VARIABLE_QUESTIONS.standing}
            </p>
            <div className="delegation-audit__field">
              <label className="delegation-audit__label" htmlFor="da-bearers">
                Who bears the errors
              </label>
              <textarea
                id="da-bearers"
                className="delegation-audit__textarea"
                value={input.errorBearingParties}
                onChange={(event) =>
                  update("errorBearingParties", event.target.value)
                }
                placeholder="The people the decisions fall on, and the staff who clean up after them"
              />
            </div>
            <div className="delegation-audit__row">
              <div className="delegation-audit__field">
                <label className="delegation-audit__label" htmlFor="da-raise">
                  Can they raise an error themselves?
                </label>
                <select
                  id="da-raise"
                  className="delegation-audit__select"
                  value={input.canRaise}
                  onChange={(event) =>
                    update(
                      "canRaise",
                      event.target.value as AuditInput["canRaise"],
                    )
                  }
                >
                  <option value="direct">Yes, directly</option>
                  <option value="via-staff">Only if a staff member does</option>
                  <option value="no">No</option>
                </select>
              </div>
              <div className="delegation-audit__field">
                <label
                  className="delegation-audit__label"
                  htmlFor="da-responder"
                >
                  Is there a named party who must answer?
                </label>
                <select
                  id="da-responder"
                  className="delegation-audit__select"
                  value={input.namedResponder}
                  onChange={(event) =>
                    update(
                      "namedResponder",
                      event.target.value as AuditInput["namedResponder"],
                    )
                  }
                >
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>
              <div className="delegation-audit__field">
                <label
                  className="delegation-audit__label"
                  htmlFor="da-deadline"
                >
                  Is there a deadline for that answer?
                </label>
                <select
                  id="da-deadline"
                  className="delegation-audit__select"
                  value={input.responseDeadline}
                  onChange={(event) =>
                    update(
                      "responseDeadline",
                      event.target.value as AuditInput["responseDeadline"],
                    )
                  }
                >
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>
              <div className="delegation-audit__field">
                <label
                  className="delegation-audit__label"
                  htmlFor="da-challenge"
                >
                  What can a successful challenge change?
                </label>
                <select
                  id="da-challenge"
                  className="delegation-audit__select"
                  value={input.challengeEffect}
                  onChange={(event) =>
                    update(
                      "challengeEffect",
                      event.target.value as AuditInput["challengeEffect"],
                    )
                  }
                >
                  <option value="system-state">
                    The system: a rule, a threshold, or a permission
                  </option>
                  <option value="own-case">Only their own case</option>
                  <option value="none">Nothing</option>
                </select>
              </div>
            </div>
          </div>

          <div className="delegation-audit__step">
            <h3 className="delegation-audit__step-title">5. Correction</h3>
            <p className="delegation-audit__step-question">
              {STATE_VARIABLE_QUESTIONS.correction}
            </p>
            <div className="delegation-audit__row">
              <div className="delegation-audit__field">
                <label className="delegation-audit__label" htmlFor="da-stop">
                  Can you halt it?
                </label>
                <select
                  id="da-stop"
                  className="delegation-audit__select"
                  value={input.canStop}
                  onChange={(event) =>
                    update(
                      "canStop",
                      event.target.value as AuditInput["canStop"],
                    )
                  }
                >
                  <option value="tested">
                    Yes, and it has been tested on this version
                  </option>
                  <option value="untested">
                    Yes, but it has not been tested
                  </option>
                  <option value="no">No</option>
                </select>
              </div>
              <div className="delegation-audit__field">
                <label
                  className="delegation-audit__label"
                  htmlFor="da-functioning"
                >
                  Can the institution keep functioning if you do?
                </label>
                <select
                  id="da-functioning"
                  className="delegation-audit__select"
                  value={input.institutionKeepsFunctioning}
                  onChange={(event) =>
                    update(
                      "institutionKeepsFunctioning",
                      event.target
                        .value as AuditInput["institutionKeepsFunctioning"],
                    )
                  }
                >
                  <option value="yes">Yes</option>
                  <option value="degraded">Yes, but degraded</option>
                  <option value="no">No</option>
                </select>
              </div>
              <div className="delegation-audit__field">
                <label
                  className="delegation-audit__label"
                  htmlFor="da-expertise"
                >
                  Does anyone still hold the expertise to run the alternative?
                </label>
                <select
                  id="da-expertise"
                  className="delegation-audit__select"
                  value={input.expertiseRetained}
                  onChange={(event) =>
                    update(
                      "expertiseRetained",
                      event.target.value as AuditInput["expertiseRetained"],
                    )
                  }
                >
                  <option value="exercised">
                    Yes, and they still practice it
                  </option>
                  <option value="held">
                    Yes, but they have not used it lately
                  </option>
                  <option value="no">No</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="delegation-audit__panel">
          <div className="delegation-audit__step">
            <h3 className="delegation-audit__step-title">
              Readout: {result.workflow}
            </h3>
            <div
              className="delegation-audit__score"
              role="status"
              aria-live="polite"
            >
              <span className="delegation-audit__score-value">
                {result.exposure.score}
              </span>
              <span className="delegation-audit__score-unit">
                Exposure, in workflow staff-week hours:{" "}
                {result.exposure.bandLabel.toLowerCase()}.
              </span>
            </div>
            <div className="delegation-audit__factors">
              <div className="delegation-audit__factor">
                <span className="delegation-audit__factor-value">
                  {result.exposure.dependencyDepth}
                </span>
                <p className="delegation-audit__factor-label">
                  Dependency depth: high and critical dependents
                </p>
              </div>
              <div className="delegation-audit__factor">
                <span className="delegation-audit__factor-value">
                  {result.exposure.substitutionCostStaffWeeks}
                </span>
                <p className="delegation-audit__factor-label">
                  Substitution cost in staff-weeks
                </p>
              </div>
              <div className="delegation-audit__factor">
                <span className="delegation-audit__factor-value">
                  {result.exposure.correctionLatencyHours}
                </span>
                <p className="delegation-audit__factor-label">
                  Correction latency in hours
                </p>
              </div>
            </div>
            <p className="delegation-audit__note">{result.exposure.reading}</p>
            <p className="delegation-audit__note">{EXPOSURE_UNITS}</p>
            <div className="delegation-audit__actions">
              <button
                type="button"
                className="button ghost button--compact"
                aria-live="polite"
                onClick={() => void copyReadout()}
              >
                <ActionIcon action="copy" />
                {copied ? "Copied" : "Copy readout"}
              </button>
              <button
                type="button"
                className="button ghost button--compact"
                onClick={exportSnapshot}
              >
                <ActionIcon action="download" />
                Export JSON
              </button>
              <button
                type="button"
                className="button primary button--compact"
                onClick={() => void shareReadout()}
                disabled={share.state === "saving"}
              >
                {share.state === "saving" ? "Saving…" : "Share readout"}
              </button>
            </div>
            <p className="delegation-audit__note">
              Share readout stores your answers, including anything you typed,
              on ethotechnics.org. Anyone with the link can open them for a
              year, and there is no way to delete them before then. Copy readout
              and Export JSON keep everything on this device.
            </p>
            {share.state === "saved" && (
              <p className="delegation-audit__note" role="status">
                {share.copied
                  ? "Link copied: "
                  : "Readout saved. Copy this link: "}
                <a href={share.url} className="delegation-audit__share-link">
                  {share.url}
                </a>
                . It holds only the answers above and reruns the audit when
                opened. It expires in a year.
              </p>
            )}
            {share.state === "failed" && (
              <p className="delegation-audit__note" role="alert">
                {share.message}
              </p>
            )}
          </div>

          <div className="delegation-audit__step">
            <h4 className="delegation-audit__step-title">
              Rating for each question
            </h4>
            <ul className="delegation-audit__variables">
              {result.variables.map((variable) => (
                <li
                  key={variable.id}
                  className={`delegation-audit__variable delegation-audit__variable--${variable.rating}`}
                >
                  <div className="delegation-audit__variable-header">
                    <h5 className="delegation-audit__variable-name sv">
                      <svg
                        className="sv__glyph"
                        width="1.1em"
                        height="1.1em"
                        aria-hidden="true"
                        focusable="false"
                      >
                        <use href={`#sv-${variable.id}`} />
                      </svg>
                      <span className="sv__label">{variable.label}</span>
                    </h5>
                    <span className="delegation-audit__pill">
                      {variable.rating} · {variable.score}/100
                    </span>
                  </div>
                  <ul className="delegation-audit__list">
                    {variable.notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>

          <div className="delegation-audit__step">
            <h4 className="delegation-audit__step-title">
              Permissions nobody can justify
            </h4>
            <p className="delegation-audit__step-question">
              Actions nobody authorized, with no evidence behind them, or with
              nobody named as the people they decide about.
            </p>
            {result.ungroundedGrants.length === 0 ? (
              <p className="delegation-audit__note">
                None recorded. Every action listed has someone who authorized
                it, evidence behind it, and a named group of people it decides
                about.
              </p>
            ) : (
              <ul className="delegation-audit__list">
                {result.ungroundedGrants.map((grant) => (
                  <li key={grant.actionClassId}>
                    <strong>{grant.actionClass}</strong>:{" "}
                    {grant.reasons.join(" ")}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="delegation-audit__step">
            <h4 className="delegation-audit__step-title">
              Reversibility verdict
            </h4>
            <ul className="delegation-audit__ladder">
              {result.reversibility.levels.map((level) => (
                <li
                  key={level.id}
                  className={`delegation-audit__rung ${
                    level.id === result.reversibility.weakest.id
                      ? "delegation-audit__rung--weakest"
                      : ""
                  }`}
                >
                  <span className="delegation-audit__status">
                    {level.label}: {STATUS_LABEL[level.status]}
                    {level.id === result.reversibility.weakest.id
                      ? " (weakest level)"
                      : ""}
                  </span>
                  <p className="delegation-audit__note">{level.reason}</p>
                </li>
              ))}
            </ul>
            <p className="delegation-audit__note">
              {result.reversibility.summary}
            </p>
          </div>

          <div className="delegation-audit__step">
            <h4 className="delegation-audit__step-title">Findings</h4>
            {result.findings.length === 0 ? (
              <p className="delegation-audit__note">
                Nothing flagged from the answers given.
              </p>
            ) : (
              <ul className="delegation-audit__variables">
                {result.findings.map((finding) => (
                  <li key={finding.id} className="delegation-audit__variable">
                    <h5 className="delegation-audit__variable-name">
                      {finding.title}
                    </h5>
                    <p className="delegation-audit__note">{finding.detail}</p>
                    <div className="delegation-audit__refs">
                      <a href={finding.clause.href}>{finding.clause.label}</a>
                      <span aria-hidden="true">·</span>
                      <a href={finding.mechanism.href}>
                        {finding.mechanism.label}
                      </a>
                      <span aria-hidden="true">·</span>
                      <a href={finding.evalSuite.href}>
                        {finding.evalSuite.label}
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DelegationAudit;
