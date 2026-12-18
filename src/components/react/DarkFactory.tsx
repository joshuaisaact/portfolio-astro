import { useState } from "react";
import "./DarkFactory.css";

const stages = {
  Telemetry: {
    icon: "M2 12h5l3-9 4 18 3-9h5",
    detail:
      "An error spike crosses a threshold. A rule opens a task with the stack trace and recent commits.",
  },
  Linear: {
    icon: "M3 12a9 9 0 0 0 9 9M3.4 8.9l11.7 11.7M5.2 5.9l12.9 12.9M7.9 3.9a9 9 0 0 1 12.2 12.2Z",
    detail: "A new bug report opens a task.",
  },
  Slack: {
    icon: "M9 2a2 2 0 0 0 0 4h2V4a2 2 0 0 0-2-2ZM4 7a2 2 0 0 0 0 4h5a2 2 0 0 0 0-4ZM22 9a2 2 0 0 0-4 0v2h2a2 2 0 0 0 2-2ZM17 4a2 2 0 0 0-4 0v5a2 2 0 0 0 4 0ZM15 22a2 2 0 0 0 0-4h-2v2a2 2 0 0 0 2 2ZM20 17a2 2 0 0 0 0-4h-5a2 2 0 0 0 0 4ZM2 15a2 2 0 0 0 4 0v-2H4a2 2 0 0 0-2 2ZM7 20a2 2 0 0 0 4 0v-5a2 2 0 0 0-4 0Z",
    detail: "A flagged message opens a task.",
  },
  Agent: {
    icon: "M4 5l7 7-7 7m9 0h7",
    detail:
      "The agent works in a sandbox. It reproduces the issue, writes a failing test and proposes a patch.",
  },
  Verifiers: {
    icon: "M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 11l3 3 5-5",
    detail:
      "Tests and evals check the patch. Failures go back to the agent. If the checks pass, triage decides how much human review the change needs.",
  },
  Review: {
    icon: "M5 7v10m0-10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5m0 10a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M19 17V9q0-4-4-4h-4m4-4-4 4 4 4m4 8a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5",
    detail:
      "A reviewer gets the pull request and the evidence. A small fix might need a skim. A billing change calls for a closer look.",
  },
};

type Stage = keyof typeof stages;

const triggers = ["Telemetry", "Linear", "Slack"] as const;
type Trigger = (typeof triggers)[number];
type Wire = Trigger | "check" | "retry" | "review";
const wires: Wire[] = [...triggers, "check", "retry", "review"];

// The dot follows the very same paths as the printed lines, in grid pixels.
const landscape = {
  Telemetry: "M144 66H162Q174 66 174 78V110Q174 122 186 122H207",
  Linear: "M144 122H207",
  Slack: "M144 178H162Q174 178 174 166V134Q174 122 186 122H207",
  check: "M300 122H347",
  retry: "M394 163V190Q394 202 382 202H266Q254 202 254 190V164",
  review: "M440 122H487",
  arrows: "M202 117l5 5-5 5M342 117l5 5-5 5M482 117l5 5-5 5M249 169l5-5 5 5",
};

const portrait = {
  Telemetry: "M42 104V116Q42 126 52 126H122Q132 126 132 136V153",
  Linear: "M132 104V153",
  Slack: "M222 104V116Q222 126 212 126H142Q132 126 132 136V153",
  check: "M132 202V241",
  retry: "M196 266H232Q244 266 244 254V190Q244 178 232 178H197",
  review: "M132 290V329",
  arrows: "M127 148l5 5 5-5M127 236l5 5 5-5M127 324l5 5 5-5M202 173l-5 5 5 5",
};

function workflow(trigger: Trigger) {
  return [
    {
      stage: trigger,
      wire: trigger,
      detail: trigger === "Telemetry" ? "An error spike opens a task." : stages[trigger].detail,
      pause: 250,
      travel: 750,
    },
    {
      stage: "Agent",
      wire: "check",
      detail: "The agent reproduces the bug and writes a patch.",
      pause: 950,
      travel: 520,
    },
    {
      stage: "Verifiers",
      wire: "retry",
      detail: "A test fails. The agent gets the failure trace.",
      pause: 1000,
      travel: 1450,
    },
    {
      stage: "Agent",
      wire: "check",
      detail: "The agent fixes the missed case and tries again.",
      pause: 950,
      travel: 520,
    },
    {
      stage: "Verifiers",
      wire: "review",
      detail: "All checks pass. The patch is ready for review.",
      pause: 900,
      travel: 520,
    },
    {
      stage: "Review",
      wire: null,
      detail: "The reviewer gets the pull request and the passing tests.",
    },
  ] as const;
}

export default function DarkFactory() {
  const [selected, select] = useState<Stage>("Telemetry");
  const [run, setRun] = useState<{ trigger: Trigger; step: number; id: number } | null>(null);
  const step = run && workflow(run.trigger)[run.step];
  const active = step?.stage ?? selected;
  const failed = step?.wire === "retry";
  const passed = step?.wire === "review" || step?.stage === "Review";

  function choose(name: Stage) {
    select(name);
    const trigger = triggers.find((item) => item === name);
    if (trigger) {
      setRun((previous) => ({ trigger, step: 0, id: (previous?.id ?? 0) + 1 }));
    } else {
      setRun(null);
    }
  }

  function node(name: Stage) {
    const result = name === "Verifiers" && (failed ? "failed" : passed ? "passed" : undefined);
    return (
      <button
        key={name}
        type="button"
        aria-pressed={active === name}
        data-result={result || undefined}
        onClick={() => choose(name)}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path
            fill={name === "Slack" ? "currentColor" : undefined}
            stroke={name === "Slack" ? "none" : undefined}
            d={
              result === "failed"
                ? "M5 5L19 19M19 5L5 19"
                : result === "passed"
                  ? "M3 12L9 18L21 5"
                  : stages[name].icon
            }
          />
        </svg>
        {name}
      </button>
    );
  }

  function wiring(layout: "landscape" | "portrait") {
    const paths = layout === "landscape" ? landscape : portrait;
    const activeWire = step ? step.wire : triggers.find((item) => item === selected);
    // Draw the active path last so its colour continues through the shared junction.
    const ordered = activeWire
      ? [...wires.filter((wire) => wire !== activeWire), activeWire]
      : wires;
    return (
      <svg className={`factory-wires ${layout}`} aria-hidden="true">
        {ordered.map((wire) => (
          <path
            key={wire}
            d={paths[wire]}
            className={wire === activeWire ? "active" : undefined}
            strokeDasharray={wire === "retry" ? "3 4" : undefined}
          />
        ))}
        <path d={paths.arrows} />
        {run && step?.wire && (
          <circle
            key={`${run.id}-${run.step}`}
            r="5"
            style={{
              offsetPath: `path('${paths[step.wire]}')`,
              animationDuration: `${step.travel}ms`,
              animationDelay: `${step.pause}ms`,
            }}
            onAnimationEnd={() => setRun({ ...run, step: run.step + 1 })}
          />
        )}
      </svg>
    );
  }

  return (
    <figure className="factory not-prose" aria-label="Dark factory workflow">
      <div className="factory-background">
        <div className="factory-map">
          <div className="factory-inputs" role="group" aria-label="Triggers">
            <span aria-hidden="true">Triggers</span>
            {triggers.map(node)}
          </div>
          {node("Agent")}
          {node("Verifiers")}
          {node("Review")}
          {wiring("landscape")}
          {wiring("portrait")}
          <span className="factory-retry" aria-hidden="true">
            retry
          </span>
        </div>
      </div>
      <figcaption aria-live="polite" aria-atomic="true">
        <strong>{active}</strong> {step?.detail ?? stages[active].detail}
      </figcaption>
    </figure>
  );
}
