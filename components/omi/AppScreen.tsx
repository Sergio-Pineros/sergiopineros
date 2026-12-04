"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { markers, summary, type Marker } from "./data";

type ScreenState = "ready" | "partial" | "loading" | "empty" | "error";
type YearTab = "year1" | "year2" | "change";
type NavTab = "home" | "results" | "goals" | "profile";

const states: { id: ScreenState; label: string }[] = [
  { id: "ready", label: "Ready" },
  { id: "partial", label: "Partial" },
  { id: "loading", label: "Loading" },
  { id: "empty", label: "Empty" },
  { id: "error", label: "Error" },
];

const yearTabs: { id: YearTab; label: string }[] = [
  { id: "year1", label: "Year 1" },
  { id: "year2", label: "Year 2" },
  { id: "change", label: "Change" },
];

function Count({ value }: { value: number }) {
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(value);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 400);
      const eased = 1 - (1 - t) ** 3;
      setShown(value * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  const digits = Number.isInteger(value) ? 0 : 1;
  return <>{shown.toFixed(digits)}</>;
}

function place(value: number, range: [number, number]) {
  const span = range[1] - range[0] || 1;
  const t = Math.min(1, Math.max(0, (value - range[0]) / span));
  return 6 + t * 88;
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

function CheckIcon() {
  return (
    <Icon>
      <path d="M5 12.5 10 17.5 19 7.5" strokeWidth="2" />
    </Icon>
  );
}

function ArrowUp() {
  return (
    <Icon>
      <path d="M12 19V6" />
      <path d="M6.5 11 12 5.5 17.5 11" />
    </Icon>
  );
}

function ArrowDown() {
  return (
    <Icon>
      <path d="M12 5v13" />
      <path d="M6.5 13 12 18.5 17.5 13" />
    </Icon>
  );
}

function MinusIcon() {
  return (
    <Icon>
      <path d="M5 12h14" />
    </Icon>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7.07.5l1.5-1.5a5 5 0 0 0-7.07-7.07L10.2 6.2" />
      <path d="M14 11a5 5 0 0 0-7.07-.5l-1.5 1.5a5 5 0 0 0 7.07 7.07l1.3-1.3" />
    </svg>
  );
}

function TargetIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5" />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5.5 19.5c1.2-3 3.4-4.5 6.5-4.5s5.3 1.5 6.5 4.5" />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <circle cx="12" cy="12" r="2.1" fill="white" />
      <g fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round">
        <path d="M12 4.5v2.2M12 17.3V19.5M4.5 12h2.2M17.3 12H19.5M6.7 6.7l1.6 1.6M15.7 15.7l1.6 1.6M17.3 6.7l-1.6 1.6M8.3 15.7 6.7 17.3" />
      </g>
    </svg>
  );
}

function Signal() {
  return (
    <svg viewBox="0 0 18 14" width="18" height="14" aria-hidden="true">
      <rect x="1" y="9" width="3" height="4" rx="0.6" fill="currentColor" />
      <rect x="6" y="6" width="3" height="7" rx="0.6" fill="currentColor" />
      <rect x="11" y="3" width="3" height="10" rx="0.6" fill="currentColor" />
    </svg>
  );
}

function Battery() {
  return (
    <svg viewBox="0 0 26 14" width="26" height="14" aria-hidden="true">
      <rect x="1" y="2" width="20" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <rect x="22.2" y="5" width="2" height="4" rx="0.6" fill="currentColor" />
      <rect x="3" y="4" width="14" height="6" rx="1" fill="currentColor" />
    </svg>
  );
}

function Avatar() {
  return (
    <span className="om-avatar" aria-hidden="true">
      <svg viewBox="0 0 80 80">
        <defs>
          <radialGradient id="omHalo" cx="50%" cy="46%" r="58%">
            <stop offset="0%" stopColor="#d7ecff" />
            <stop offset="62%" stopColor="#eef6ff" />
            <stop offset="100%" stopColor="#fffdf6" />
          </radialGradient>
        </defs>
        <circle cx="40" cy="40" r="38" fill="url(#omHalo)" />
      </svg>
      <span className="om-initial">J</span>
    </span>
  );
}

function Bones() {
  return (
    <div className="om-bones" aria-hidden="true">
      <div className="om-skel om-skel-avatar" />
      <div className="om-skel om-skel-line" />
      <div className="om-skel om-skel-card" />
      <div className="om-skel om-skel-card om-skel-short" />
      <div className="om-skel om-skel-row" />
      <div className="om-skel om-skel-row" />
      <div className="om-skel om-skel-row" />
    </div>
  );
}

function RangeBar({ marker, tab }: { marker: Marker; tab: YearTab }) {
  const y1 = place(marker.y1, marker.standard);
  const y2 = place(marker.y2, marker.standard);
  const bandStart = place(marker.preventive[0], marker.standard);
  const bandEnd = place(marker.preventive[1], marker.standard);
  const lineLeft = Math.min(y1, y2);
  const lineWidth = Math.abs(y2 - y1);

  return (
    <span className="om-track" aria-hidden="true">
      <span className="om-band" style={{ left: `${bandStart}%`, width: `${Math.max(0, bandEnd - bandStart)}%` }} />
      {tab === "change" ? <span className="om-rline" style={{ left: `${lineLeft}%`, width: `${lineWidth}%` }} /> : null}
      {tab === "year1" || tab === "change" ? (
        <span className="om-dotpos" style={{ left: `${y1}%` }}>
          <span className="om-ringdot" />
        </span>
      ) : null}
      {tab === "year2" || tab === "change" ? (
        <span className="om-dotpos" style={{ left: `${y2}%` }}>
          <span className="om-filldot" />
        </span>
      ) : null}
    </span>
  );
}

export default function AppScreen() {
  const [state, setState] = useState<ScreenState>("ready");
  const [tab, setTab] = useState<YearTab>("change");
  const [openId, setOpenId] = useState<Marker["id"] | null>(null);
  const [planChecked, setPlanChecked] = useState<Record<string, boolean>>({});
  const [briefing, setBriefing] = useState<Record<string, boolean>>({});
  const [askOpen, setAskOpen] = useState(false);
  const [cite, setCite] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [nav, setNav] = useState<NavTab>("results");
  const [chatOn, setChatOn] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const focusBack = useRef<string | null>(null);
  const retryTimer = useRef<number | null>(null);
  const toastTimer = useRef<number | null>(null);
  const uid = useId();
  const citeId = useId();

  const openMarker = markers.find((marker) => marker.id === openId) ?? null;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.remove("om-wait");
          el.classList.add("om-in");
          io.disconnect();
        } else if (!el.classList.contains("om-in")) {
          el.classList.add("om-wait");
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (retryTimer.current) window.clearTimeout(retryTimer.current);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  useLayoutEffect(() => {
    if (!openId) return;
    const sheet = sheetRef.current;
    sheet?.querySelector<HTMLElement>("[data-close]")?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpenId(null);
        setAskOpen(false);
        setCite(false);
        return;
      }
      if (event.key !== "Tab" || !sheet) return;
      const items = Array.from(
        sheet.querySelectorAll<HTMLElement>("button, [href], input, [tabindex]:not([tabindex='-1'])"),
      ).filter((item) => !item.hasAttribute("disabled"));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      const target = focusBack.current;
      if (target) document.getElementById(target)?.focus();
    };
  }, [openId]);

  function clearRetry() {
    if (retryTimer.current) window.clearTimeout(retryTimer.current);
    retryTimer.current = null;
  }

  function selectState(next: ScreenState) {
    clearRetry();
    focusBack.current = `om-state-${next}`;
    setState(next);
    setOpenId(null);
    setAskOpen(false);
    setCite(false);
  }

  function retry() {
    selectState("loading");
    retryTimer.current = window.setTimeout(() => {
      setState("ready");
    }, 1600);
  }

  function showToast(message: string) {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  }

  function closeSheet() {
    setOpenId(null);
    setAskOpen(false);
    setCite(false);
  }

  function onYearKey(event: ReactKeyboardEvent<HTMLDivElement>) {
    const index = yearTabs.findIndex((item) => item.id === tab);
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % yearTabs.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + yearTabs.length) % yearTabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = yearTabs.length - 1;
    else return;
    event.preventDefault();
    const id = yearTabs[next].id;
    setTab(id);
    requestAnimationFrame(() => {
      document.getElementById(`${uid}-tab-${id}`)?.focus();
    });
  }

  const showResults = state === "ready" || state === "partial";

  return (
    <section className="om-block" id="screen" ref={sectionRef} aria-labelledby="om-screen-title">
      <div className="om-wrap om-screen-layout">
        <div className="om-screen-copy">
          <p className="om-eyebrow">01 · The app</p>
          <h2 id="om-screen-title">Results, over time.</h2>
          <p className="om-lead">
            Year one sets the baseline. Year two shows the trend, so this screen leads with what moved.
          </p>
        </div>

        <div className="om-states">
          <p id="om-states-label">States</p>
          <div className="om-pills" role="group" aria-labelledby="om-states-label">
            {states.map((item) => (
              <button
                key={item.id}
                id={`om-state-${item.id}`}
                type="button"
                aria-pressed={state === item.id}
                onClick={() => selectState(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="om-phone-col">
          <div className="om-device">
            <div className="om-bezel">
              <div className="om-island" aria-hidden="true" />
              <div className="om-screen">
                <div className={openId ? "om-app is-covered" : "om-app"} aria-hidden={openId ? true : undefined}>
                  <div className="om-status" aria-hidden="true">
                    <span>9:41</span>
                    <span className="om-status-icons">
                      <Signal />
                      <Battery />
                    </span>
                  </div>
                  <div className="om-scroll">
                    {state === "loading" ? (
                      <div className="om-statecopy">
                        <p className="om-state-title" aria-live="polite">
                          {"Loading Juniper's results"}
                        </p>
                        <Bones />
                        <p className="om-quiet">Blood results usually land within a week of the appointment.</p>
                      </div>
                    ) : null}

                    {state === "empty" ? (
                      <div className="om-statecopy">
                        <Avatar />
                        <p className="om-dog">Juniper</p>
                        <p className="om-dog-meta">Sample data</p>
                        <p className="om-state-title">Your first test is your baseline.</p>
                        <ol className="om-steps">
                          <li className="is-done">
                            <CheckIcon /> Name your dog
                          </li>
                          <li className="is-now">
                            <span>Book the blood draw</span>
                            <button type="button" className="om-btn" onClick={() => showToast("Concept only")}>
                              Book blood draw
                            </button>
                          </li>
                          <li>Results in about a week</li>
                        </ol>
                      </div>
                    ) : null}

                    {state === "error" ? (
                      <div className="om-statecopy">
                        <p className="om-state-title">{"We could not load Juniper's results."}</p>
                        <p>Something went wrong on our side. Try again in a moment.</p>
                        <div className="om-state-actions">
                          <button type="button" className="om-btn" onClick={retry}>
                            Try again
                          </button>
                          <button type="button" className="om-textlink" onClick={() => showToast("Concept only")}>
                            Message the team
                          </button>
                        </div>
                      </div>
                    ) : null}

                    {showResults ? (
                      <>
                        <div className="om-doghead">
                          <Avatar />
                          <p className="om-dog">Juniper</p>
                          <p className="om-dog-meta">5 years · Sample data</p>
                        </div>
                        {state === "partial" ? (
                          <p className="om-banner">
                            Blood results are in. The cellular aging test is still processing, usually 3 to 5 weeks.
                          </p>
                        ) : null}
                        <div className="om-seg" role="tablist" aria-label="Result year" onKeyDown={onYearKey}>
                          {yearTabs.map((item) => (
                            <button
                              key={item.id}
                              id={`${uid}-tab-${item.id}`}
                              type="button"
                              role="tab"
                              aria-selected={tab === item.id}
                              aria-controls={`${uid}-panel`}
                              tabIndex={tab === item.id ? 0 : -1}
                              onClick={() => setTab(item.id)}
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                        <div key={tab} id={`${uid}-panel`} className="om-panel" role="tabpanel" aria-labelledby={`${uid}-tab-${tab}`}>
                          <article className="om-card">
                            <p className="om-kicker">
                              {tab === "change" ? "Since last year" : tab === "year1" ? "Year 1 baseline" : "Year 2"}
                            </p>
                            {tab === "change" ? (
                              <>
                                <div className="om-bar" aria-hidden="true">
                                  <span style={{ flex: summary.improved }} />
                                  <span style={{ flex: summary.steady }} />
                                  <span style={{ flex: summary.look }} />
                                </div>
                                <ul className="om-legend">
                                  <li>
                                    <strong>
                                      <Count value={summary.improved} />
                                    </strong>
                                    <span>
                                      <CheckIcon /> improved
                                    </span>
                                  </li>
                                  <li>
                                    <strong>
                                      <Count value={summary.steady} />
                                    </strong>
                                    <span>
                                      <MinusIcon /> steady
                                    </span>
                                  </li>
                                  <li>
                                    <strong>
                                      <Count value={summary.look} />
                                    </strong>
                                    <span>
                                      <ArrowUp /> need a look
                                    </span>
                                  </li>
                                </ul>
                              </>
                            ) : null}
                            <p className="om-sample">Sample data</p>
                          </article>

                          <article className="om-card om-bio">
                            {state === "partial" ? (
                              <>
                                <p className="om-kicker">Biological age</p>
                                <p className="om-processing">Processing</p>
                                <p>We will let you know when it lands.</p>
                              </>
                            ) : (
                              <>
                                <p className="om-kicker">Biological age</p>
                                <p className="om-stat">
                                  <span className="om-stat-num">
                                    <Count value={3.6} />
                                  </span>
                                  <span className="om-stat-unit">years</span>
                                </p>
                                <p className="om-meta">was 4.1</p>
                                <p className="om-meta">birth age 5</p>
                                <p className="om-sample">Sample data</p>
                              </>
                            )}
                          </article>

                          <p className="om-listlabel">
                            {tab === "change" ? "NEEDS A LOOK" : tab === "year1" ? "YEAR 1 BASELINE" : "YEAR 2"}
                          </p>
                          <p className="om-sample">Sample data</p>
                          <div className="om-rows">
                            {markers.map((marker) => {
                              const value = tab === "year1" ? marker.y1 : marker.y2;
                              return (
                                <button
                                  key={marker.id}
                                  id={`om-marker-${marker.id}`}
                                  type="button"
                                  className="om-marker"
                                  onClick={() => {
                                    focusBack.current = `om-marker-${marker.id}`;
                                    setAskOpen(false);
                                    setCite(false);
                                    setOpenId(marker.id);
                                  }}
                                >
                                  <span className="om-m-name">
                                    <strong>{marker.name}</strong>
                                    <span>{marker.system}</span>
                                  </span>
                                  <span className="om-m-val">
                                    <strong>
                                      <Count value={value} />
                                    </strong>
                                    <small>{marker.unit}</small>
                                    {tab === "change" ? <em>was {marker.y1}</em> : null}
                                  </span>
                                  {tab === "change" ? (
                                    <span className={marker.tag === "Improving" ? "om-tag om-tag-good" : "om-tag om-tag-drift"}>
                                      {marker.tag === "Improving" ? <ArrowDown /> : <ArrowUp />}
                                      {marker.tag}
                                    </span>
                                  ) : null}
                                  <RangeBar marker={marker} tab={tab} />
                                </button>
                              );
                            })}
                            <p className="om-more">1 more</p>
                          </div>
                          <p className="om-sheet-foot">Sample data. Not veterinary guidance.</p>
                        </div>
                      </>
                    ) : null}
                  </div>
                  <div className="om-tabbar">
                    <button type="button" aria-label="Home" aria-pressed={nav === "home"} onClick={() => setNav("home")}>
                      <HomeIcon />
                    </button>
                    <button type="button" aria-label="Results" aria-pressed={nav === "results"} onClick={() => setNav("results")}>
                      <LinkIcon />
                    </button>
                    <button type="button" className="om-chat" aria-label="Chat" aria-pressed={chatOn} onClick={() => setChatOn((value) => !value)}>
                      <ChatIcon />
                      <span className="om-badge" aria-hidden="true" />
                    </button>
                    <button type="button" aria-label="Goals" aria-pressed={nav === "goals"} onClick={() => setNav("goals")}>
                      <TargetIcon />
                    </button>
                    <button type="button" aria-label="Profile" aria-pressed={nav === "profile"} onClick={() => setNav("profile")}>
                      <PersonIcon />
                    </button>
                  </div>
                </div>

                <div className="om-toasts" aria-live="polite">
                  {toast ? <p className="om-toast">{toast}</p> : null}
                </div>

                {openMarker ? (
                  <>
                    <button type="button" className="om-scrim" tabIndex={-1} aria-label="Close details" onClick={closeSheet} />
                    <div
                      className="om-sheet"
                      role="dialog"
                      aria-modal="true"
                      aria-labelledby="om-sheet-title"
                      ref={sheetRef}
                    >
                      <div className="om-handle" aria-hidden="true" />
                      <button type="button" className="om-close" data-close="" aria-label="Close" onClick={closeSheet}>
                        <Icon>
                          <path d="M6 6l12 12M18 6 6 18" />
                        </Icon>
                      </button>
                      <p className="om-kicker">{openMarker.system} marker</p>
                      <h3 id="om-sheet-title">{openMarker.name}</h3>
                      <div className="om-sheet-block">
                        <p className="om-kicker">What it is</p>
                        <p>{openMarker.what}</p>
                      </div>
                      <div className="om-sheet-block">
                        <p className="om-kicker">What changed</p>
                        <p>{openMarker.changed}</p>
                      </div>
                      <div className="om-sheet-block">
                        <p className="om-kicker">In your plan</p>
                        <button
                          type="button"
                          className={planChecked[openMarker.id] ? "om-chip is-on" : "om-chip"}
                          aria-pressed={!!planChecked[openMarker.id]}
                          onClick={() =>
                            setPlanChecked((current) => ({
                              ...current,
                              [openMarker.id]: !current[openMarker.id],
                            }))
                          }
                        >
                          {planChecked[openMarker.id] ? <CheckIcon /> : null}
                          {openMarker.planChip}
                        </button>
                      </div>
                      <div className="om-sheet-actions">
                        <button type="button" className="om-btn om-btn-block" onClick={() => setAskOpen(true)}>
                          {`Ask Omi about ${openMarker.name}`}
                        </button>
                        <button
                          type="button"
                          className="om-btn om-btn-line om-btn-block"
                          aria-pressed={!!briefing[openMarker.id]}
                          onClick={() =>
                            setBriefing((current) => ({
                              ...current,
                              [openMarker.id]: !current[openMarker.id],
                            }))
                          }
                        >
                          {briefing[openMarker.id] ? "Added" : "Add to vet briefing"}
                        </button>
                      </div>
                      {askOpen ? (
                        <div className="om-ask">
                          <p>{openMarker.ask}</p>
                          <span className="om-source">
                            <button
                              type="button"
                              className="om-chip"
                              aria-describedby={cite ? citeId : undefined}
                              onClick={() => setCite((value) => !value)}
                            >
                              Source
                            </button>
                            {cite ? (
                              <span id={citeId} role="tooltip" className="om-tooltip">
                                Sample citation
                              </span>
                            ) : null}
                          </span>
                        </div>
                      ) : null}
                      <p className="om-sheet-foot">Sample data. Not veterinary guidance.</p>
                    </div>
                  </>
                ) : null}
              </div>
            </div>
            <ol className="om-dots" aria-hidden="true">
              <li>
                <span>1</span>
              </li>
              <li>
                <span>2</span>
              </li>
              <li>
                <span>3</span>
              </li>
            </ol>
          </div>
        </div>

        <div className="om-notes-col">
          <ol className="om-notes">
            <li>Change leads. Year two starts with what moved.</li>
            <li>Each marker sits on its preventive range, so drift shows up early.</li>
            <li>Every number links to a plan item and an Ask Omi question.</li>
          </ol>
          <details className="om-test">
            <summary>How I would test this</summary>
            <ul>
              <li>Do pet parents open year two to see what moved first?</li>
              <li>Does the preventive range band read without a legend?</li>
              <li>Do the plan links get tapped?</li>
            </ul>
          </details>
        </div>
      </div>
    </section>
  );
}
