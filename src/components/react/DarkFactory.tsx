import { useEffect, useState } from "react";
import "./DarkFactory.css";

const stations = [
  { name: "Detect", x: 96, y: 48, icon: "M2 12h5l3-9 4 18 3-9h5" },
  {
    name: "Route",
    x: 282,
    y: 48,
    icon: "M3 12h4c5 0 5-7 10-7h4m-4-4 4 4-4 4M7 12c5 0 5 7 10 7h4m-4-4 4 4-4 4",
  },
  { name: "Patch", x: 468, y: 48, icon: "M8 6l-6 6 6 6m8-12 6 6-6 6M14 3l-4 18" },
  { name: "Verify", x: 468, y: 186, icon: "M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 11l3 3 5-5" },
  { name: "Triage", x: 282, y: 186, icon: "M3 5h18M6 12h12M9 19h6M7 2v6m8 1v6m-4 1v6" },
  {
    name: "Review",
    x: 96,
    y: 186,
    icon: "M5 7v10m0-10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5m0 10a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M19 17V9q0-4-4-4h-4m4-4-4 4 4 4m4 8a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5",
  },
];

const routes = [
  { from: 0, to: 1, path: "M96 48H282" },
  { from: 1, to: 2, path: "M282 48H468" },
  { from: 2, to: 3, path: "M468 98V186" },
  { from: 3, to: 4, path: "M468 186H282" },
  { from: 4, to: 5, path: "M282 186H96" },
  { from: 5, to: 0, path: "M96 186V98" },
  { from: 3, to: 2, path: "M468 186H534Q558 186 558 162V72Q558 48 534 48H468" },
];

const examples = ["Clean fix", "Narrow fix", "Billing change"] as const;
type Example = (typeof examples)[number];
type Step = { station: number; title: string; detail: string; trace: string; action?: string };

function stepsFor(example: Example): Step[] {
  const billing = example === "Billing change";
  const narrow = example === "Narrow fix";
  const steps: Step[] = [
    {
      station: 0,
      title: "Exports start failing",
      detail:
        "The error rate stays above 2% for five minutes. A rule opens a task and attaches a stack trace and the latest commits.",
      trace: "GET /export.csv   500   ·   name.trim()",
    },
    {
      station: 1,
      title: "The task goes to the export line",
      detail:
        "The router recognises the failing endpoint. It starts an agent in an isolated checkout with the export bug report and a fixed set of checks.",
      trace: "export.csv  →  exports  →  sandbox",
    },
  ];
  if (narrow) {
    steps.push(
      {
        station: 2,
        title: "The agent patches the download button",
        detail:
          "A missing customer name crashes the export. The agent reproduces the crash and handles empty names in the web download handler.",
        trace: "+ download({ name: name ?? '' })",
      },
      {
        station: 3,
        title: "The nightly export still fails",
        detail:
          "The new test passes, but scheduled exports bypass the web handler. The verifier sends the failing example back to the same agent.",
        trace: "PASS  web download    FAIL  nightly export",
        action: "Retry patch",
      },
    );
  }
  steps.push(
    billing
      ? {
          station: 2,
          title: "The patch reaches into billing",
          detail:
            "The agent reproduces the crash with a missing name. It changes the customer record that feeds both exports and invoices.",
          trace: "+ billing.customer.name = name ?? ''",
        }
      : {
          station: 2,
          title: narrow ? "The second patch fixes both paths" : "The agent finds a missing name",
          detail: narrow
            ? "The agent removes the web-only fix. Both exports use the same CSV formatter, so it moves the fallback there."
            : "A test reproduces the crash with a missing customer name. The agent patches the CSV formatter shared by web and scheduled exports.",
          trace: "+ csvCell((name ?? '').trim())",
        },
    {
      station: 3,
      title: "Both exports pass",
      detail:
        "The verifier runs the regression tests and compares each exported file with a known good example. Missing names produce empty cells.",
      trace: "PASS  web download    PASS  nightly export",
    },
    billing
      ? {
          station: 4,
          title: "Green tests, higher risk",
          detail:
            "The export checks say nothing about invoices. Triage spots the billing change and requires a review from the team that owns it.",
          trace: "billing/customer.ts  →  owner review",
        }
      : {
          station: 4,
          title: "A small change with a small scope",
          detail:
            "Only the CSV formatter and its tests changed. Triage finds no changes to billing, authentication or the database and requests a quick review.",
          trace: "exports/csv.ts  →  quick review",
        },
    billing
      ? {
          station: 5,
          title: "A billing engineer needs to sign off",
          detail:
            "The reviewer needs to check whether an empty name changes what appears on invoices. The pull request stays open until they decide.",
          trace: "PR held  ·  billing approval required",
        }
      : {
          station: 5,
          title: "Ready for a human skim",
          detail:
            "The reviewer can see the original failure, the patch and both passing checks. Merge the change to see what the monitor picks up.",
          trace: "PR ready  ·  2 files changed",
          action: "Merge",
        },
  );
  if (!billing) {
    steps.push({
      station: 0,
      title: "The monitor closes the loop",
      detail:
        "After deployment, exports succeed again. The same rule keeps watching the logs and will create a fresh task if the error returns.",
      trace: "GET /export.csv   200   ·   alert cleared",
    });
  }
  return steps;
}

export default function DarkFactory() {
  const [example, setExample] = useState<Example>("Clean fix");
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const steps = stepsFor(example);
  const current = steps[index];
  const last = index === steps.length - 1;
  const manual = current.station === 5 || last;
  const previous = steps[index - 1]?.station;

  function goTo(next: number) {
    setPlaying(false);
    setIndex(next);
  }

  useEffect(() => {
    if (!playing || manual) return;
    const timer = window.setTimeout(() => setIndex(index + 1), 4200);
    return () => window.clearTimeout(timer);
  }, [index, playing, manual]);

  return (
    <section className="factory not-prose" aria-label="Dark factory simulation">
      <div className="factory-options" role="group" aria-label="Example run">
        {examples.map((name) => (
          <button
            key={name}
            aria-pressed={name === example}
            onClick={() => {
              setExample(name);
              goTo(0);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="factory-frame">
        <div className="factory-map">
          <svg
            className="factory-tracks"
            viewBox="0 0 600 252"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {routes.map(({ from, to, path }, i) => {
              const active = previous === from && current.station === to;
              const passed = steps
                .slice(1, index + 1)
                .some((step, j) => steps[j].station === from && step.station === to);
              return (
                <g key={path} className={active ? "active" : passed ? "passed" : ""}>
                  <path d={path} strokeDasharray={i > 4 ? "4 5" : undefined} />
                  {active && (
                    <path key={index} className="factory-pulse" d={path} pathLength={100} />
                  )}
                </g>
              );
            })}
          </svg>
          {stations.map(({ name, x, y, icon }, i) => {
            const active = i === current.station;
            const seen = steps.slice(0, index).some((step) => step.station === i);
            const retry = example === "Narrow fix" && index >= 4 && (i === 2 || i === 3);
            const target = steps.findIndex((step, j) => step.station === i && (!retry || j >= 4));
            const failed = retry && i === 3 && index === 4;
            return (
              <button
                key={name}
                className="factory-station"
                style={{ left: x / 6 + "%", top: y / 2.52 + "%" }}
                aria-current={active ? "step" : undefined}
                onClick={() => goTo(target)}
              >
                <span className="factory-icon">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.65"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d={icon} />
                  </svg>
                  {seen && !active && (
                    <span className="factory-done" aria-hidden="true">
                      {failed ? "×" : "✓"}
                    </span>
                  )}
                </span>
                {name}
              </button>
            );
          })}
          <span aria-hidden="true" className="factory-arrow" style={{ left: "31.5%", top: "19%" }}>
            →
          </span>
          <span aria-hidden="true" className="factory-arrow" style={{ left: "62.5%", top: "19%" }}>
            →
          </span>
          <span aria-hidden="true" className="factory-arrow" style={{ left: "31.5%", top: "74%" }}>
            ←
          </span>
          <span aria-hidden="true" className="factory-arrow" style={{ left: "62.5%", top: "74%" }}>
            ←
          </span>
          <span aria-hidden="true" className="factory-arrow" style={{ left: "78%", top: "51%" }}>
            ↓
          </span>
          <span aria-hidden="true" className="factory-arrow" style={{ left: "16%", top: "51%" }}>
            ↑
          </span>
          <span
            aria-hidden="true"
            className="factory-retry"
            data-active={example === "Narrow fix" && (index === 3 || index === 4)}
          >
            retry →
          </span>
        </div>
        <div className="factory-note" aria-live="polite" aria-atomic="true">
          <div className="factory-heading">
            <h2>{current.title}</h2>
            <span>
              {index + 1} / {steps.length}
            </span>
          </div>
          <p>{current.detail}</p>
          <code>{current.trace}</code>
        </div>
        <div className="factory-controls">
          <button disabled={index === 0} onClick={() => goTo(index - 1)}>
            ← Back
          </button>
          {!last && (
            <button
              className="factory-run"
              onClick={() => {
                if (manual) goTo(0);
                else setPlaying(!playing);
              }}
            >
              {manual ? "↺ Reset" : playing ? "Ⅱ Pause" : "▷ Run"}
            </button>
          )}
          <button className="factory-next" onClick={() => goTo(last ? 0 : index + 1)}>
            {last ? "Start again" : (current.action ?? "Next")} {last ? "↺" : "→"}
          </button>
        </div>
      </div>
    </section>
  );
}
