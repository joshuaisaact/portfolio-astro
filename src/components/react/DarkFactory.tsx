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

export default function DarkFactory() {
  const [selected, select] = useState<Stage>("Telemetry");

  function node(name: Stage) {
    return (
      <button type="button" aria-pressed={selected === name} onClick={() => select(name)}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path d={stages[name].icon} />
        </svg>
        {name}
      </button>
    );
  }

  return (
    <figure className="factory not-prose" aria-label="Dark factory workflow">
      <div className="factory-map">
        <div className="factory-inputs" role="group" aria-label="Triggers">
          <span aria-hidden="true">Triggers</span>
          {node("Telemetry")}
          {node("Linear tickets")}
        </div>
        <div className="factory-join" aria-hidden="true">
          <svg viewBox="0 0 60 100" preserveAspectRatio="none">
            <path
              className={selected === "Telemetry" ? "active" : ""}
              d="M0 22H17Q27 22 27 32V40Q27 50 37 50"
            />
            <path
              className={selected === "Linear tickets" ? "active" : ""}
              d="M0 78H17Q27 78 27 68V60Q27 50 37 50"
            />
            <path d="M37 50H58" />
          </svg>
        </div>
        {node("Agent")}
        <span className="factory-link" aria-hidden="true" />
        {node("Verifiers")}
        <span className="factory-link" aria-hidden="true" />
        {node("Review")}
        <div className="factory-return" aria-hidden="true">
          <span>retry</span>
        </div>
      </div>
      <figcaption aria-live="polite" aria-atomic="true">
        <strong>{selected}</strong> {stages[selected].detail}
      </figcaption>
    </figure>
  );
}
