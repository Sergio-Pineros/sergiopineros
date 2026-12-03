"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import type { RefObject } from "react";
import {
  ArrowRight,
  BookOpen,
  Box,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Copy,
  Crosshair,
  Database,
  FileCode2,
  Fingerprint,
  GitFork,
  Globe,
  Layers,
  ListChecks,
  Network,
  Package,
  PanelLeft,
  RotateCcw,
  Search,
  Server,
  Shield,
  Signal,
  SquareTerminal,
  TriangleAlert,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import {
  facets,
  findings,
  modules,
  type Facet,
  type Finding,
  type Module,
} from "./findings";
import "./workspace.css";

const moduleIcons = {
  Issues: TriangleAlert,
  Vulnerabilities: Shield,
  "Attack Paths": Network,
  Inventory: Layers,
  Compliance: ClipboardList,
};
const facetIcons = {
  Signals: Signal,
  Exposure: Crosshair,
  "Blast radius": Network,
  Fix: Wrench,
  References: BookOpen,
};
type Stage = "findings" | "model" | "detail";
type Tool = "prompt" | "summary";
const focusPanel = (stage: Stage) => {
  requestAnimationFrame(() => {
    const heading = document.getElementById("si-" + stage);
    if (heading && window.matchMedia("(max-width: 1099px)").matches) {
      heading.focus({ preventScroll: true });
      const frame = heading.closest(".sw");
      if (frame && frame.getBoundingClientRect().top < -48)
        frame.scrollIntoView({ block: "start", behavior: "instant" });
    }
  });
};

function PanelTitle({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  return (
    <h2 tabIndex={-1} id={id} className="sw-panel-title">
      {children}
      <i aria-hidden="true" />
    </h2>
  );
}

function ResourcePath({
  item,
  onPick,
}: {
  item: Finding;
  onPick: (facet: Facet) => void;
}) {
  const icons = [
    item.public ? Globe : Package,
    Server,
    item.path[2] === "Data store" ? Database : Layers,
  ];
  const targets: Facet[] = ["Exposure", "References", "Blast radius"];
  return (
    <div className="sw-path">
      {item.path.map((label, i) => {
        const Icon = icons[i];
        return (
          <button
            key={label}
            onClick={() => onPick(targets[i])}
            aria-label={label + " · " + targets[i]}
          >
            <Icon size={19} />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

function IssueModel({
  item,
  facet,
  pick,
}: {
  item: Finding;
  facet: Facet;
  pick: (f: Facet) => void;
}) {
  const nodes = [
    { facet: "Signals", icon: Signal, title: "Signals", sub: item.evidence },
    {
      facet: "Blast radius",
      icon: Network,
      title: "Related",
      sub: item.related,
    },
    { facet: "References", icon: Box, title: "Asset", sub: item.asset },
    { facet: "Fix", icon: Wrench, title: "Fix", sub: "3 steps" },
  ] as const;
  return (
    <div className="sw-model">
      <svg
        className="sw-model-lines"
        viewBox="0 0 240 160"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {[
          "M55 25 V42 Q55 59 73 65 L120 80",
          "M185 25 V42 Q185 59 167 65 L120 80",
          "M55 135 V118 Q55 101 73 95 L120 80",
          "M185 135 V118 Q185 101 167 95 L120 80",
        ].map((d, i) => (
          <path
            key={d}
            d={d}
            className={nodes[i].facet === facet ? "lit" : ""}
          />
        ))}
      </svg>
      {nodes.map(({ facet: target, icon: Icon, title, sub }) => (
        <button
          key={target}
          className={"sw-node" + (target === facet ? " is-active" : "")}
          onClick={() => pick(target)}
          aria-label={title + ", " + sub + ". Open " + target}
        >
          <Icon size={16} />
          <span>
            <b>{title}</b>
            <small>{sub}</small>
          </span>
        </button>
      ))}
      <span className="sw-hub">{item.id}</span>
    </div>
  );
}

// Connect the actual selections, including when titles wrap or filtering changes their positions.
function SelectionLinks({
  frame,
  item,
  facet,
  query,
}: {
  frame: RefObject<HTMLDivElement | null>;
  item: Finding;
  facet: Facet;
  query: string;
}) {
  const [paths, setPaths] = useState<string[]>([]);
  useEffect(() => {
    const root = frame.current;
    if (!root) return;
    const issue = root.querySelector<HTMLElement>(
      ".sw-card[aria-pressed=true]",
    );
    const selected = root.querySelector<HTMLElement>(
      ".sw-facet[aria-pressed=true]",
    );
    const inspector = root.querySelector<HTMLElement>(".sw-detail");
    const update = () => {
      if (
        !selected ||
        !inspector ||
        !window.matchMedia("(min-width:1100px)").matches
      ) {
        setPaths([]);
        return;
      }
      const origin = root.getBoundingClientRect();
      const center = (el: HTMLElement) => {
        const r = el.getBoundingClientRect();
        return {
          x1: r.left - origin.left,
          x2: r.right - origin.left,
          y: r.top + r.height / 2 - origin.top,
        };
      };
      const curve = (x: number, y: number, endX: number, endY: number) => {
        const mid = (x + endX) / 2,
          radius = Math.min(9, (endX - x) / 4, Math.abs(endY - y) / 2);
        const sign = Math.sign(endY - y);
        return `M${x} ${y} H${mid - radius} Q${mid} ${y} ${mid} ${y + sign * radius} V${endY - sign * radius} Q${mid} ${endY} ${mid + radius} ${endY} H${endX}`;
      };
      const b = center(selected),
        c = center(inspector);
      const links = [];
      if (issue) {
        const a = center(issue);
        links.push(curve(a.x2, a.y, b.x1, b.y));
      }
      links.push(curve(b.x2, b.y, c.x1, b.y + 18));
      setPaths(links);
    };
    update();
    const observer = new ResizeObserver(update);
    [
      root,
      ...Array.from(
        root.querySelectorAll<HTMLElement>(".sw-panel, .sw-card, .sw-facet"),
      ),
    ].forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [frame, item, facet, query]);
  return (
    <svg className="sw-links" aria-hidden="true">
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

function Evidence({
  facet,
  item,
  pick,
}: {
  facet: Exclude<Facet, "Fix">;
  item: Finding;
  pick: (f: Facet) => void;
}) {
  const views = {
    Signals: {
      title: "Linked evidence",
      text: "Inspect the records behind this finding.",
      rows: [
        ["Evidence", item.evidence],
        ["Related entities", item.related],
        ["Source record", item.source],
      ],
    },
    Exposure: {
      title: "Exposure path",
      text: item.public
        ? "The graph links a public entry point to this workload."
        : "The graph links this workload to an internal source.",
      rows: [
        ["Origin", item.path[0]],
        ["Workload", item.asset],
        ["Destination", item.path[2]],
      ],
    },
    "Blast radius": {
      title: "Connected resources",
      text: "Review the adjacent resources when assessing the impact of this change.",
      rows: [
        ["Affected asset", item.asset],
        ["Connected entities", item.related],
        ["Team", item.owner],
      ],
    },
    References: {
      title: "Source & ownership",
      text: "Use the source record and service ownership to route the review.",
      rows: [
        ["Source record", item.source],
        ["Service", item.asset],
        ["Owner", item.owner + " team"],
      ],
    },
  };
  const view = views[facet];
  return (
    <>
      <div className="sw-detail-intro">
        <p>{view.text}</p>
      </div>
      <section className="sw-group">
        <h3>
          <Fingerprint />
          {view.title}
        </h3>
        <div className="sw-evidence">
          {facet === "Exposure" && <ResourcePath item={item} onPick={pick} />}
          <dl>
            {view.rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <div className="sw-actions">
        <button className="sw-primary" onClick={() => pick("Fix")}>
          <Wrench />
          Review fix plan
        </button>
      </div>
    </>
  );
}

function ReviewDialog({
  tool,
  item,
  reviewed,
  close,
}: {
  tool: Tool;
  item: Finding;
  reviewed: number[];
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState("");
  const titleId = useId();
  const prompt = `Review ${item.id} for ${item.asset}.\n\n${item.summary}\n\n${item.steps.map(([title, , from, to], i) => `${i + 1}. ${title}: ${from} → ${to}.`).join("\n")}\n\nPrepare a proposed change for the ${item.owner} team to review. Include verification steps.`;
  useEffect(() => {
    const el = ref.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus("Copied");
    } catch {
      setStatus("Select the prompt text to copy it manually.");
    }
  }
  return (
    <dialog
      ref={ref}
      className="sw-dialog"
      aria-labelledby={titleId}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <header>
          <span>{item.id}</span>
          <button aria-label="Close dialog" onClick={close}>
            <X size={20} />
          </button>
        </header>
        <h2 id={titleId}>
          {tool === "prompt" ? "Agent prompt" : "Review summary"}
        </h2>
        {tool === "prompt" ? (
          <>
            <pre>{prompt}</pre>
            <button className="sw-primary" onClick={copy}>
              <Copy size={16} />
              Copy prompt
            </button>
            <span className="sw-copy-status" role="status">
              {status}
            </span>
          </>
        ) : (
          <>
            <p>
              {reviewed.length} of {item.steps.length} steps reviewed for{" "}
              {item.asset}.
            </p>
            <ul>
              {item.steps.map(([title], i) => (
                <li key={title}>
                  <span>{title}</span>
                  <b>{reviewed.includes(i) ? "Reviewed" : "Pending"}</b>
                </li>
              ))}
            </ul>
            <p>Re-scan the deployed workload before closing this finding.</p>
          </>
        )}
      </div>
    </dialog>
  );
}

export default function Workspace() {
  const [module, setModule] = useState<Module>("Issues");
  const [index, setIndex] = useState(0);
  const [facet, setFacet] = useState<Facet>("Fix");
  const [stage, setStage] = useState<Stage>("detail");
  const [query, setQuery] = useState("");
  const [reviews, setReviews] = useState<Record<string, number[]>>({});
  const [tool, setTool] = useState<Tool | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const item = findings[module][index];
  const reviewed = reviews[item.id] || [];
  const list = findings[module].filter((x) =>
    [x.id, x.title, x.asset]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const notes = [
    item.epss ? "EPSS " + item.epss : item.evidence,
    item.public ? "Internet exposed" : "Internal workload",
    item.related,
    "3 proposed changes",
    item.owner + " team",
  ];
  const severity = (score: number) =>
    score >= 50 ? "High" : score >= 30 ? "Medium" : "Low";
  const go = (next: Stage) => {
    setStage(next);
    focusPanel(next);
  };
  const chooseModule = (next: Module) => {
    setModule(next);
    setIndex(0);
    setQuery("");
    setFacet("Fix");
    go("findings");
  };
  const chooseItem = (value: Finding) => {
    setIndex(findings[module].indexOf(value));
    setFacet("Fix");
    go("model");
  };
  const pick = (value: Facet) => {
    setFacet(value);
    go("detail");
  };
  const reset = () => {
    setModule("Issues");
    setIndex(0);
    setFacet("Fix");
    setQuery("");
    setReviews({});
    go("detail");
  };
  const mark = (i: number) =>
    setReviews((previous) => {
      const current = previous[item.id] || [];
      return {
        ...previous,
        [item.id]: current.includes(i)
          ? current.filter((n) => n !== i)
          : [...current, i],
      };
    });
  return (
    <section
      id="demo"
      className="sw-wrap"
      aria-label="Interactive Subimage workspace"
    >
      <div className="sw" data-stage={stage}>
        <header className="sw-bar">
          <Image
            unoptimized
            src="/subimage/wordmark.svg"
            width="256"
            height="54"
            alt="Subimage"
          />
          <span className="sw-workspace-label">Workspace</span>
          <nav className="sw-crumb" aria-label="Workspace breadcrumb">
            <button onClick={() => go("findings")}>{module}</button>
            <ChevronRight />
            <button onClick={() => go("model")}>{item.id}</button>
            <ChevronRight />
            <button onClick={() => go("detail")}>{facet}</button>
          </nav>
          <div className="sw-bar-end">
            <span className="sw-sample">Demo data</span>
            <button
              className="sw-reset"
              onClick={reset}
              aria-label="Reset workspace"
              title="Reset workspace"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </header>
        <div className="sw-compact-nav">
          <label className="sw-module-select">
            <PanelLeft size={16} />
            <select
              aria-label="Workspace module"
              value={module}
              onChange={(e) => chooseModule(e.target.value as Module)}
            >
              {modules.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>
          <nav aria-label="Workspace panels">
            {(["findings", "model", "detail"] as const).map((s, i) => (
              <button
                key={s}
                aria-current={stage === s ? "step" : undefined}
                onClick={() => go(s)}
              >
                {["List", "Issue model", facet][i]}
              </button>
            ))}
          </nav>
        </div>
        <div className="sw-grid" ref={frame}>
          <nav className="sw-rail" aria-label="Workspace modules">
            {modules.map((m) => {
              const Icon = moduleIcons[m];
              return (
                <button
                  key={m}
                  title={m}
                  aria-label={m}
                  aria-pressed={module === m}
                  onClick={() => chooseModule(m)}
                >
                  <Icon />
                  <span>{m}</span>
                  <i aria-hidden="true" />
                </button>
              );
            })}
          </nav>
          <section
            className="sw-panel sw-findings"
            aria-labelledby="si-findings"
          >
            <PanelTitle id="si-findings">
              {module} <span>({findings[module].length})</span>
            </PanelTitle>
            <div className="sw-content">
              <label className="sw-search">
                <Search size={16} />
                <input
                  type="search"
                  aria-label={"Search " + module.toLowerCase()}
                  placeholder={"Search " + module.toLowerCase() + "…"}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              <div className="sw-card-list">
                {list.map((x) => (
                  <button
                    className="sw-card"
                    key={x.id}
                    aria-pressed={item.id === x.id}
                    onClick={() => chooseItem(x)}
                  >
                    <span className="sw-score">
                      <Signal />
                      {x.score}
                    </span>
                    <span className="sw-card-body">
                      <strong>{x.title}</strong>
                      <small>{x.epss ? "EPSS " + x.epss : x.evidence}</small>
                      <span className="sw-tags">
                        {x.public && (
                          <span className="sw-tag-risk">
                            <Globe />
                            Public
                          </span>
                        )}
                        <span className="sw-tag-fix">
                          <Check />
                          Fix available
                        </span>
                      </span>
                    </span>
                  </button>
                ))}
              </div>
              {!list.length && (
                <div className="sw-empty">
                  <Search />
                  <p>No matching findings.</p>
                  <button onClick={() => setQuery("")}>Clear search</button>
                </div>
              )}
              <div className="sw-mini-group">
                <h3>
                  <GitFork />
                  Resource path
                </h3>
                <ResourcePath item={item} onPick={pick} />
              </div>
            </div>
          </section>
          <section className="sw-panel sw-facets" aria-labelledby="si-model">
            <PanelTitle id="si-model">{item.id}</PanelTitle>
            <div className="sw-content">
              <p className="sw-issue-context">{item.title}</p>
              <div className="sw-facet-list">
                {facets.map((f, i) => {
                  const Icon = facetIcons[f];
                  return (
                    <button
                      key={f}
                      className="sw-facet"
                      aria-pressed={f === facet}
                      onClick={() => pick(f)}
                    >
                      <Icon />
                      <span>
                        <strong>{f}</strong>
                        <small>{notes[i]}</small>
                      </span>
                      <ChevronRight />
                    </button>
                  );
                })}
              </div>
              <div className="sw-mini-group">
                <h3>
                  <Network />
                  Issue model
                </h3>
                <IssueModel item={item} facet={facet} pick={pick} />
              </div>
            </div>
          </section>
          <section className="sw-panel sw-detail" aria-labelledby="si-detail">
            <PanelTitle id="si-detail">
              {facet}
              <span className="sw-title-slash">/</span>
              {item.id}
            </PanelTitle>
            <div className="sw-content" key={item.id + facet}>
              {facet === "Fix" ? (
                <>
                  <div className="sw-detail-intro">
                    <p>{item.summary}</p>
                  </div>
                  <dl className="sw-metrics">
                    <div>
                      <dt>Risk</dt>
                      <dd className="sw-pink">
                        <Signal />
                        {severity(item.score)} · {item.score}
                      </dd>
                    </div>
                    <div>
                      <dt>{item.epss ? "EPSS" : "Evidence"}</dt>
                      <dd>{item.epss || item.evidence}</dd>
                    </div>
                    <div>
                      <dt>Exposure</dt>
                      <dd>
                        <Globe />
                        {item.public ? "Public" : "Internal"}
                      </dd>
                    </div>
                    <div>
                      <dt>Fix</dt>
                      <dd className="sw-mint">
                        <Check />
                        Available
                      </dd>
                    </div>
                  </dl>
                  <section className="sw-group">
                    <h3>
                      <Network />
                      Remediation workflow{" "}
                      <small>
                        {reviewed.length}/{item.steps.length} reviewed
                      </small>
                    </h3>
                    <div className="sw-steps">
                      {item.steps.map(([title, desc, before, after], i) => (
                        <label key={title} className="sw-step">
                          <input
                            type="checkbox"
                            checked={reviewed.includes(i)}
                            onChange={() => mark(i)}
                            aria-label={
                              "Mark " + title.toLowerCase() + " as reviewed"
                            }
                          />
                          <span className="sw-step-num" aria-hidden="true">
                            {reviewed.includes(i) ? (
                              <Check size={17} />
                            ) : (
                              "0" + (i + 1)
                            )}
                          </span>
                          <span className="sw-step-body">
                            <strong>{title}</strong>
                            <span className="sw-step-desc">{desc}</span>
                            <span className="sw-diff">
                              <code>{before}</code>
                              <ArrowRight />
                              <code>{after}</code>
                            </span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </section>
                  <div className="sw-actions">
                    <button
                      className="sw-primary"
                      onClick={() => setTool("prompt")}
                    >
                      <Zap />
                      Agent prompt
                    </button>
                    <button
                      className="sw-secondary"
                      onClick={() => setTool("summary")}
                    >
                      <ListChecks />
                      Review summary
                    </button>
                  </div>
                </>
              ) : (
                <Evidence facet={facet} item={item} pick={pick} />
              )}
            </div>
          </section>
          <SelectionLinks
            frame={frame}
            item={item}
            facet={facet}
            query={query}
          />
        </div>
        <div className="sw-status">
          <span>
            <SquareTerminal /> Sample infrastructure
          </span>
          <span>
            <FileCode2 /> {item.source}
          </span>
        </div>
        {tool && (
          <ReviewDialog
            tool={tool}
            item={item}
            reviewed={reviewed}
            close={() => setTool(null)}
          />
        )}
      </div>
    </section>
  );
}
