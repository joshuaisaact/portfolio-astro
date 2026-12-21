import { useEffect, useState } from "react";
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
  Triage: {
    icon: "M12 21v-5c0-5-7-5-7-10V3m-3 3 3-3 3 3m4 10c0-5 7-5 7-10V3m-3 3 3-3 3 3",
    detail: "A triage agent assesses the risk of the change and decides how much review it needs.",
  },
  "Human review": {
    icon: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2",
    detail:
      "A reviewer gets the pull request and the evidence. A small fix might need a skim. A billing change calls for a closer look.",
  },
  "Auto-merge": {
    icon: "M6 8v8m0-8a3 3 0 1 0 0-6 3 3 0 1 0 0 6Zm0 8a3 3 0 1 0 0 6 3 3 0 1 0 0-6ZM6 8q0 9 9 9m0 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0Z",
    detail: "If enabled, low-risk changes could merge automatically once all required checks pass.",
  },
};

type Stage = keyof typeof stages;

const triggers = ["Telemetry", "Linear", "Slack"] as const;
type Trigger = (typeof triggers)[number];
const outcomes = ["Human review", "Auto-merge"] as const;
type Wire = Trigger | "check" | "retry" | "triage" | (typeof outcomes)[number];
const wires: Wire[] = [...triggers, "check", "retry", "triage", ...outcomes];

// The dot follows the very same paths as the printed lines, in grid pixels.
const landscape = {
  Telemetry: "M122 66H132Q142 66 142 76V112Q142 122 152 122H163",
  Linear: "M122 122H163",
  Slack: "M122 178H132Q142 178 142 168V132Q142 122 152 122H163",
  check: "M240 122H271",
  retry: "M310 163V190Q310 202 298 202H214Q202 202 202 190V164",
  triage: "M348 122H379",
  "Human review": "M456 112H468Q478 112 478 102V90Q478 80 488 80H499",
  "Auto-merge": "M456 132H468Q478 132 478 142V154Q478 164 488 164H499",
  arrows:
    "M158 117l5 5-5 5M266 117l5 5-5 5M374 117l5 5-5 5M197 169l5-5 5 5M494 75l5 5-5 5M494 159l5 5-5 5",
};

const portrait = {
  Telemetry: "M42 104V116Q42 126 52 126H122Q132 126 132 136V153",
  Linear: "M132 104V153",
  Slack: "M222 104V116Q222 126 212 126H142Q132 126 132 136V153",
  check: "M132 202V241",
  retry: "M196 266H232Q244 266 244 254V190Q244 178 232 178H197",
  triage: "M132 290V329",
  "Human review": "M120 378V392Q120 402 110 402H73Q63 402 63 412V427",
  "Auto-merge": "M144 378V392Q144 402 154 402H191Q201 402 201 412V427",
  arrows:
    "M127 148l5 5 5-5M127 236l5 5 5-5M127 324l5 5 5-5M202 173l-5 5 5 5M58 422l5 5 5-5M196 422l5 5 5-5",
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
      wire: "triage",
      detail: "All checks pass. The patch moves to triage.",
      pause: 900,
      travel: 520,
    },
    {
      stage: "Triage",
      wire: "Human review",
      detail: "The patch touches billing, so it needs a human review.",
      pause: 950,
      travel: 750,
    },
    {
      stage: "Human review",
      wire: null,
      detail: "The reviewer gets the pull request and the passing tests.",
    },
  ] as const;
}

export default function DarkFactory() {
  const [selected, select] = useState<Stage>("Telemetry");
  const [run, setRun] = useState<{ trigger: Trigger; step: number; id: number } | null>(null);
  const step = run && workflow(run.trigger)[run.step];
  const duration = step?.wire ? step.pause + step.travel : 0;
  const active = step?.stage ?? selected;
  const failed = step?.wire === "retry";
  const passed =
    step?.wire === "triage" || step?.stage === "Triage" || step?.stage === "Human review";

  // The diagram still advances in themes that disable CSS animations.
  useEffect(() => {
    if (!run || !duration) return;
    const timer = window.setTimeout(() => {
      setRun({ ...run, step: run.step + 1 });
    }, duration);
    return () => window.clearTimeout(timer);
  }, [run, duration]);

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
        <span>
          {name}
          {name === "Auto-merge" && <small>(optional)</small>}
        </span>
      </button>
    );
  }

  function wiring(layout: "landscape" | "portrait") {
    const paths = layout === "landscape" ? landscape : portrait;
    const activeWire = step?.wire ?? wires.find((wire) => wire === active);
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
            strokeDasharray={wire === "retry" || wire === "Auto-merge" ? "3 4" : undefined}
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
          />
        )}
      </svg>
    );
  }

  return (
    <figure className="factory not-prose" aria-label="Bug-fixing feedback loop">
      <div className="factory-background">
        <div className="factory-map">
          <div className="factory-inputs" role="group" aria-label="Triggers">
            <span aria-hidden="true">Triggers</span>
            {triggers.map(node)}
          </div>
          {node("Agent")}
          {node("Verifiers")}
          {node("Triage")}
          <div className="factory-outcomes" role="group" aria-label="Triage outcomes">
            {outcomes.map(node)}
          </div>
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
