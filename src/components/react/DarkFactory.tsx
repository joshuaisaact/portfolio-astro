import { useState } from "react";
import "./DarkFactory.css";

const stages = {
  Telemetry: {
    icon: "M2 12h5l3-9 4 18 3-9h5",
    detail:
      "An error spike crosses a threshold. A rule opens a task with the stack trace and recent commits.",
  },
  "Linear tickets": {
    icon: "M3 12a9 9 0 0 0 9 9M3.4 8.9l11.7 11.7M5.2 5.9l12.9 12.9M7.9 3.9a9 9 0 0 1 12.2 12.2Z",
    detail:
      "A ticket marked for the factory becomes a task. Its description and acceptance criteria go to the agent.",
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

type Trigger = "Telemetry" | "Linear tickets";
type Wire = Trigger | "check" | "retry" | "review";

// The dot follows the very same paths as the printed lines, in grid pixels.
const landscape = {
  Telemetry: "M144 72H162Q174 72 174 84V88Q174 100 186 100H207",
  "Linear tickets": "M144 128H162Q174 128 174 116V112Q174 100 186 100H207",
  check: "M300 100H347",
  retry: "M394 141V168Q394 180 382 180H266Q254 180 254 168V142",
  review: "M440 100H487",
  arrows: "M202 95l5 5-5 5M342 95l5 5-5 5M482 95l5 5-5 5M249 147l5-5 5 5",
};

const portrait = {
  Telemetry: "M64 84V96Q64 106 74 106H122Q132 106 132 116V133",
  "Linear tickets": "M200 84V96Q200 106 190 106H142Q132 106 132 116V133",
  check: "M132 182V221",
  retry: "M196 246H232Q244 246 244 234V170Q244 158 232 158H197",
  review: "M132 270V309",
  arrows: "M127 128l5 5 5-5M127 216l5 5 5-5M127 304l5 5 5-5M202 153l-5 5 5 5",
};

function workflow(trigger: Trigger) {
  return [
    {
      stage: trigger,
      wire: trigger,
      detail:
        trigger === "Telemetry" ? "An error spike opens a task." : "A new bug report opens a task.",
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
    if (name === "Telemetry" || name === "Linear tickets") {
      setRun((previous) => ({ trigger: name, step: 0, id: (previous?.id ?? 0) + 1 }));
    } else {
      setRun(null);
    }
  }

  function node(name: Stage) {
    const result = name === "Verifiers" && (failed ? "failed" : passed ? "passed" : undefined);
    return (
      <button
        type="button"
        aria-pressed={active === name}
        data-result={result || undefined}
        onClick={() => choose(name)}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path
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
    const wires: Wire[] = ["Telemetry", "Linear tickets", "check", "retry", "review"];
    return (
      <svg className={`factory-wires ${layout}`} aria-hidden="true">
        {wires.map((wire) => (
          <path
            key={wire}
            d={paths[wire]}
            strokeDasharray={wire === "retry" ? "3 4" : undefined}
            className={wire === (step ? step.wire : selected) ? "active" : undefined}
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
            {node("Telemetry")}
            {node("Linear tickets")}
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
