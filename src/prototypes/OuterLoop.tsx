import { useEffect, useId, useState } from "react";
import "./OuterLoop.css";

type Scores = { tests: number; merged: number; reverts: number };
type Workflow = {
  agent: string;
  triage: "separate" | "skipped" | "combined";
  result: Scores;
};
const initial: Workflow = {
  agent: "Agent",
  triage: "separate",
  result: { tests: 84, merged: 62, reverts: 4 },
};
const trials = [
  {
    proposal: "Ask the agent to test an extra edge case before submitting a patch.",
    agent: "Agent v2",
    triage: "separate",
    result: { tests: 91, merged: 71, reverts: 2 },
    why: "Nine more PRs merged and two fewer were reverted. The next experiment starts with the new prompt.",
  },
  {
    proposal: "Skip triage and send every passing patch straight to review.",
    agent: "Agent v2",
    triage: "skipped",
    result: { tests: 91, merged: 78, reverts: 9 },
    why: "Seven more PRs merged, but reverts rose from two to nine. Triage goes back in.",
  },
  {
    proposal: "Have the verifiers assess risk too, removing the separate triage step.",
    agent: "Agent v2",
    triage: "combined",
    result: { tests: 93, merged: 76, reverts: 2 },
    why: "Five more PRs merged with no extra reverts. The shorter workflow becomes the new baseline.",
  },
] as const;

function improves(base: Scores, trial: Scores) {
  return trial.tests >= base.tests && trial.merged > base.merged && trial.reverts <= base.reverts;
}

const icons = {
  agent: "M4 5l7 7-7 7m9 0h7",
  verify: "M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 11l3 3 5-5",
  triage: "M12 21v-5c0-5-7-5-7-10V3m-3 3 3-3 3 3m4 10c0-5 7-5 7-10V3m-3 3 3-3 3 3",
  prs: "M6 8a2.5 2.5 0 1 1 0-5 2.5 2.5 0 1 1 0 5v8m0 0a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5M18 16V9q0-4-4-4h-3m4-4-4 4 4 4m3 7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5",
  measure: "M3 3v18h18M8 16v-5m5 5V5m5 11V8",
  decide: "M2 7l3 3 5-6M14 13l7 7m0-7-7 7M4 21 20 3",
  propose: "M9 3h6m-5 0v7L4 20q-.5 1 1 1h14q1.5 0 1-1l-6-10V3M8 14h8",
};
type Node = keyof typeof icons;
const sequence: Node[] = ["propose", "agent", "verify", "triage", "prs", "measure", "decide"];
type Phase = Node | "ready" | "done";

type DiagramProps = {
  mobile: boolean;
  phase: Phase;
  workflow: Workflow;
  keep: boolean;
};

function Diagram({ mobile, phase, workflow, keep }: DiagramProps) {
  const id = useId();
  const compact = workflow.triage !== "separate";
  const verdict = phase === "done" ? (keep ? "Kept" : "Discarded") : "Keep or discard";
  const focus = phase === "ready" ? "propose" : phase === "done" ? "decide" : phase;
  // Coordinates run along the flow. On narrow screens the two rows become columns.
  const start = mobile ? 74 : 76;
  const end = mobile ? 350 : 516;
  const middle = (start + end) / 2;
  const inner = mobile ? 78 : 76;
  const outer = mobile ? 218 : 228;
  const verify = compact ? middle : mobile ? 166 : 222;
  const triage = mobile ? 258 : 370;
  const half = mobile ? 31 : 59;
  const across = mobile ? 56 : 32;
  const point = (a: number, b: number) => (mobile ? `${b} ${a}` : `${a} ${b}`);
  const route = (a: number, b: number, c: number, d: number) => `M${point(a, b)}L${point(c, d)}`;
  const edges: Partial<Record<Node, string>> = {
    propose: route(start, outer - across, start, inner + across + 3),
    agent: route(start + half, inner, verify - half - 3, inner),
    verify: route(verify + half, inner, (compact ? end : triage) - half - 3, inner),
    prs: route(end, inner + across, end, outer - across - 3),
    measure: route(end - half, outer, middle + half + 3, outer),
    decide: route(middle - half, outer, start + half + 3, outer),
  };
  if (!compact) edges.triage = route(triage + half, inner, end - half - 3, inner);

  function node(key: Node, label: string, position: number, lane: number) {
    const active = focus === key;
    const x = mobile ? lane : position;
    const y = mobile ? position : lane;
    const status =
      active && phase === "done" ? (keep ? "kept" : "discarded") : active ? "active" : "";
    return (
      <g transform={`translate(${x} ${y})`} className={`loop-node ${status}`}>
        <rect
          x={mobile ? -56 : -59}
          y={mobile ? -31 : -32}
          width={mobile ? 112 : 118}
          height={mobile ? 62 : 64}
          rx="10"
        />
        <path
          transform="translate(-10 -22) scale(.84)"
          d={icons[key]}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text y="18">{label}</text>
      </g>
    );
  }

  const retry = mobile
    ? `M22 ${verify}H17Q7 ${verify} 7 ${verify - 10}V84Q7 74 17 74H19`
    : `M${verify} 108V126Q${verify} 136 ${verify - 10} 136H114Q104 136 104 126V111`;

  return (
    <svg
      className={mobile ? "loop-portrait" : "loop-landscape"}
      viewBox={mobile ? "0 0 296 400" : "0 0 592 280"}
      aria-hidden="true"
    >
      <defs>
        <marker
          id={id}
          markerWidth="9"
          markerHeight="9"
          refX="7"
          refY="4"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <path d="M2 0L7 4 2 8" fill="none" stroke="var(--wire)" strokeWidth="1.25" />
        </marker>
      </defs>
      <g className="loop-label">
        <text x={mobile ? inner : 52} y="23">
          inner loop
        </text>
        <text x={mobile ? outer : 296} y={mobile ? 23 : 177}>
          outer loop
        </text>
      </g>
      <g fill="none" stroke="var(--wire)" strokeWidth="1.25" markerEnd={`url(#${id})`}>
        <path d={retry} strokeDasharray="3 4" />
        {Object.entries(edges).map(([key, d]) => (
          <path key={key} d={d} stroke={key === focus ? "var(--theme-5)" : undefined} />
        ))}
      </g>
      {!mobile && (
        <text className="loop-label" x={(verify + 104) / 2} y="153">
          retry
        </text>
      )}
      {node("agent", workflow.agent, start, inner)}
      {node(
        "verify",
        workflow.triage === "combined" ? "Verify + triage" : "Verifiers",
        verify,
        inner,
      )}
      {!compact && node("triage", "Triage", triage, inner)}
      {node("prs", "Pull requests", end, inner)}
      {node("measure", "Measure", end, outer)}
      {node("decide", verdict, middle, outer)}
      {node("propose", "Propose", start, outer)}
      {phase !== "ready" && phase !== "done" && (
        <circle
          key={phase}
          r="4.5"
          fill="var(--theme-5)"
          style={{ offsetPath: `path('${edges[phase]}')` }}
        />
      )}
    </svg>
  );
}

export default function OuterLoop() {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const trial = trials[index];
  const baseline = trials
    .slice(0, index)
    .reduce<Workflow>(
      (best, candidate) => (improves(best.result, candidate.result) ? candidate : best),
      initial,
    );
  const base = baseline.result;
  const keep = improves(base, trial.result);
  const done = phase === "done";
  const running = phase !== "ready" && !done;
  const measured = done || phase === "measure" || phase === "decide";
  const testing = phase !== "ready" && phase !== "propose" && (!done || keep);
  const diagram = {
    phase,
    keep,
    workflow: testing ? trial : baseline,
  };

  useEffect(() => {
    if (phase === "ready" || phase === "done") return;
    const next =
      phase === "verify" && trial.triage !== "separate"
        ? "prs"
        : sequence[sequence.indexOf(phase) + 1];
    const timer = window.setTimeout(() => setPhase(next ?? "done"), 800);
    return () => window.clearTimeout(timer);
  }, [phase, trial]);

  function advance() {
    if (done) {
      setIndex((index + 1) % trials.length);
      setPhase("ready");
    } else {
      setPhase(
        running || window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "done"
          : "propose",
      );
    }
  }

  const label = done
    ? index === trials.length - 1
      ? "Start over"
      : "Next proposal"
    : running
      ? "Skip animation"
      : "Run experiment";
  return (
    <figure className="outer-loop not-prose" aria-label="Simulated experiments on the dark factory">
      <div
        className="loop-map"
        role="img"
        aria-label="The inner loop produces pull requests and retries failed checks. The outer loop measures the results, keeps or discards the workflow change, then proposes another experiment."
      >
        <Diagram {...diagram} mobile={false} />
        <Diagram {...diagram} mobile />
      </div>
      <div className="loop-controls">
        <div aria-live="polite" aria-atomic="true">
          <p className="loop-label">
            Experiment {index + 1} of {trials.length}
          </p>
          <p>{trial.proposal}</p>
        </div>
        <button type="button" onClick={advance}>
          {label}
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path
              d={label === "Start over" ? "M2 2v5h5M2 7a6 6 0 1 1 1 5" : "M2 8h12M9 3l5 5-5 5"}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
      <table>
        <caption>Simulated results for the same 100 tasks.</caption>
        <thead>
          <tr>
            <th scope="col">Workflow</th>
            <th scope="col">Tests passed</th>
            <th scope="col">PRs merged</th>
            <th scope="col">Reverts</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Baseline</th>
            <td>{base.tests}</td>
            <td>{base.merged}</td>
            <td>{base.reverts}</td>
          </tr>
          <tr>
            <th scope="row">Trial</th>
            {(["tests", "merged", "reverts"] as const).map((k) => (
              <td key={k}>{measured ? trial.result[k] : "—"}</td>
            ))}
          </tr>
        </tbody>
      </table>
      <figcaption aria-live="polite" aria-atomic="true">
        {done ? (
          <>
            <strong>{keep ? "Kept." : "Discarded."}</strong> {trial.why}
          </>
        ) : (
          "Keep a change if more PRs merge, at least as many tasks pass their tests and reverts don’t increase."
        )}
      </figcaption>
    </figure>
  );
}
