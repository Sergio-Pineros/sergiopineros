"use client";
import { useEffect, useState, useRef } from "react";
import {
  X,
  Dog,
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

// Illustrative canine intervals for the sample report, not Omi thresholds.
// https://www.vet.cornell.edu/animal-health-diagnostic-center/laboratories/clinical-pathology/reference-intervals/chemistry-cobas
const markers = [
  {
    name: "CRP",
    label: "Inflammation",
    unit: "mg/L",
    prior: 6.2,
    current: 4.1,
    range: [0, 12],
    desc: "CRP rises with inflammation. It can’t tell us where it started.",
    why: "His energy at play gives his vet context that a lab result alone can’t provide.",
    task: "play",
  },
  {
    name: "ALT",
    label: "Liver",
    unit: "U/L",
    prior: 42,
    current: 38,
    range: [17, 95],
    desc: "ALT is an enzyme that can rise when liver cells are injured.",
    why: "His vet can review ALT alongside his other liver tests, meals and supplements.",
    task: "meal",
  },
  {
    name: "Creatinine",
    label: "Kidneys",
    unit: "mg/dL",
    prior: 1.1,
    current: 1.0,
    range: [0.6, 1.4],
    desc: "Creatinine helps his vet assess how well his kidneys filter waste.",
    why: "His vet can compare this result with his urine tests and any changes in drinking.",
    task: "water",
  },
] as const;
type Task = (typeof markers)[number]["task"];
type DailyLog = { date: string; meal?: string; water?: string };
const tasks = {
  play: {
    title: "Play at his pace",
    help: "Let Charlie set the pace. Log his minutes and note any change in energy.",
  },
  meal: { title: "Serve his usual meal", help: "How much did Charlie eat compared with a usual day?" },
  water: {
    title: "Refill his water bowl",
    help: "How much did Charlie drink compared with a usual day?",
  },
};
const prompts = ["Appetite", "Activity and play", "Sleep", "Behavior"];
const options = ["Less", "Same", "More"];
const week = 7 * 24 * 60 * 60 * 1000;
type View =
  | "Home"
  | "Results"
  | "Ask Omi"
  | "Evidence"
  | "Vet"
  | "Plan"
  | "Care"
  | "Check-in"
  | "Note"
  | "Library"
  | "Progress"
  | "Preferences";
const scenarios = ["Ready", "First report", "Partial", "Loading", "Offline", "Vet review"] as const;
type Scenario = (typeof scenarios)[number];
type Saved = { marker: number; baseline: boolean; question: string };
type JournalNote = { id: string; text: string; createdAt: number };
const noteDate = (date: number) => new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
type Journal = {
  notes?: JournalNote[];
  log?: DailyLog;
  play?: { date: string; minutes: number };
  answers: Record<string, string>;
  questions?: string[];
  writtenAnswers?: Record<string, string>;
  note: string;
  last: number;
  saved: Saved | null;
  reminders: boolean;
  education: boolean;
};
const initial: Journal = {
  notes: [],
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
    [activeTask, setActiveTask] = useState<Task | null>(null),
    [scenario, setScenario] = useState<Scenario>("Ready"),
    [asked, setAsked] = useState(false),
    [journal, setJournal] = useState<Journal>(initial),
    [ready, setReady] = useState(false),
    [now, setNow] = useState(0),
    [draft, setDraft] = useState<Record<string, string>>({}),
    [note, setNote] = useState(""),
    [journalNoteDraft, setJournalNoteDraft] = useState(""),
    [journalNoteId, setJournalNoteId] = useState<string | null>(null),
    [questionDraft, setQuestionDraft] = useState(""),
    [editingVet, setEditingVet] = useState(false),
    [questionLabels, setQuestionLabels] = useState<string[]>(prompts),
    [writtenDraft, setWrittenDraft] = useState<Record<string, string>>({}),
    [article, setArticle] = useState<number | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const pane = body.current,
      row = detail.current;
    if (!pane || !row || view !== "Plan" || !activeTask) return;
    const bottom = row.offsetTop + row.offsetHeight;
    const available = pane.clientHeight - pane.clientWidth * 0.31;
    if (bottom > pane.scrollTop + available)
      pane.scrollTo({
        top: bottom - available,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
  }, [view, activeTask]);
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
    if (v === "Vet") { setQuestionDraft(""); setEditingVet(false); }
    if (v === "Progress") setEditingVet(false);
    setActiveTask(null);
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
    setQuestionLabels(journal.questions ?? prompts);
    setWrittenDraft(remaining ? journal.writtenAnswers ?? {} : {});
    go("Check-in");
  }
  function openJournalNote(entry?: JournalNote) {
    setJournalNoteId(entry?.id ?? null);
    setJournalNoteDraft(entry?.text ?? "");
    go("Note");
  }
  function saveJournalNote() {
    const text = journalNoteDraft.trim();
    if (!text) return;
    if (journalNoteId) {
      setJournal((j) => ({
        ...j,
        notes: (j.notes ?? []).map((entry) =>
          entry.id === journalNoteId ? { ...entry, text } : entry,
        ),
      }));
    } else {
      const entry = { id: crypto.randomUUID(), text, createdAt: Date.now() };
      setJournal((j) => ({ ...j, notes: [entry, ...(j.notes ?? [])] }));
    }
    go("Care");
  }
  const journalNotes = journal.notes ?? [];
  const m = markers[marker],
    baseline = scenario === "First report" || scenario === "Vet review",
    blocked = scenario === "Loading" || scenario === "Offline";
  const delta = +(m.prior - m.current).toFixed(1);
  const question = baseline
    ? "What should we watch for before Charlie’s next test?"
    : m.task === "meal"
      ? "Should we review Charlie’s food and supplements together with his ALT results?"
      : m.task === "water"
        ? "How does Charlie’s creatinine compare with his urine tests and drinking habits?"
        : "How does Charlie’s change in CRP fit with his energy levels and other results?";
  const today = new Date(now).toDateString();
  const log: DailyLog = journal.log?.date === today ? journal.log : { date: today };
  const minutes = journal.play?.date === today ? journal.play.minutes : undefined;
  const logPlay = (value: number) =>
    setJournal((j) => ({ ...j, play: { date: today, minutes: value } }));
  const recorded = {
    play: minutes === undefined ? undefined : `~${minutes} min`,
    meal: log.meal,
    water: log.water,
  };
  function describeToday() {
    if (m.task === "play")
      return minutes === undefined ? null : `You logged about ${minutes} min of play today.`;
    const amount = log[m.task];
    if (!amount) return null;
    const amountText = amount === "Same" ? "as much as" : amount.toLowerCase() + " than";
    return `You said Charlie ${m.task === "meal" ? "ate" : "drank"} ${amountText} usual today.`;
  }
  const plan = [m, ...markers.filter((item) => item.task !== m.task)];
  const completed = plan.filter((item) => recorded[item.task] !== undefined).length;
  const reading = year === 2025 ? m.prior : m.current;
  const rangeStatus = reading < m.range[0] ? "Below" : reading > m.range[1] ? "Above" : "Within";
  const range = `${m.range[0]}–${m.range[1]} ${m.unit}`;
  const planLink = (
    <button className="app-row plan-link" onClick={() => go("Plan")}>
      <svg viewBox="0 0 36 36" className="plan-mini" aria-hidden="true">
        <circle
          cx="18"
          cy="18"
          r="15"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          opacity=".16"
        />
        <circle
          cx="18"
          cy="18"
          r="15"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          pathLength="3"
          strokeDasharray={`${completed} 3`}
          transform="rotate(-90 18 18)"
        />
        <path
          d="M11 18l5 5 9-10"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>Charlie’s daily plan</span>
      <small>{completed}/3</small>
      <ChevronRight />
    </button>
  );
  const remaining = journal.last ? Math.max(0, journal.last + week - now) : 0;
  const day = Math.floor(remaining / 86400000),
    hour = Math.floor(remaining / 3600000) % 24,
    min = Math.floor(remaining / 60000) % 60,
    sec = Math.floor(remaining / 1000) % 60;
  const backView =
    view === "Care"
      ? "Plan"
      : view === "Evidence"
        ? "Ask Omi"
        : view === "Check-in" || view === "Library" || view === "Note"
          ? "Care"
          : null;
  const currentTab =
    view === "Home" || view === "Preferences"
      ? "Home"
      : view === "Results"
        ? "Results"
        : ["Ask Omi", "Evidence", "Vet"].includes(view)
          ? "Ask Omi"
          : "Plan";
  const selectMarker = (i: number) => {
    setMarker(i);
    setYear(2026);
    setActiveTask(null);
    setAsked(false);
  };
  const setCase = (v: Scenario) => {
    setScenario(v);
    setActiveTask(null);
    setYear(2026);
    setAsked(false);
    go("Results");
  };
  const saved = journal.saved,
    savedMarker = markers[saved?.marker ?? marker];
  const reset = () => {
    setJournal(initial);
    setArticle(null);
    setActiveTask(null);
    setDraft({});
    setNote("");
    setJournalNoteId(null);
    setJournalNoteDraft("");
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
            {backView ? (
              <button
                type="button"
                className="app-head-back"
                aria-label={`Back to ${backView}`}
                onClick={() => go(backView)}
              >
                <ChevronLeft /> <span>{backView}</span>
              </button>
            ) : (
              <img src="/omi/mark.svg" alt="Omi" width={46} height={19} />
            )}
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
                  </div>
                  <PlayRuler minutes={minutes} change={logPlay} />
                  {planLink}
                  <button
                    className="app-row"
                    onClick={() => {
                      setYear(2026);
                      go("Results");
                    }}
                  >
                    <ChartNoAxesCombined />
                    <span>Latest results</span>
                    <ChevronRight />
                  </button>
                  <button className="app-row" onClick={() => openCheckin()}>
                    <CalendarHeart />
                    <span>{remaining ? "Edit weekly check-in" : "Weekly check-in"}</span>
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
                    <span>Report history</span>
                    <ChevronRight />
                  </button>
                </>
              )}
              {view === "Results" && (
                <>
                  <div className="app-title">
                    <h2>
                      {blocked
                        ? scenario === "Loading"
                          ? "Waiting for Charlie’s report"
                          : "You’re offline"
                        : "Charlie’s results"}
                    </h2>
                  </div>
                  {blocked ? (
                    <div className="app-block">
                      {scenario === "Offline" && <p>Reconnect to load Charlie’s report.</p>}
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
                        <div>
                          <strong key={marker + "-" + year}>{reading.toFixed(1)}</strong> {m.unit}
                        </div>
                        <small>
                          {m.label} · Dec {year}
                        </small>
                        <span>
                          {rangeStatus} sample range · {range}
                        </span>
                      </div>
                      <p className="lab-summary" key={m.name}>
                        {m.desc}
                      </p>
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
                      {planLink}
                      <button
                        className="app-row ask"
                        onClick={() => {
                          setAsked(true);
                          go("Ask Omi");
                        }}
                      >
                        <img src="/omi/assistant.webp" alt="" />
                        <span>{baseline ? "Ask Omi what this means" : "Ask Omi what changed"}</span>
                        <ChevronRight />
                      </button>
                    </>
                  )}
                </>
              )}
              {view === "Ask Omi" && (
                <>
                  <div className="app-title omi-chat">
                    <img src="/omi/assistant.webp" alt="Omi assistant" />
                    <h2>
                      {blocked
                        ? "Charlie’s report is unavailable"
                        : asked
                          ? baseline
                            ? `Charlie’s ${m.name} reading`
                            : `${m.name} fell by ${delta} ${m.unit}`
                          : `Ask Omi about ${m.name}`}
                    </h2>
                  </div>
                  {blocked ? (
                    <button className="app-primary" onClick={() => go("Results")}>
                      Return to results
                    </button>
                  ) : !asked ? (
                    <>
                      <button className="app-row" onClick={() => setAsked(true)}>
                        {baseline ? "What does this mean?" : "How did his results change?"}
                        <ChevronRight />
                      </button>
                      <button className="app-row" onClick={() => go("Plan")}>
                        What can I do today?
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
                        <p>
                          {baseline
                            ? `His first sample measured ${m.current} ${m.unit}. `
                            : `His reading went from ${m.prior} to ${m.current}\u00a0${m.unit}. `}
                          {m.desc}
                        </p>
                        <p>{m.why}</p>
                        {recorded[m.task] !== undefined && (
                          <p className="logged-fact">{describeToday()}</p>
                        )}
                      </div>
                      {planLink}
                      <button className="app-row" onClick={() => go("Evidence")}>
                        View sample reports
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
                  <div className="app-title">
                    <h2>{m.name} report history</h2>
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
                    These sample ranges are based on Cornell’s canine lab intervals. Charlie’s vet can
                    explain how they apply to him.
                  </p>
                  <button className="app-primary" onClick={() => go("Vet")}>
                    Prepare a question for his vet
                  </button>
                </>
              )}
              {view === "Vet" && (
                <>
                  <div className="app-title">
                    <h2>A question for Charlie’s vet</h2>
                  </div>
                  <label className="app-note">
                    Your question
                    <textarea value={questionDraft || (editingVet ? "" : question)} onChange={(e) => { setEditingVet(true); setQuestionDraft(e.target.value); }} rows={3} />
                  </label>
                  <div className="app-block">
                    <p className="app-report-label">{m.name} sample readings</p>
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
                      setJournal((j) => ({ ...j, saved: { marker, baseline, question: editingVet ? questionDraft.trim() || question : question } }));
                      go("Progress");
                    }}
                  >
                    Save for his next visit
                  </button>
                </>
              )}
              {view === "Plan" && (
                <>
                  <div className="daily-head">
                    <div className="plan-orbit">
                      <svg viewBox="0 0 100 100" aria-hidden="true">
                        {[0, 1, 2].map((i) => (
                          <circle
                            key={i}
                            cx="50"
                            cy="50"
                            r="46"
                            pathLength="360"
                            transform={`rotate(${-86 + i * 120} 50 50)`}
                            strokeDasharray="112 248"
                            data-done={i < completed}
                          />
                        ))}
                      </svg>
                      <img src="/omi/charlie-photo.webp" alt="Charlie" />
                    </div>
                    <h2>Charlie’s daily plan</h2>
                    <small role="status">
                      {completed === 3
                        ? "All 3 steps logged today"
                        : `${completed} of 3 steps logged today`}
                    </small>
                  </div>
                  <p className="plan-context">
                    {blocked
                      ? "Waiting for Charlie’s report. You can still log today’s routine."
                      : scenario === "Vet review"
                        ? "His report is under review. Keep notes for his vet."
                        : m.task === "play"
                          ? "Track his energy alongside his CRP results."
                          : m.task === "meal"
                            ? "Track his appetite alongside his ALT results."
                            : "Track his thirst alongside his creatinine results."}
                  </p>
                  {plan.map(({ task }) => {
                    const done = recorded[task] !== undefined;
                    const open = activeTask === task;
                    return (
                      <div key={task} className="plan-task" ref={open ? detail : null}>
                        <button
                          className="app-row"
                          aria-expanded={open}
                          onClick={() => setActiveTask(open ? null : task)}
                        >
                          <i className="step-check" data-done={done}>
                            {done && <Check aria-hidden="true" />}
                          </i>
                          <span>{tasks[task].title}</span>
                          {done && <small>{recorded[task]}</small>}
                          <ChevronRight aria-hidden="true" />
                        </button>
                        {open && (
                          <div className="task-input">
                            <p>{tasks[task].help}</p>
                            {task === "play" ? (
                              <PlayRuler minutes={minutes} change={logPlay} />
                            ) : (
                              <Segments
                                label={tasks[task].title}
                                items={options}
                                optional
                                index={options.indexOf(log[task] ?? "")}
                                select={(i) =>
                                  setJournal((j) => ({ ...j, log: { ...log, [task]: options[i] } }))
                                }
                              />
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <button className="app-row journal-link" onClick={() => go("Care")}>
                    <CalendarHeart />
                    <span>Weekly care journal</span>
                    <ChevronRight />
                  </button>
                  <small className="plan-disclosure">Sample plan · Saved on this device</small>
                </>
              )}
              {view === "Care" && (
                <>
                  <div className="app-title">
                    <h2>{remaining ? "Next weekly check-in" : "How was Charlie’s week?"}</h2>
                  </div>
                  <div className="app-block">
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
                  <button type="button" className="app-row journal-add" onClick={() => openJournalNote()}>
                    <span>Add a note</span>
                    <Plus aria-hidden="true" />
                  </button>
                  {journalNotes.map((entry) => (
                    <button
                      type="button"
                      key={entry.id}
                      className="app-row journal-entry"
                      onClick={() => openJournalNote(entry)}
                    >
                      <span>
                        <span className="journal-preview">{entry.text}</span>
                        <small>{noteDate(entry.createdAt)}</small>
                      </span>
                      <ChevronRight aria-hidden="true" />
                    </button>
                  ))}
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
              {view === "Note" && (
                <>
                  <div className="app-title">
                    <h2>{journalNoteId ? "Edit note" : "A note for Charlie"}</h2>
                    {journalNoteId && (
                      <p>{noteDate(journalNotes.find((entry) => entry.id === journalNoteId)?.createdAt ?? Date.now())}</p>
                    )}
                  </div>
                  <form onSubmit={(event) => { event.preventDefault(); saveJournalNote(); }}>
                    <label className="app-note journal-editor">
                      Your note
                      <textarea
                        aria-label="Your note"
                        value={journalNoteDraft}
                        onChange={(event) => setJournalNoteDraft(event.target.value)}
                        placeholder="Something you noticed today…"
                        rows={5}
                        required
                      />
                    </label>
                    <button className="app-primary" type="submit" disabled={!journalNoteDraft.trim()}>
                      Save note
                    </button>
                    <button className="app-text" type="button" onClick={() => go("Care")}>
                      Cancel
                    </button>
                    <small className="journal-disclosure">Saved on this device</small>
                  </form>
                </>
              )}
              {view === "Check-in" && (
                <>
                  <div className="app-title">
                    <h2>Charlie’s week</h2>
                    <p>Compare with a usual week. Tap again to clear.</p>
                  </div>
                  {prompts.map((p, index) => (
                    <fieldset className="app-field" key={p}>
                      <legend><label>Question <input aria-label={`Edit ${p} question`} value={questionLabels[index]} onChange={(e) => setQuestionLabels((labels) => labels.map((label, i) => i === index ? e.target.value : label))} /></label></legend>
                      <Segments
                        label={p}
                        items={options}
                        optional
                        index={options.indexOf(draft[p])}
                        select={(i) => setDraft((d) => ({ ...d, [p]: options[i] ?? "" }))}
                      />
                      <label className="app-note">
                        Add a note
                        <textarea aria-label={`Your answer for ${questionLabels[index] || p}`} value={writtenDraft[p] ?? ""} onChange={(e) => setWrittenDraft((answers) => ({ ...answers, [p]: e.target.value }))} placeholder="Write your own answer…" rows={2} />
                      </label>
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
                        questions: questionLabels.map((label, i) => label.trim() || prompts[i]),
                        writtenAnswers: writtenDraft,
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
                    <h2>{saved ? "Question saved" : "Visit notes"}</h2>
                    <p>{saved ? "Saved on this device." : "No saved vet questions yet."}</p>
                  </div>
                  {saved && (
                    <div className="app-block">
                      {editingVet ? (
                        <label className="app-note">Your question<textarea value={questionDraft} onChange={(e) => setQuestionDraft(e.target.value)} rows={3} /></label>
                      ) : <blockquote className="app-question">{saved.question}</blockquote>}
                      <button className="app-text" onClick={() => {
                        if (editingVet) {
                          const updated = questionDraft.trim();
                          if (updated) { setJournal((j) => ({ ...j, saved: j.saved ? { ...j.saved, question: updated } : null })); setEditingVet(false); }
                        } else { setQuestionDraft(saved.question); setEditingVet(true); }
                      }}>{editingVet ? "Save question" : "Edit question"}</button>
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
                      <h3>Weekly observations</h3>
                      {Object.entries(journal.answers)
                        .filter(([, v]) => v)
                        .map(([k, v]) => (
                          <div className="app-row" key={k}>
                            {journal.questions?.[prompts.indexOf(k)] || k}
                            <b>{v}</b>
                          </div>
                        ))}
                      {Object.entries(journal.writtenAnswers ?? {}).filter(([, value]) => value.trim()).map(([key, value]) => (
                        <p key={key}><strong>{journal.questions?.[prompts.indexOf(key)] || key}</strong><br />{value}</p>
                      ))}
                      {journal.note && <p>{journal.note}</p>}
                    </div>
                  )}
                  <button className="app-primary" onClick={() => go("Care")}>
                    Back to his journal
                  </button>
                </>
              )}
              {view === "Library" && (
                <>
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
                  <div className="app-title">
                    <h2>Preferences</h2>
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
                ["Home", "Charlie", Dog],
                ["Results", "Results", ChartNoAxesCombined],
                ["Plan", "Plan", CalendarHeart],
                ["Ask Omi", "Ask Omi", null],
              ] as const
            ).map(([v, label, Icon]) => (
              <button
                key={v}
                aria-current={currentTab === v ? "page" : undefined}
                onClick={() => {
                  if (v === "Ask Omi") setAsked(false);
                  go(v);
                }}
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
