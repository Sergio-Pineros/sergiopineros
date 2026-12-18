"use client";
import { useEffect, useState, useRef } from "react";
import {
  X,
  House,
  ChartNoAxesCombined,
  CalendarHeart,
  Settings,
  Check,
  Plus,
  Minus,
  ChevronLeft,
  Wifi,
  BatteryFull,
  Signal,
  Bookmark,
  BookOpen,
  ChevronRight,
} from "lucide-react";

import { Segments, ReportTimeline, PlayRuler } from "./OmiControls";
import "./OmiExperience.css";

const markers = [
  {
    name: "CRP",
    label: "Inflammation",
    unit: "mg/L",
    prior: 6.2,
    current: 4.1,
    desc: "CRP is a blood marker associated with inflammation.",
  },
  {
    name: "ALT",
    label: "Liver",
    unit: "U/L",
    prior: 42,
    current: 38,
    desc: "ALT is an enzyme measured in a blood test that can provide information about the liver.",
  },
  {
    name: "Creatinine",
    label: "Kidneys",
    unit: "mg/dL",
    prior: 1.1,
    current: 1.0,
    desc: "Creatinine is one of the markers a vet may consider when assessing kidney function.",
  },
];
const prompts = ["Appetite", "Activity and play", "Sleep", "Behavior"];
const options = ["Less", "Same", "More"];
const week = 7 * 24 * 60 * 60 * 1000;
type View =
  | "Home"
  | "Results"
  | "Ask Omi"
  | "Evidence"
  | "Vet"
  | "Care"
  | "Check-in"
  | "Library"
  | "Progress"
  | "Preferences";
const scenarios = ["Ready", "First report", "Partial", "Loading", "Offline", "Vet review"] as const;
type Scenario = (typeof scenarios)[number];
type Saved = { marker: number; baseline: boolean; question: string };
type Journal = {
  play?: { date: string; minutes: number };
  answers: Record<string, string>;
  note: string;
  last: number;
  saved: Saved | null;
  reminders: boolean;
  education: boolean;
};
const initial: Journal = {
  answers: {},
  note: "",
  last: 0,
  saved: null,
  reminders: true,
  education: false,
};

export default function OmiExperience({ initialView = "Home" }: { initialView?: "Home" | "Results" }) {
  const [view, setView] = useState<View>(initialView),
    [marker, setMarker] = useState(0),
    [year, setYear] = useState(2026),
    [expanded, setExpanded] = useState(false),
    [scenario, setScenario] = useState<Scenario>("Ready"),
    [asked, setAsked] = useState(false),
    [journal, setJournal] = useState<Journal>(initial),
    [ready, setReady] = useState(false),
    [now, setNow] = useState(0),
    [draft, setDraft] = useState<Record<string, string>>({}),
    [note, setNote] = useState(""),
    [article, setArticle] = useState<number | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const explanation = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const pane = body.current,
      text = explanation.current;
    if (expanded && view === "Results" && pane && text)
      pane.scrollTo({
        top: pane.scrollHeight,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
  }, [expanded, view]);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("omi-v5-journal");
      if (saved) {
        const j = { ...initial, ...JSON.parse(saved) };
        setJournal(j);
      }
    } catch {}
    setReady(true);
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("omi-v5-journal", JSON.stringify(journal));
      } catch {}
  }, [ready, journal]);
  function go(v: View) {
    setExpanded(false);
    setView(v);
    body.current?.scrollTo({ top: 0 });
  }
  function openCheckin() {
    setDraft(
      remaining
        ? Object.fromEntries(
            Object.entries(journal.answers).map(([k, v]) => [k, v === "About the same" ? "Same" : v]),
          )
        : {},
    );
    setNote(remaining ? journal.note : "");
    go("Check-in");
  }
  const m = markers[marker],
    baseline = scenario === "First report" || scenario === "Vet review",
    blocked = scenario === "Loading" || scenario === "Offline";
  const delta = +(m.prior - m.current).toFixed(1);
  const question = baseline
    ? "What should we watch for before Charlie’s next test?"
    : `How does the change in Charlie’s ${m.name} fit with his other results?`;
  const today = new Date(now).toDateString();
  const remaining = journal.last ? Math.max(0, journal.last + week - now) : 0;
  const day = Math.floor(remaining / 86400000),
    hour = Math.floor(remaining / 3600000) % 24,
    min = Math.floor(remaining / 60000) % 60,
    sec = Math.floor(remaining / 1000) % 60;
  const currentTab =
    view === "Home" || view === "Preferences"
      ? "Home"
      : view === "Results"
        ? "Results"
        : ["Ask Omi", "Evidence", "Vet"].includes(view)
          ? "Ask Omi"
          : "Care";
  const selectMarker = (i: number) => {
    setMarker(i);
    setYear(2026);
    setExpanded(false);
    setAsked(false);
  };
  const setCase = (v: Scenario) => {
    setScenario(v);
    setExpanded(false);
    setYear(2026);
    setAsked(false);
    go("Results");
  };
  const saved = journal.saved,
    savedMarker = markers[saved?.marker ?? marker];
  const reset = () => {
    setJournal(initial);
    setArticle(null);
    setExpanded(false);
    setDraft({});
    setNote("");
    setMarker(0);
    setYear(2026);
    setScenario("Ready");
    setAsked(false);
    go("Home");
  };
  return (
    <div className="omi-phone-demo">
      <div className="omi-device">
        <span className="omi-device-buttons" aria-hidden="true" />
        <div className="omi-phone sky-app" data-view={view}>
          <div className="phone-status">
            <span>9:41</span>
            <div className="phone-island" />
            <span>
              <Signal size={13} />
              <Wifi size={13} />
              <BatteryFull size={17} />
            </span>
          </div>
          <header className="app-head">
            <img src="/omi/mark.svg" alt="Omi" width={46} height={19} />
            <button
              type="button"
              onClick={() => go(view === "Preferences" ? "Home" : "Preferences")}
              aria-label={view === "Preferences" ? "Close preferences" : "Preferences"}
            >
              {view === "Preferences" ? <X /> : <Settings />}
            </button>
          </header>
          <div className="app-scroll" ref={body}>
            <div className="app-page" key={view}>
              {view === "Home" && (
                <>
                  <div className="charlie">
                    <img src="/omi/charlie-photo.webp" alt="Charlie, a golden retriever" />
                    <h2>Charlie</h2>
                    <small>Golden retriever</small>
                  </div>
                  <PlayRuler
                    minutes={journal.play?.date === today ? journal.play.minutes : undefined}
                    change={(minutes) => setJournal((j) => ({ ...j, play: { date: today, minutes } }))}
                  />
                  <button
                    className="app-row"
                    onClick={() => {
                      setYear(2026);
                      go("Results");
                    }}
                  >
                    <ChartNoAxesCombined />
                    <span>
                      Latest results<small>December 2026 · Sample</small>
                    </span>
                    <ChevronRight />
                  </button>
                  <button className="app-row" onClick={() => openCheckin()}>
                    <CalendarHeart />
                    <span>
                      Weekly check-in
                      <small>{remaining ? "Edit this week’s notes" : "How has Charlie been?"}</small>
                    </span>
                    <ChevronRight />
                  </button>
                  <button
                    className="app-row"
                    onClick={() => {
                      setYear(baseline ? 2026 : 2025);
                      go("Results");
                    }}
                  >
                    <BookOpen />
                    <span>
                      Report history<small>{baseline ? "1 report" : "2 reports"}</small>
                    </span>
                    <ChevronRight />
                  </button>
                </>
              )}
              {view === "Results" && (
                <>
                  <div className="app-title">
                    <small>Annual blood test · Sample</small>
                    <h2>Charlie’s results</h2>
                  </div>
                  {blocked ? (
                    <div className="app-block">
                      <h3>{scenario === "Loading" ? "Waiting for the report" : "You’re offline"}</h3>
                      <p>
                        {scenario === "Loading"
                          ? "Charlie’s report is still loading."
                          : "Connect to the internet to get the latest report."}
                      </p>
                      <button className="app-primary" onClick={() => setCase("Ready")}>
                        {scenario === "Loading" ? "Show sample results" : "Retry"}
                      </button>
                    </div>
                  ) : (
                    <>
                      <Segments
                        label="Biomarker"
                        items={markers.map((m) => m.name)}
                        index={marker}
                        select={selectMarker}
                      />
                      <div className="lab-reading" aria-live="polite">
                        <small>
                          {m.label} · December {year}
                        </small>
                        <div>
                          <strong key={marker + "-" + year}>
                            {(year === 2025 ? m.prior : m.current).toFixed(1)}
                          </strong>{" "}
                          {m.unit}
                        </div>
                        <span>
                          {baseline
                            ? "First reading"
                            : year === 2026
                              ? `${delta} ${m.unit} lower than last year`
                              : "First reading on file"}
                        </span>
                      </div>
                      {!baseline && (
                        <ReportTimeline
                          year={year}
                          setYear={setYear}
                          prior={m.prior}
                          current={m.current}
                          unit={m.unit}
                        />
                      )}
                      {scenario === "Partial" && <p>Some results are still pending.</p>}
                      {scenario === "Vet review" && <p>This report is awaiting veterinary review.</p>}
                      <button
                        className="app-row ask"
                        onClick={() => {
                          setAsked(false);
                          go("Ask Omi");
                        }}
                      >
                        <img src="/omi/assistant.webp" alt="" />
                        <span>
                          <small>Ask Omi</small>
                          {baseline ? "What does this mean?" : "What changed this year?"}
                        </span>
                        <ChevronRight />
                      </button>
                      <button
                        className="app-row"
                        onClick={() => setExpanded(!expanded)}
                        aria-expanded={expanded}
                      >
                        <span>What is {m.name}?</span>
                        {expanded ? <Minus /> : <Plus />}
                      </button>
                      {expanded && <p ref={explanation}>{m.desc}</p>}
                    </>
                  )}
                </>
              )}
              {view === "Ask Omi" && (
                <>
                  <div className="app-title omi-chat">
                    <img src="/omi/assistant.webp" alt="Omi assistant" />
                    <small>Charlie’s sample report</small>
                    <h2>Ask Omi</h2>
                  </div>
                  {blocked ? (
                    <button className="app-primary" onClick={() => go("Results")}>
                      Return to results
                    </button>
                  ) : !asked ? (
                    <>
                      <p>What would you like to know about Charlie’s {m.name}?</p>
                      <button className="app-row" onClick={() => setAsked(true)}>
                        {baseline ? "What does this mean?" : "How did his results change?"}
                        <ChevronRight />
                      </button>
                      <button className="app-row" onClick={() => go("Vet")}>
                        What should I ask the vet?
                        <ChevronRight />
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="app-block">
                        <h3>{baseline ? `${m.current} ${m.unit}` : `${delta} ${m.unit} lower`}</h3>
                        <p>
                          {baseline
                            ? m.desc
                            : `Charlie’s ${m.name} went from ${m.prior} to ${m.current} ${m.unit}. These readings alone can’t explain why it changed.`}
                        </p>
                        <p>
                          Ask his vet how this fits with his other results and what you’ve noticed at
                          home.
                        </p>
                      </div>
                      <button className="app-row" onClick={() => go("Evidence")}>
                        See the reports behind this
                        <ChevronRight />
                      </button>
                      <button className="app-primary" onClick={() => go("Vet")}>
                        Prepare a question for his vet
                      </button>
                    </>
                  )}
                </>
              )}
              {view === "Evidence" && (
                <>
                  <button className="app-back" onClick={() => go("Ask Omi")}>
                    <ChevronLeft /> Ask Omi
                  </button>
                  <div className="app-title">
                    <small>Sample reports</small>
                    <h2>{m.name} history</h2>
                  </div>
                  {!baseline && (
                    <div className="app-row">
                      December 2025{" "}
                      <b>
                        {m.prior} {m.unit}
                      </b>
                    </div>
                  )}
                  <div className="app-row">
                    December 2026{" "}
                    <b>
                      {m.current} {m.unit}
                    </b>
                  </div>
                  <p>
                    {baseline
                      ? "Charlie’s first reading."
                      : `Down ${delta} ${m.unit} since December 2025.`}{" "}
                    A trend is not a diagnosis.
                  </p>
                  <button className="app-primary" onClick={() => go("Vet")}>
                    Prepare a question for his vet
                  </button>
                </>
              )}
              {view === "Vet" && (
                <>
                  <div className="app-title">
                    <small>Visit note</small>
                    <h2>For Charlie’s vet</h2>
                    <p>Bring this question to your next visit.</p>
                  </div>
                  <blockquote className="app-question">“{question}”</blockquote>
                  <div className="app-block">
                    <small>{m.name} · SAMPLE REPORTS</small>
                    {!baseline && (
                      <div className="app-row">
                        December 2025{" "}
                        <b>
                          {m.prior} {m.unit}
                        </b>
                      </div>
                    )}
                    <div className="app-row">
                      December 2026{" "}
                      <b>
                        {m.current} {m.unit}
                      </b>
                    </div>
                  </div>
                  <button
                    className="app-primary"
                    onClick={() => {
                      setJournal((j) => ({ ...j, saved: { marker, baseline, question } }));
                      go("Progress");
                    }}
                  >
                    Save for his next visit
                  </button>
                </>
              )}
              {view === "Care" && (
                <>
                  <div className="app-title">
                    <small>Charlie</small>
                    <h2>Care journal</h2>
                    <p>Keep track of what you notice between visits.</p>
                  </div>
                  <div className="app-block">
                    <small>Weekly check-in</small>
                    <h3>{remaining ? "Next check-in" : "How was his week?"}</h3>
                    {!!remaining && (
                      <div className="app-countdown" aria-label="Time until next check-in">
                        {[day, hour, min, sec].map((v, i) => (
                          <div key={i}>
                            <b>{String(v).padStart(2, "0")}</b>
                            <small>{["DAYS", "HRS", "MIN", "SEC"][i]}</small>
                          </div>
                        ))}
                      </div>
                    )}
                    <button className="app-primary" onClick={() => openCheckin()}>
                      {remaining ? "View or edit observations" : "Start check-in"}
                    </button>
                  </div>
                  <button className="app-row" onClick={() => go("Progress")}>
                    <span>
                      Notes for the vet
                      <small>{saved ? "1 saved question" : "No saved questions yet"}</small>
                    </span>
                    <Bookmark size={18} />
                  </button>
                  <button className="app-row" onClick={() => go("Library")}>
                    Learn about his health
                    <BookOpen size={18} />
                  </button>
                </>
              )}
              {view === "Check-in" && (
                <>
                  <button className="app-back" onClick={() => go("Care")}>
                    <ChevronLeft size={16} /> Care
                  </button>
                  <div className="app-title">
                    <small>This week</small>
                    <h2>How’s Charlie?</h2>
                    <p>Slide or tap to compare with a usual week. Tap again to clear.</p>
                  </div>
                  {prompts.map((p) => (
                    <fieldset className="app-field" key={p}>
                      <legend>{p}</legend>
                      <Segments
                        label={p}
                        items={options}
                        optional
                        index={options.indexOf(draft[p])}
                        select={(i) => setDraft((d) => ({ ...d, [p]: options[i] ?? "" }))}
                      />
                    </fieldset>
                  ))}
                  <label className="app-note">
                    Anything else?{" "}
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="A little slower on walks…"
                      rows={3}
                    />
                  </label>
                  <button
                    className="app-primary"
                    onClick={() => {
                      setJournal((j) => ({
                        ...j,
                        answers: draft,
                        note,
                        last: journal.last && remaining ? journal.last : Date.now(),
                      }));
                      go("Care");
                    }}
                  >
                    Save observations
                  </button>
                  <button className="app-text" onClick={() => go("Care")}>
                    Skip for now
                  </button>
                </>
              )}
              {view === "Progress" && (
                <>
                  <div className="app-title">
                    <small>Charlie’s journal</small>
                    <h2>Visit notes</h2>
                    <p>
                      {saved
                        ? "Your question and the relevant readings are saved on this device."
                        : "You haven’t saved a vet question yet."}
                    </p>
                  </div>
                  {saved && (
                    <div className="app-block">
                      <small>
                        <Check size={13} /> SAVED QUESTION
                      </small>
                      <h3>{saved.question}</h3>
                      {!saved.baseline && (
                        <p>
                          Dec 2025 · {savedMarker.prior} {savedMarker.unit}
                        </p>
                      )}
                      <p>
                        Dec 2026 · {savedMarker.current} {savedMarker.unit}
                      </p>
                      <button
                        className="app-text"
                        onClick={() => setJournal((j) => ({ ...j, saved: null }))}
                      >
                        Remove note
                      </button>
                    </div>
                  )}
                  {journal.last > 0 && (
                    <div className="app-block">
                      <small>WEEKLY OBSERVATIONS</small>
                      {Object.entries(journal.answers)
                        .filter(([, v]) => v)
                        .map(([k, v]) => (
                          <div className="app-row" key={k}>
                            {k}
                            <b>{v}</b>
                          </div>
                        ))}
                      <p>{journal.note}</p>
                    </div>
                  )}
                  <button className="app-primary" onClick={() => go("Care")}>
                    Back to his journal
                  </button>
                </>
              )}
              {view === "Library" && (
                <>
                  <button className="app-back" onClick={() => go("Care")}>
                    <ChevronLeft size={16} /> Care
                  </button>
                  <div className="app-title">
                    <h2>Learn with Omi</h2>
                  </div>
                  {[
                    "Reading a result over time",
                    "What is a biomarker?",
                    "Preparing for your vet visit",
                  ].map((a, i) => (
                    <div key={a}>
                      <button
                        className="app-row"
                        onClick={() => setArticle(article === i ? null : i)}
                        aria-expanded={article === i}
                      >
                        {a}
                        {article === i ? <Minus size={16} /> : <Plus size={16} />}
                      </button>
                      {article === i && (
                        <p className="app-info">
                          {
                            [
                              "Compare the dates, units and context of the measurements. Discuss changes with your vet.",
                              "A biomarker is a measurable indicator, such as a value on a blood test.",
                              "Bring the report, questions and observations about changes you have noticed.",
                            ][i]
                          }
                        </p>
                      )}
                    </div>
                  ))}
                  <a className="app-primary" href="/omi#library">
                    Explore Omi’s videos
                  </a>
                </>
              )}
              {view === "Preferences" && (
                <>
                  <button className="app-back" onClick={() => go("Home")}>
                    <ChevronLeft size={16} /> Charlie
                  </button>
                  <div className="app-title">
                    <h2>Preferences</h2>
                    <p>Choose which reminders you would like to see.</p>
                  </div>
                  {(
                    [
                      ["Weekly check-in reminders", "reminders"],
                      ["Educational updates", "education"],
                    ] as const
                  ).map(([label, key]) => (
                    <label className="app-row" key={key}>
                      {label}
                      <input
                        type="checkbox"
                        checked={journal[key]}
                        onChange={(e) => setJournal((j) => ({ ...j, [key]: e.target.checked }))}
                      />
                    </label>
                  ))}
                  <details className="app-scenarios">
                    <summary>Sample report states</summary>
                    <div role="group" aria-label="Sample report states">
                      {scenarios.map((state) => (
                        <button
                          type="button"
                          key={state}
                          aria-pressed={scenario === state}
                          onClick={() => setCase(state)}
                        >
                          {state}
                        </button>
                      ))}
                    </div>
                  </details>
                  <button className="app-text" onClick={reset}>
                    Reset sample journey
                  </button>
                </>
              )}
            </div>
          </div>
          <nav className="app-dock glass" aria-label="App navigation">
            {(
              [
                ["Home", "Charlie", House],
                ["Results", "Results", ChartNoAxesCombined],
                ["Care", "Care", CalendarHeart],
                ["Ask Omi", "Ask Omi", null],
              ] as const
            ).map(([v, label, Icon]) => (
              <button
                key={v}
                aria-current={currentTab === v ? "page" : undefined}
                onClick={() => go(v)}
              >
                {Icon ? <Icon size={20} /> : <img src="/omi/assistant.webp" alt="" />}
                <small>{label}</small>
              </button>
            ))}
          </nav>
          <div className="app-homebar" />
        </div>
      </div>
    </div>
  );
}
