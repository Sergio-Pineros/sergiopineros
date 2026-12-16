"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";

const readings = [
  { name: "CRP", group: "Inflammation", prior: "6.2", current: "4.1", unit: "mg/L", note: "A marker your vet can interpret alongside the rest of the report." },
  { name: "ALT", group: "Liver", prior: "39", current: "42", unit: "U/L", note: "An enzyme reported in Charlie’s panel." },
  { name: "SDMA", group: "Kidney", prior: "12", current: "13", unit: "µg/dL", note: "One of the readings in Charlie’s kidney panel." },
];
const questions = ["Appetite", "Activity and play", "Sleep", "Behavior"] as const;
const channels = ["Weekly check-ins", "Education", "Appointment reminders", "Results availability", "Care plan reminders"] as const;
const initial = { flags: [true, false, true, true, false], note: "", observations: {} as Record<string, string>, saved: null as null | { question: string; marker: number; baseline: boolean }, completed: false };
type Data = typeof initial;
type View = "Home" | "Results" | "Ask Omi" | "Care" | "Discover" | "Progress" | "Preferences";
type Scenario = "Ready" | "First report" | "Partial" | "Loading" | "Offline" | "Vet review";
const articles = [
  ["Reading a result over time", "Look for the date and unit before comparing values. Charlie’s lab table keeps both visible so you can bring them to the vet."],
  ["What does CRP stand for?", "CRP stands for C-reactive protein. You can find it under inflammation in Charlie’s sample report."],
  ["What can I bring to a visit?", "Bring a copy of the report, a short question, and any changes you’ve noticed at home."],
];
const storage = "sergio-omi-case-v1";
const reportSteps = [
  { view: "Results", label: "Results" },
  { view: "Ask Omi", label: "Ask Omi" },
  { view: "Progress", label: "Vet summary" },
] as const;
const journalTools = [
  { view: "Home", label: "Journal home" },
  { view: "Care", label: "Weekly care" },
  { view: "Discover", label: "Discover" },
  { view: "Preferences", label: "Preferences" },
] as const;
const scenarios: Scenario[] = ["Ready", "First report", "Partial", "Loading", "Offline", "Vet review"];

export default function CaseDemo({ platform = "Web" }: { platform?: string }) {
  const [data, setData] = useState<Data>(initial);
  const [view, setView] = useState<View>("Results");
  const [scenario, setScenario] = useState<Scenario>("Ready");
  const [marker, setMarker] = useState(0);
  const [year, setYear] = useState(2026);
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState(false);
  const [message, setMessage] = useState("");
  const [checkin, setCheckin] = useState(false);
  const [draft, setDraft] = useState(initial.observations);
  const [note, setNote] = useState("");
  const [article, setArticle] = useState<number | null>(null);
  const [quiz, setQuiz] = useState("");
  const [summary, setSummary] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const tools = useRef<HTMLDetailsElement>(null);
  const reportStateId = useId();
  const markerData = readings[marker];
  const baseline = scenario === "First report";
  const currentOnly = baseline || scenario === "Vet review";
  const onHold = scenario === "Loading" || scenario === "Offline";
  const question = baseline ? "What should we watch for before Charlie’s next test?" : `How does Charlie’s ${markerData.name} fit with the rest of his results?`;
  const summaryMarker = readings[data.saved?.marker ?? 0] ?? readings[0];
  const summaryHasPrior = !(data.saved?.baseline ?? baseline);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storage);
      if (raw) setData({ ...initial, ...JSON.parse(raw) });
    } catch { /* The current session remains usable. */ }
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, []);

  function save(next: Data) {
    setData(next);
    try { localStorage.setItem(storage, JSON.stringify(next)); } catch { /* Session-only mode. */ }
  }
  function go(next: View) {
    setView(next); setMessage("");
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  }
  function changeScenario(next: Scenario) {
    if (timer.current) clearTimeout(timer.current);
    setScenario(next); setOpen(false); setAsked(false); setYear(2026);
    go("Results");
  }
  function reset() {
    changeScenario("Ready"); save(initial); setMarker(0); setCheckin(false);
    setDraft({}); setNote(""); setArticle(null); setQuiz(""); setSummary(false); if (tools.current) tools.current.open = false;
  }
  function retry() {
    changeScenario("Loading"); timer.current = setTimeout(() => setScenario("Ready"), 550);
  }

  return <section id="demo" className="omi-product" aria-label={platform + " sample health journal"}>
    <div className="product-top">
      <span>Charlie’s health journal</span>
      <span className="sample">Interactive prototype · Fictional results</span>
    </div>
    <nav aria-label="Report journey" className="product-nav">
      {reportSteps.map(({ view: step, label }) =>
        <button key={step} onClick={() => go(step)} aria-current={view === step ? "page" : undefined}>{label}</button>)}
    </nav>
    <div className="product-pane">
      <h3 ref={heading} tabIndex={-1}>{view === "Home" ? "Charlie’s journal" : view === "Results" ? (open ? markerData.name : "Charlie’s results are in") : view === "Progress" ? "For Charlie’s vet" : view}</h3>
      {view === "Home" && <div className="demo-home">
        <div><p>See this year’s bloodwork and how it compares with his last test.</p><button className="action" onClick={() => changeScenario("Ready")}>Compare blood tests</button></div>
        <Image src="/omi/case-charlie.webp" alt="Charlie, the golden retriever in this fictional report" width={390} height={374} />
      </div>}
      {view === "Results" && <>

        {scenario === "Loading" && <div role="status"><p>Loading Charlie’s report…</p><button onClick={() => changeScenario("Ready")}>Show sample report</button></div>}
        {scenario === "Offline" && <div role="status"><p>The report couldn’t load. Your saved questions are still in Progress.</p><button className="action" onClick={retry}>Retry</button></div>}
        {!onHold && <>
          {baseline && <p role="status">This is Charlie’s first report. It gives you a starting point for his next test.</p>}
          {scenario === "Partial" && <p role="status">Bloodwork is available. The cellular aging result is still pending.</p>}
          {scenario === "Vet review" && <p role="status">The sample report is awaiting veterinary review.</p>}
          {open ? <>
            <button onClick={() => { setOpen(false); go("Results"); }}>All results</button>
            <p>{markerData.note}</p>
            {!currentOnly && <div role="group" aria-label="Test year" className="demo-picks">{[2025, 2026].map(item => <button key={item} aria-pressed={year === item} onClick={() => setYear(item)}>{item}</button>)}</div>}
            <div className="reading" aria-live="polite">{year === 2025 ? markerData.prior : markerData.current} <small>{markerData.unit}</small></div>
            <dl className="lab-pair">{!currentOnly && <div><dt>December 2025</dt><dd>{markerData.prior} {markerData.unit}</dd></div>}<div><dt>December 2026</dt><dd>{markerData.current} {markerData.unit}</dd></div></dl>
            {scenario === "Vet review" ? <button onClick={() => go("Progress")}>Open vet notes</button> : <button className="action" onClick={() => { setAsked(false); go("Ask Omi"); }}>Ask Omi about {markerData.name}</button>}
          </> : <>
            {scenario === "Ready" && <p>Open a result to see how it compares with Charlie’s last test.</p>}
            <div className="result-list">{readings.map((m, i) => (
              <button key={m.name} onClick={() => { setMarker(i); setOpen(true); go("Results"); }}>
                <span><b>{m.name}</b><small>{m.group}</small></span>
                <span>{m.current} {m.unit}</span>
              </button>
            ))}</div>
          </>}
        </>}
      </>}
      {view === "Ask Omi" && <>
        <p>Choose a question about Charlie’s sample {markerData.name} result.</p>
        <button className="action" onClick={() => setAsked(true)}>{baseline ? "What can I take from a first report?" : "How did his result change?"}</button>
        {asked && <div className="dialogue" role="status">
          <b>Illustrative answer</b>
          <p>{onHold ? "Open the report when it becomes available, or bring your observations to the vet." : scenario === "Vet review" ? "Charlie’s report is awaiting veterinary review. You can prepare your question while you wait." : baseline ? "You have one dated reading to bring to the vet. It will be available to compare after another test." : `Charlie’s ${markerData.name} went from ${markerData.prior} to ${markerData.current} ${markerData.unit}. Ask his vet how it fits with the rest of the report and what you’ve seen at home.`}</p>
          <button onClick={() => { save({ ...data, saved: { question, marker, baseline } }); setSummary(true); go("Progress"); setMessage("Question saved for Charlie’s visit."); }}>Save a question for the vet</button>
        </div>}
      </>}
      {view === "Care" && <>
        <p>Keep a short record of what you notice before Charlie’s next visit.</p>
        <button className="action" onClick={() => { setDraft({ ...data.observations }); setNote(data.note); setCheckin(!checkin); }} aria-expanded={checkin}>{data.completed ? "Edit weekly check-in" : "Start weekly check-in"}</button>
        {checkin && <form className="checkin" onSubmit={e => { e.preventDefault(); save({ ...data, note: note.trim(), observations: draft, completed: true }); setCheckin(false); setMessage("Weekly check-in saved."); }}>
          <p>Owner observations · All questions are optional</p>
          {questions.map(q => <label key={q}>{q}<select value={draft[q] ?? ""} onChange={e => setDraft({ ...draft, [q]: e.target.value })}><option value="">Skip</option><option>As usual</option><option>More than usual</option><option>Less than usual</option><option>Something changed</option></select></label>)}
          <label>Anything else you noticed?<textarea value={note} onChange={e => setNote(e.target.value)} rows={3}/></label>
          <div className="demo-picks"><button type="submit" className="action">Save check-in</button><button type="button" onClick={() => { setCheckin(false); setMessage("Check-in skipped."); }}>Skip this week</button></div>
        </form>}
        <p><button onClick={() => go("Preferences")}>Manage check-in reminders</button></p><details className="dialogue"><summary>Sample care plan</summary><p>Bring your saved question and a note about Charlie’s routine to the next visit. Ask the vet whether his care plan needs updating.</p></details>
      </>}
      {view === "Discover" && <div className="discover-list">{articles.map(([title, body], i) => <details key={title} open={article === i} onToggle={e => { if (e.currentTarget.open) setArticle(i); }}>
        <summary>{title}</summary><p>{body}</p>{i === 0 && <><p>What helps you compare?</p><div className="demo-picks"><button onClick={() => setQuiz("Right. Start with when it was measured and how it was reported.")}>The date and unit</button><button onClick={() => setQuiz("Try looking at the date and unit.")}>The chart color</button></div><p role="status">{quiz}</p></>}
      </details>)}</div>}
      {view === "Progress" && <>
        <p>See what you’ve saved for Charlie’s next visit.</p>
        {data.saved ? <div className="dialogue"><b>Saved vet question</b><p>{data.saved.question}</p></div> : <p>No vet questions saved yet. Open Ask Omi to add one.</p>}
        {data.completed && <div className="dialogue"><b>Owner observations</b><dl>{Object.entries(data.observations).filter(([,v])=>v).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>{data.note && <p>{data.note}</p>}</div>}
        <button className="action" aria-expanded={summary} onClick={() => setSummary(!summary)}>{summary ? "Close summary" : "Preview veterinary summary"}</button>
        {summary && <div className="dialogue"><b>Charlie’s visit summary</b><p>Sample laboratory readings</p><p>{summaryMarker.name} · December 2026 · {summaryMarker.current} {summaryMarker.unit}</p>{summaryHasPrior && <p>{summaryMarker.name} · December 2025 · {summaryMarker.prior} {summaryMarker.unit}</p>}{data.saved && <p>Saved question · {data.saved.question}</p>}{data.completed && <p>Owner observations · {[...Object.entries(data.observations).filter(([,v])=>v).map(([k,v])=>k+" — "+v),data.note].filter(Boolean).join(". ") || "No observations added."}</p>}
        <button onClick={async()=>{ try { const body = ["Charlie’s visit summary · Fictional data", `${summaryMarker.name} · Dec 2026 · ${summaryMarker.current} ${summaryMarker.unit}`, ...(summaryHasPrior ? [`${summaryMarker.name} · Dec 2025 · ${summaryMarker.prior} ${summaryMarker.unit}`] : []), ...(data.saved ? [data.saved.question] : []), ...(data.completed ? ["Owner observations", ...Object.entries(data.observations).filter(([,v])=>v).map(([k,v])=> k+" — "+v),data.note] : [])].join("\n"); await navigator.clipboard.writeText(body); setMessage("Summary copied."); } catch { setMessage("Copy is unavailable. You can select the summary text."); } }}>Copy summary</button></div>}
      </>}
      {view === "Preferences" && <div className="preferences">{channels.map((item,i)=><label key={item}><span>{item}</span><input type="checkbox" checked={data.flags[i]} onChange={e=>{ const flags=[...data.flags]; flags[i]=e.target.checked; save({...data,flags}); }}/></label>)}<p>Changes are saved on this device for the demo.</p></div>}
      <p className="demo-message" role="status">{message}</p>
    </div>
    <details ref={tools} className="product-tools">
      <summary>Journal tools and demo settings</summary>
      <div className="product-tools-content">
        <nav aria-label="Journal tools">
          {journalTools.map(({ view: tool, label }) =>
            <button key={tool} onClick={() => { if (tools.current) tools.current.open = false; go(tool); }} aria-current={view === tool ? "page" : undefined}>{label}</button>)}
        </nav>
        <div className="product-demo-settings">
          <div><label htmlFor={reportStateId}>Report state</label> <select id={reportStateId} value={scenario} onChange={e => { if (tools.current) tools.current.open = false; changeScenario(e.target.value as Scenario); }}>{scenarios.map(option => <option key={option}>{option}</option>)}</select></div>
          <button onClick={reset}>Reset demo</button>
        </div>
      </div>
    </details>
  </section>;
}
