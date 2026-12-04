"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { Activity, Check, CheckCheck, ChevronDown, Heart, Home, MessageCircle, Plus, RotateCcw, Signal, WifiOff } from "lucide-react";
import "./experience.css";

type AppTab = "overview" | "results" | "plan" | "chat";
type PreviewState = "ready" | "loading" | "empty" | "error";
type Marker = { id: string; name: string; category: string; unit: string; previous: number; current: number; description: string };

const markers: Marker[] = [
  { id: "crp", name: "CRP", category: "Inflammation", unit: "mg/L", previous: 4.9, current: 3.2, description: "A change to look at alongside Juniper’s routine, history, and other results." },
  { id: "alt", name: "ALT", category: "Liver", unit: "U/L", previous: 48, current: 41, description: "One part of the picture. Both check-ins are here to talk through with your vet." },
  { id: "sdma", name: "SDMA", category: "Kidneys", unit: "µg/dL", previous: 11, current: 13, description: "Seeing both years together gives your vet more context for the next conversation." },
];

const features: { id: AppTab; title: string; shortTitle: string; copy: string }[] = [
  { id: "results", title: "Understand the changes", shortTitle: "Results", copy: "Last year and this year, side by side. Every number has a little context." },
  { id: "plan", title: "Make a little progress", shortTitle: "Plan", copy: "A clear next step. A small sense of progress. Care that fits into everyday life." },
  { id: "chat", title: "Keep the conversation going", shortTitle: "Ask Omi", copy: "A place for the questions that come after the results." },
];

const tasks = [
  { title: "Save questions for your vet", detail: "Bring the changes into your next conversation." },
  { title: "Note Juniper’s current routine", detail: "Food, movement, and the little things you notice." },
  { title: "Add the next check-in", detail: "Make a little room for future Juniper." },
];

const questions = [
  { question: "What changed since last year?", answer: "In this sample profile, CRP went from 4.9 to 3.2, ALT from 48 to 41, and SDMA from 11 to 13. A trend adds context; your vet can help explain what it means for Juniper." },
  { question: "What should I ask my vet?", answer: "Try: “How do these changes fit with Juniper’s history, and is there anything we should follow up on?” Bring any changes you’ve noticed in her day-to-day routine, too." },
];

function TrendChart({ marker }: { marker: Marker }) {
  const id = useId().replace(/:/g, "");
  const max = Math.max(marker.previous, marker.current) * 1.35;
  const y1 = 142 - (marker.previous / max) * 110;
  const y2 = 142 - (marker.current / max) * 110;
  return (
    <div className="ox-trend">
      <svg viewBox="0 0 300 185" role="img" aria-label={`${marker.name}: ${marker.previous} ${marker.unit} last year and ${marker.current} ${marker.unit} this year`}>
        <defs><linearGradient id={`ox-trend-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1d92fc" stopOpacity=".18" /><stop offset="100%" stopColor="#1d92fc" stopOpacity="0" /></linearGradient></defs>
        {[52, 96, 140].map(y => <line key={y} x1="26" x2="274" y1={y} y2={y} stroke="#dddcd5" strokeDasharray="3 5" />)}
        <path d={`M38 ${y1} L262 ${y2} L262 142 L38 142 Z`} fill={`url(#ox-trend-${id})`} />
        <path d={`M38 ${y1} L262 ${y2}`} fill="none" stroke="#1d92fc" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="38" cy={y1} r="5" fill="#fdf9ef" stroke="#1d92fc" strokeWidth="2.5" />
        <circle cx="262" cy={y2} r="6" fill="#1d92fc" stroke="#fdf9ef" strokeWidth="3" />
        <text x="38" y={y1 - 15} textAnchor="middle">{marker.previous}</text>
        <text x="262" y={y2 - 15} textAnchor="middle">{marker.current}</text>
        <text x="26" y="172" className="ox-chart-label">Last year</text>
        <text x="274" y="172" textAnchor="end" className="ox-chart-label">This year</text>
      </svg>
    </div>
  );
}

export default function OmiExperience() {
  const [tab, setTab] = useState<AppTab>("overview");
  const [previewState, setPreviewState] = useState<PreviewState>("ready");
  const [detail, setDetail] = useState<Marker | null>(null);
  const [completed, setCompleted] = useState<boolean[]>([false, false, false]);
  const [savedQuestion, setSavedQuestion] = useState<string | null>(null);
  const [question, setQuestion] = useState<number | null>(null);
  const [retrying, setRetrying] = useState(false);
  const scrollArea = useRef<HTMLDivElement>(null);
  const pendingAppFocus = useRef(false);
  const stateSelectId = useId();
  const completedCount = completed.filter(Boolean).length;
  const activeFeature = tab === "overview" ? "results" : tab;

  useEffect(() => {
    if (!retrying) return;
    const timer = window.setTimeout(() => {
      setPreviewState("ready");
      setRetrying(false);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [retrying]);

  useEffect(() => {
    scrollArea.current?.scrollTo({ top: 0, behavior: "instant" });
    if (pendingAppFocus.current) {
      scrollArea.current?.focus({ preventScroll: true });
      pendingAppFocus.current = false;
    }
  }, [tab, detail, previewState]);

  function preserveAppFocus() {
    pendingAppFocus.current = scrollArea.current?.contains(document.activeElement) ?? false;
  }

  function navigate(next: AppTab) {
    preserveAppFocus();
    setTab(next);
    setDetail(null);
    setPreviewState("ready");
    setRetrying(false);
  }

  function retry() {
    preserveAppFocus();
    setPreviewState("loading");
    setRetrying(true);
  }

  function openMarker(marker: Marker | null) {
    preserveAppFocus();
    setDetail(marker);
  }

  function saveMarkerQuestion(marker: Marker) {
    setSavedQuestion(`How does the change in ${marker.name} fit with Juniper’s history?`);
    setCompleted(current => current.map((value, i) => i === 0 ? true : value));
    navigate("plan");
  }

  const navItems = [
    { id: "overview" as const, label: "Home", Icon: Home },
    { id: "results" as const, label: "Results", Icon: Activity },
    { id: "plan" as const, label: "Plan", Icon: Heart },
    { id: "chat" as const, label: "Ask Omi", Icon: MessageCircle },
  ];

  return (
    <section className="ox-section" aria-labelledby="ox-heading">
      <div id="experience" className="ox-layout">
        <div className="ox-editorial">
          <p className="ox-eyebrow">THE EVERYDAY EXPERIENCE</p>
          <h2 id="ox-heading">Their whole story.<br />In one place.</h2>
          <p className="ox-intro">Meet Juniper. See what changed, save a question, and find her next small step.</p>
          <div className="ox-features" aria-label="Explore the app">
            {features.map((feature, i) => (
              <button key={feature.id} className={`ox-feature ${activeFeature === feature.id ? "is-active" : ""}`} onClick={() => navigate(feature.id)} aria-pressed={activeFeature === feature.id}>
                <span className="ox-feature-mark" aria-hidden="true">{i === 0 ? <Activity /> : i === 1 ? <Heart /> : <MessageCircle />}</span>
                <span className="ox-feature-text"><span className="ox-feature-title"><span className="ox-feature-title-full">{feature.title}</span><span className="ox-feature-title-short">{feature.shortTitle}</span></span><span className="ox-feature-copy">{feature.copy}</span></span>
                <span className="ox-feature-plus" aria-hidden="true"><Plus /></span>
              </button>
            ))}
          </div>
          <div className="ox-state-control">
            <span className="ox-eyebrow">THE LITTLE DETAILS, TOO</span>
            <p>Good care has a thoughtful response<br className="ox-desktop-br" /> to every moment.</p>
            <div className="ox-select-wrap">
              <label htmlFor={stateSelectId}>App state</label>
              <span className="ox-select-field"><select id={stateSelectId} value={previewState} onChange={event => { setRetrying(false); setPreviewState(event.target.value as PreviewState); }}>
                <option value="ready">Results ready</option>
                <option value="loading">Loading</option>
                <option value="empty">No results yet</option>
                <option value="error">Connection issue</option>
              </select><ChevronDown aria-hidden="true" /></span>
            </div>
          </div>
        </div>

        <div className="ox-stage">
          <div className="ox-stage-caption"><span>Meet Juniper</span><span>Interactive concept · sample profile</span></div>
          <div className="ox-stage-orbit" aria-hidden="true" />
          <div className="ox-phone" aria-label="Interactive Juniper app prototype">
            <div className="ox-statusbar" aria-hidden="true"><span>9:41</span><span className="ox-status-icons"><Signal size={15} /><span className="ox-battery" /></span></div>
            <header className="ox-app-header">
              <div className="ox-dog-profile"><Image src="/omi/dog-portrait.webp" alt="" width={44} height={44} /><span><strong>Juniper</strong><span>5 years · Irish setter</span></span></div>
              <Image src="/omi/logo.svg" alt="Omi" width={49} height={20} className="ox-app-logo" />
            </header>
            <div className="ox-phone-scroll" ref={scrollArea} tabIndex={0} aria-label="App content">
              {previewState !== "ready" ? (
                <div className="ox-app-state" key={previewState} role="status" aria-live="polite">
                  {previewState === "loading" ? <>
                    <div className="ox-loading-flower" aria-hidden="true"><span /><span /><span /><span /></div>
                    <h3>A little moment.</h3><p>Getting Juniper’s story together.</p>
                    <div className="ox-skeleton" aria-hidden="true"><span /><span /><span /></div>
                    {!retrying && <button className="ox-soft-button" onClick={() => { preserveAppFocus(); setPreviewState("ready"); }}>Show results</button>}
                  </> : previewState === "empty" ? <>
                    <div className="ox-state-emblem"><Heart size={34} strokeWidth={1.3} /></div>
                    <h3>A beginning,<br />just for Juniper.</h3><p>Her first results will live here. For now, get to know her home.</p>
                    <button className="ox-primary-button" onClick={() => navigate("overview")}>Explore Juniper’s home</button>
                  </> : <>
                    <div className="ox-state-emblem ox-state-emblem-orange"><WifiOff size={32} strokeWidth={1.3} /></div>
                    <h3>A small pause.</h3><p>We couldn’t load these results.<br />Let’s try that again.</p>
                    <button className="ox-primary-button" onClick={retry}><RotateCcw size={16} />Try again</button>
                  </>}
                </div>
              ) : tab === "overview" ? (
                <div className="ox-screen ox-home" key="overview">
                  <h3>A little clearer,<br />a little closer.</h3>
                  <p className="ox-screen-intro">Here’s Juniper’s year in health.</p>
                  <div className="ox-moments-photo"><Image src="/omi/dog-portrait.webp" alt="Juniper, an Irish setter, enjoying a quiet moment" fill sizes="(max-width: 480px) 85vw, 330px" /><span>For more moments like this.</span></div>
                  <button className="ox-result-card" onClick={() => navigate("results")}>
                    <span className="ox-result-card-top"><span className="ox-card-label">HER LATEST CHECK-IN</span><Activity size={20} strokeWidth={1.5} /></span>
                    <span className="ox-result-card-title">A year of little changes.</span>
                    <span className="ox-result-card-bottom"><span>60 markers. Two years together.</span><span className="ox-card-link">See results</span></span>
                  </button>
                  <button className="ox-plan-peek" onClick={() => navigate("plan")}><span className="ox-plan-peek-icon"><Heart size={20} strokeWidth={1.5} /></span><span><strong>One small step today</strong><span>{completedCount === 3 ? "All three steps complete. Nicely done." : `${3 - completedCount} little things on her plan`}</span></span><span className="ox-mini-progress" aria-hidden="true">{completedCount}/3</span></button>
                </div>
              ) : tab === "results" ? (
                detail ? <div className="ox-screen ox-detail" key={detail.id}>
                  <button className="ox-back" onClick={() => openMarker(null)}>All results</button>
                  <div className="ox-detail-heading"><span className="ox-card-label">{detail.category}</span><h3>{detail.name}</h3></div>
                  <div className="ox-marker-value"><strong>{detail.current}</strong><span>{detail.unit}</span></div>
                  <span className={`ox-trend-tag ${detail.current > detail.previous ? "ox-trend-tag-warm" : ""}`}>{detail.current < detail.previous ? "Lower than last year" : "Up from last year"}</span>
                  <TrendChart marker={detail} />
                  <div className="ox-context"><h4>A little context</h4><p>{detail.description}</p></div>
                  <button className="ox-primary-button" onClick={() => saveMarkerQuestion(detail)}>Save a question for my vet</button>
                </div> : <div className="ox-screen ox-results" key="results">
                  <div className="ox-screen-title-row"><h3>A year, together.</h3><span className="ox-year-pill">2026</span></div>
                  <p className="ox-screen-intro">The changes, with a little context.</p>
                  <div className="ox-result-summary"><span className="ox-summary-orbit" aria-hidden="true"><span /><span /><span /></span><div><strong>60</strong><span>markers, one fuller picture</span></div></div>
                  <div className="ox-section-label"><h4>A closer look</h4><span>Year over year</span></div>
                  <div className="ox-marker-list">
                    {markers.map(marker => <button key={marker.id} className="ox-marker" onClick={() => openMarker(marker)}>
                      <span className="ox-marker-name"><strong>{marker.name}</strong><span>{marker.category}</span></span>
                      <span className="ox-marker-reading"><span><strong>{marker.current}</strong><span>{marker.unit}</span></span><span>Previously {marker.previous}</span></span>
                      <span className={`ox-marker-change ${marker.current > marker.previous ? "is-up" : ""}`} aria-hidden="true"><svg viewBox="0 0 36 24"><path d={marker.current > marker.previous ? "M2 19 L34 5" : "M2 5 L34 19"} /></svg></span>
                    </button>)}
                  </div>
                  <div className="ox-result-note"><span className="ox-note-icon"><MessageCircle size={18} /></span><p>Tap any marker to explore both check-ins and save a question.</p></div>
                </div>
              ) : tab === "plan" ? (
                <div className="ox-screen ox-plan" key="plan">
                  <h3>Little things.<br />Done with love.</h3>
                  <p className="ox-screen-intro">Juniper’s plan, at your pace.</p>
                  <div className={`ox-progress-card ${completedCount === 3 ? "is-complete" : ""}`}>
                    <div><span>{completedCount === 3 ? "A little care goes a long way." : "Every little step counts."}</span><strong aria-live="polite">{completedCount}<span> / 3</span></strong></div>
                    <div className="ox-progress-track" role="progressbar" aria-label="Plan completion" aria-valuemin={0} aria-valuemax={3} aria-valuenow={completedCount}><span style={{ width: `${completedCount / 3 * 100}%` }} /></div>
                  </div>
                  <div className="ox-task-list">
                    {tasks.map((task, i) => <button role="checkbox" aria-checked={completed[i]} className={`ox-task ${completed[i] ? "is-done" : ""}`} key={task.title} onClick={() => setCompleted(previous => previous.map((value, index) => index === i ? !value : value))}>
                      <span className="ox-checkbox" aria-hidden="true">{completed[i] && <Check size={15} strokeWidth={2.5} />}</span><span><strong>{task.title}</strong><span>{task.detail}</span></span>
                    </button>)}
                  </div>
                  {savedQuestion && <div className="ox-saved-question"><span><CheckCheck size={17} />Saved for your next visit</span><p>{savedQuestion}</p></div>}
                  {completedCount === 3 && <p className="ox-done-message" role="status">A little more ready for what’s next.</p>}
                </div>
              ) : (
                <div className="ox-screen ox-chat" key="chat">
                  <span className="ox-conversation-label">EXAMPLE CONVERSATION</span>
                  <h3>A little more<br />understanding.</h3>
                  <p className="ox-screen-intro">There’s room for every question.</p>
                  <div className="ox-chat-welcome"><span className="ox-chat-avatar"><Image src="/omi/logo.svg" alt="" width={34} height={14} /></span><p>Hi, I’m here to help you make sense of Juniper’s story. What’s on your mind?</p></div>
                  <div className="ox-question-options" aria-label="Choose a sample question">{questions.map((item, i) => <button key={item.question} onClick={() => setQuestion(i)} aria-pressed={question === i} className={question === i ? "is-selected" : ""}>{item.question}</button>)}</div>
                  {question !== null && <div className="ox-chat-answer" key={question} role="status"><p>{questions[question].answer}</p><button className="ox-chat-save" onClick={() => { setSavedQuestion(questions[question].question); setCompleted(previous => previous.map((value, i) => i === 0 ? true : value)); navigate("plan"); }}>Keep this in my plan</button></div>}
                </div>
              )}
            </div>
            <nav className="ox-app-nav" aria-label="Juniper app navigation">{navItems.map(({ id, label, Icon }) => <button key={id} onClick={() => navigate(id)} aria-current={tab === id ? "page" : undefined} className={tab === id ? "is-active" : ""}><Icon size={21} strokeWidth={1.5} /><span>{label}</span></button>)}</nav>
            <div className="ox-home-indicator" aria-hidden="true"><span /></div>
          </div>
          <p className="ox-stage-footer">Go ahead. Tap around.</p>
        </div>
      </div>
    </section>
  );
}
