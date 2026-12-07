"use client";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import ScreenLoader from "@/components/ScreenLoader";
import NavigationThread from "./NavigationThread";
import ResourceMap from "./ResourceMap";
import "./subimage.css";
import "./navigation.css";

import {
  modules,
  optionSummary,
  views,
  type Facet,
  type Module,
} from "./workspace-data";
import {
  FrostedFolderLookbook,
  type FolderSheet,
} from "@/components/ui/frosted-folder-lookbook";

const applicationAssets = "/subimage/application";
const applicationPdf =
  applicationAssets + "/Sergio_Pineros_SubImage_Application.pdf";
const applicationSheets: FolderSheet[] = [
  {
    title: "Cover letter",
    image: applicationAssets + "/letter.webp",
    alt: "My letter to the SubImage team",
    fit: "contain",
    href: applicationPdf + "#page=1",
  },
  {
    title: "Early electronics",
    image: applicationAssets + "/electronics.webp",
    alt: "A small wheeled robot on a workbench",
  },
  {
    title: "Résumé",
    image: applicationAssets + "/resume.webp",
    alt: "My product design experience and education",
    fit: "contain",
    href: applicationPdf + "#page=2",
  },
];

const facetOrder: Facet[] = ["signal", "context", "related", "steps", "owner"];
const icons = ["◉", "◇", "⌘", "▤", "▧"];

export default function SubimagePage() {
  const applicationRef = useRef<HTMLElement>(null);
  const cancelFolderArrival = useRef<(() => void) | null>(null);
  useEffect(() => () => cancelFolderArrival.current?.(), []);

  function openFolderAtArrival(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    cancelFolderArrival.current?.();

    const footer = applicationRef.current;
    const scroller = document.scrollingElement;
    const toggle = footer?.querySelector<HTMLButtonElement>("button.ffl-hint");
    if (
      !footer ||
      !scroller ||
      toggle?.getAttribute("aria-expanded") !== "false"
    )
      return;

    const listeners = new AbortController();
    const options = { passive: true, signal: listeners.signal };
    const arrivalFrame = requestAnimationFrame(checkArrival);
    const timeout = window.setTimeout(cancel, 2200);
    cancelFolderArrival.current = cancel;

    function cancel() {
      listeners.abort();
      cancelAnimationFrame(arrivalFrame);
      window.clearTimeout(timeout);
      cancelFolderArrival.current = null;
    }

    function checkArrival() {
      if (!footer || !scroller || !toggle) return;
      const footerTop = scroller.scrollTop + footer.getBoundingClientRect().top;
      const destination = Math.min(
        footerTop,
        scroller.scrollHeight - scroller.clientHeight,
      );
      if (Math.abs(destination - scroller.scrollTop) > 20) return;
      cancel();
      if (toggle.getAttribute("aria-expanded") === "false") toggle.click();
    }

    document.addEventListener("scroll", checkArrival, options);
    document.addEventListener("scrollend", cancel, options);
    window.addEventListener("wheel", cancel, options);
    window.addEventListener("touchstart", cancel, options);
  }

  const [mod, setMod] = useState<Module>("Issues");
  const [idx, setIdx] = useState(0);
  const [facet, setFacet] = useState<Facet>(views.Issues.initial);
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState(3);
  const [done, setDone] = useState<number[]>([]);
  const [preview, setPreview] = useState(false);
  const [copiedFor, setCopiedFor] = useState("");
  const view = views[mod];
  const item = view.items[idx];
  const option = view.options[facet];
  const filter = query.toLowerCase().trim();
  const filtered = view.items.filter((row) =>
    [row.title, row.asset, row.id].join(" ").toLowerCase().includes(filter),
  );

  function clearReview() {
    setDone([]);
    setPreview(false);
    setCopiedFor("");
  }
  function chooseModule(next: Module) {
    setMod(next);
    setIdx(0);
    setFacet(views[next].initial);
    setQuery("");
    setStage(3);
    clearReview();
  }
  function chooseItem(index: number) {
    setIdx(index);
    setFacet(view.initial);
    setStage(2);
    clearReview();
  }
  function chooseFacet(next: Facet) {
    setFacet(next);
    setStage(3);
    setCopiedFor("");
  }
  const prompt = `Review ${item.asset} for ${item.title}. ${item.steps.join(". ")}. Prepare a checklist for the owning team to review.`;

  return (
    <main className="si">
      <ScreenLoader wordmarkSrc="/subimage/wordmark.svg" />

      <header className="si-shell top">
        {/* eslint-disable-next-line @next/next/no-img-element -- Local SVG wordmark */}
        <img
          className="wordmark"
          src="/subimage/wordmark.svg"
          width="256"
          height="54"
          alt="Subimage"
        />
        <nav aria-label="Page sections">
          <a href="#approach">Design approach</a>
          <a href="#application" onClick={openFolderAtArrival}>
            About me
          </a>
        </nav>
      </header>

      <section
        className="si-shell si-intro-section"
        aria-labelledby="subimage-title"
      >
        <h1 id="subimage-title">Investigate a security finding</h1>
        <p>
          Trace a vulnerable dependency from the running service to its source
          repository, then review the proposed fix.
        </p>
        <a className="start" href="#demo">
          Explore the demo
        </a>
      </section>

      <section
        id="demo"
        className="si-shell demo-wrap"
        aria-label="Interactive security workspace"
      >
        <div className="demo">
          <div className="bar">
            <nav className="crumb" aria-label="Investigation path">
              <button onClick={() => setStage(1)}>{mod}</button>
              {stage >= 2 && (
                <>
                  <span aria-hidden="true" />
                  <button onClick={() => setStage(2)}>{item.id}</button>
                </>
              )}
              {stage >= 3 && (
                <>
                  <span aria-hidden="true" />
                  <b aria-current="step">{option.label}</b>
                </>
              )}
            </nav>
            <div className="demo-tools">
              <span className="sample-label">Sample data</span>
              <a className="reset" href="#resource-map">
                Resource map
              </a>
              <button className="reset" onClick={() => chooseModule(mod)}>
                Reset view
              </button>
            </div>
          </div>

          <div className={"workspace s" + stage}>
            {stage >= 2 && (
              <NavigationThread
                stage={stage}
                selection={item.id + facet}
                query={query}
              />
            )}

            <aside className="panel rail" aria-label="Workspace sections">
              {modules.map((module, index) => (
                <button
                  key={module}
                  aria-pressed={module === mod}
                  className={module === mod ? "selected" : ""}
                  onClick={() => chooseModule(module)}
                >
                  <span aria-hidden="true">{icons[index]}</span>
                  {module}
                </button>
              ))}
            </aside>

            <section
              className={"panel issue-list " + (stage === 1 ? "active" : "")}
            >
              {stage >= 2 && (
                <button
                  type="button"
                  className="thread-context"
                  data-port="issue"
                  onClick={() => setStage(1)}
                  aria-label={"Change selected item: " + item.title}
                >
                  <small>{item.id}</small>
                  <strong>{item.title}</strong>
                  <span className="edit">Change</span>
                </button>
              )}
              <div className="panel-head">
                {mod}
                <small>{view.items.length} items</small>
              </div>
              <input
                className="search"
                aria-label="Search items"
                placeholder="Search items"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setStage(1);
                }}
              />
              {filtered.map((row) => (
                <button
                  key={row.id}
                  data-port={row.id === item.id ? "issue" : undefined}
                  aria-pressed={row.id === item.id}
                  className={"issue " + (row.id === item.id ? "selected" : "")}
                  onClick={() => chooseItem(view.items.indexOf(row))}
                >
                  <span className="score">{row.score}</span>
                  <span>
                    <strong>{row.title}</strong>
                    <small>
                      {row.signal} · {row.id}
                    </small>
                  </span>
                </button>
              ))}
              {!filtered.length && <p>No matching items.</p>}
            </section>

            {stage >= 2 && (
              <section
                className={"panel facet-list " + (stage === 2 ? "active" : "")}
              >
                {stage === 3 && (
                  <button
                    type="button"
                    className="thread-context"
                    data-port="option"
                    onClick={() => setStage(2)}
                    aria-label={"Change selected option: " + option.label}
                  >
                    <small>{item.asset}</small>
                    <strong>{option.label}</strong>
                    <span className="edit">Change</span>
                  </button>
                )}
                <div className="panel-head thread-heading">
                  <i data-port="options" aria-hidden="true" />
                  {view.menu}
                </div>
                {facetOrder.map((key) => {
                  const selected = key === facet && stage === 3;
                  return (
                    <button
                      key={key}
                      data-port={selected ? "option" : undefined}
                      aria-pressed={selected}
                      className={"facet " + (selected ? "selected" : "")}
                      onClick={() => chooseFacet(key)}
                    >
                      <span>
                        {view.options[key].label}
                        <small>{optionSummary(item, key)}</small>
                      </span>
                      <span aria-hidden="true">›</span>
                    </button>
                  );
                })}
              </section>
            )}

            {stage >= 3 && (
              <section className="panel detail active" key={facet + item.id}>
                <h2 className="thread-heading">
                  <i data-port="detail" aria-hidden="true" />
                  {option.heading}
                </h2>
                {facet !== "steps" && <p>{option.description}</p>}
                <div className="metrics">
                  <div>
                    <small>Priority</small>
                    <b>{item.score} / 100</b>
                  </div>
                  <div>
                    <small>Owner</small>
                    <b>{item.owner}</b>
                  </div>
                </div>

                {facet === "steps" ? (
                  <>
                    <div className="panel-head">
                      {mod === "Issues" ? "Proposed changes" : "Review steps"}
                      <small aria-live="polite">
                        {done.length}/{item.steps.length} reviewed
                      </small>
                    </div>
                    {item.steps.map((step, index) => (
                      <label
                        key={step}
                        className={
                          "step " + (done.includes(index) ? "checked" : "")
                        }
                      >
                        <input
                          type="checkbox"
                          checked={done.includes(index)}
                          onChange={() => {
                            setDone((items) =>
                              items.includes(index)
                                ? items.filter((item) => item !== index)
                                : [...items, index],
                            );
                            setPreview(false);
                          }}
                        />
                        <strong>{step}</strong>
                      </label>
                    ))}
                    <div className="actions">
                      <button
                        className="action primary"
                        onClick={() => setPreview(!preview)}
                      >
                        {preview ? "Hide preview" : view.previewLabel}
                      </button>
                      <button
                        className="action"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(prompt);
                            setCopiedFor(item.id);
                          } catch {
                            setCopiedFor("");
                            setPreview(true);
                          }
                        }}
                      >
                        {copiedFor === item.id
                          ? "Prompt copied"
                          : "Copy review prompt"}
                      </button>
                    </div>
                    {preview && (
                      <div className="result">
                        <strong>
                          {done.length === item.steps.length
                            ? "All steps reviewed"
                            : "Review in progress"}
                        </strong>
                        <p>{view.previewNote}</p>
                        <details>
                          <summary>Review prompt</summary>
                          <p>{prompt}</p>
                        </details>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="detail-row">
                      <span>Resource</span>
                      <b>{item.asset}</b>
                    </div>
                    <div className="detail-row">
                      <span>{option.label}</span>
                      <b>{optionSummary(item, facet)}</b>
                    </div>
                    <div className="actions">
                      <button
                        className="action primary"
                        onClick={() => chooseFacet("steps")}
                      >
                        {view.reviewLink}
                      </button>
                    </div>
                  </>
                )}
              </section>
            )}
          </div>

          <ResourceMap key={item.id} item={item} />
        </div>
      </section>

      <section id="approach" className="si-shell story">
        <h2>Design approach</h2>
        <p>
          I used linked panels to keep the selected issue visible while you
          inspect evidence or review a fix. You can jump back to an earlier
          selection from the investigation path.
        </p>
      </section>

      <footer
        ref={applicationRef}
        id="application"
        className="si-application"
        aria-label="Application from Sergio Piñeros"
      >
        <FrostedFolderLookbook
          title="Sergio Piñeros"
          subtitle="Product Designer"
          line="SubImage"
          sheets={applicationSheets}
          tint="#9cf3ba"
          background="#0b1416"
          height="clamp(430px, 68svh, 680px)"
          openLabel="Open application folder"
          closeLabel="Close folder"
          document={{
            href: applicationPdf,
            label: "View résumé & cover letter",
          }}
        />
        <nav
          className="si-application-links"
          aria-label="Contact and project links"
        >
          <a
            href="https://www.linkedin.com/in/sergio-pineros-c/"
            target="_blank"
            rel="noreferrer"
          >
            Let’s talk
          </a>
          <a href="/me">Portfolio</a>
          <a href="https://www.subimage.io/" target="_blank" rel="noreferrer">
            Subimage
          </a>
        </nav>
      </footer>
    </main>
  );
}
