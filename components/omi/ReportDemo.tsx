"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Activity, ArrowLeft, ArrowRight, ArrowUpRight, BatteryFull, Bookmark, Check, ChevronLeft, ChevronRight, CircleAlert, House, Notebook, Signal, Wifi, X } from "lucide-react";
import Showcase, { type Platform } from "./Showcase";
import { markers, type Marker } from "./data";

type Tab = "Home" | "Results" | "Vet notes";
type ReportState = "Ready" | "Loading" | "Offline";
const tabs = [{ label: "Home", icon: House }, { label: "Results", icon: Activity }, { label: "Vet notes", icon: Notebook }] as const;
const questions = {
  alt: "How does Juniper’s ALT compare with her last visit?",
  crp: "How should we read this year’s change in CRP?",
  sdma: "Is the change in SDMA worth following up?",
};
const storageKey = "omi-concept-juniper-vet-notes-v1";

export default function ReportDemo({ platform }: { platform: Platform }) {
  const ios = platform === "iOS";
  const [tab, setTab] = useState<Tab>("Home");
  const [selected, setSelected] = useState<Marker | null>(null);
  const [year, setYear] = useState<2025 | 2026>(2026);
  const [saved, setSaved] = useState<string[]>([]);
  const [reportState, setReportState] = useState<ReportState>("Ready");
  const pane = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const retry = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      if (Array.isArray(value)) setSaved(value.filter(id => markers.some(marker => marker.id === id)));
    } catch { /* Saving still works for this session when storage is unavailable. */ }
    return () => { if (retry.current) clearTimeout(retry.current); };
  }, []);
  useEffect(() => { pane.current?.scrollTo(0, 0); }, [tab, reportState]);
  useEffect(() => {
    if (selected && !dialog.current?.open) dialog.current?.showModal();
    if (!selected && dialog.current?.open) dialog.current.close();
  }, [selected]);

  function toggleNote(id: string) {
    const next = saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id];
    setSaved(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Session-only mode. */ }
  }

  function preview(state: ReportState) {
    if (retry.current) clearTimeout(retry.current);
    setTab("Results");
    setSelected(null);
    setReportState(state);
  }
  function reload() {
    preview("Loading");
    retry.current = setTimeout(() => setReportState("Ready"), 600);
  }

  return <Showcase active={platform}>
    <section className={'app-stage ' + (ios ? 'apple' : 'material')}>
      <div className="stage-intro">
        <p className="eyeline"><span className="light"/>{platform} app demo</p>
        <h1>Juniper’s<br/><em>health journal.</em></h1>
        <p>Open her annual report, compare two visits, and save a question for her vet.</p>
        <Link className="platform-link" href={ios ? "/omi/android" : "/omi/ios"}>Try the {ios ? "Android" : "iOS"} version <ArrowUpRight size={16}/></Link>
        <details className="state-controls"><summary>Preview report states</summary>
          <div>{(["Ready", "Loading", "Offline"] as const).map(state => <button key={state} onClick={() => preview(state)} aria-pressed={tab === "Results" && state === reportState}>{state}</button>)}</div>
        </details>
      </div>
      <div className="device-wrap">
        <div className="device" aria-label={platform + " app prototype"}>
          <div className="system-bar" aria-hidden="true"><span>9:41</span><i/><span><Signal size={13}/><Wifi size={13}/><BatteryFull size={17}/></span></div>
          <div className="device-pane" ref={pane}>
            {tab === "Home" && <div className="view-in">
              <div className="app-eyeline">Health journal</div>
              <div className="app-head"><h2>Juniper</h2><span>5 years old</span></div>
              <div className="pet-cover"><Image src="/omi/juniper.webp" width={740} height={983} alt="Juniper resting outside"/><div><span>DECEMBER 2026</span><strong>Her year in health</strong></div></div>
              <button className="open-report" onClick={()=>setTab("Results")}><span><small>Annual panel</small><strong>Read her results</strong></span><ArrowRight size={21}/></button>
              <button className="notes-shortcut" onClick={()=>setTab("Vet notes")}><Notebook size={18}/> Vet notes <span>{saved.length}</span><ChevronRight size={16}/></button>
            </div>}
            {tab === "Results" && <div className="view-in">
              <div className="app-eyeline">Juniper’s health journal</div><h2>Results</h2>
              {reportState === "Ready" ? <>
                <div className="year-switch" role="group" aria-label="Report year">{([2025,2026] as const).map(y=><button key={y} aria-pressed={y===year} onClick={()=>setYear(y)}>{y}</button>)}</div>
                <div className="report-banner"><Activity size={22}/><small>December {year}</small><h3>{year===2026 ? "Year two" : "Her baseline"}</h3><p>{year===2026 ? "Compare this visit with her first panel." : "Her first panel is the starting point."}</p></div>
                <h3 className="list-caption">Selected markers</h3>
                {markers.map(m => <button className="marker-row" key={m.id} onClick={()=>setSelected(m)}><span><strong>{m.name}</strong><small>{m.system}</small></span><span>{year===2026 ? m.y2 : m.y1} <small>{m.unit}</small></span><ChevronRight size={15}/></button>)}
              </> : reportState === "Loading" ? <div className="state-box" role="status"><span className="spinner"/><h3>Loading her report…</h3><button onClick={()=>preview("Ready")}>Show report</button></div> :
                <div className="state-box" role="status"><CircleAlert/><h3>Report unavailable</h3><p>The sample connection is offline.</p><button onClick={reload}>Retry</button></div>}
            </div>}
            {tab === "Vet notes" && <div className="view-in">
              <div className="app-eyeline">For Juniper’s next visit</div><h2>Vet notes</h2>
              {saved.length ? <div className="saved-list">{markers.filter(m=>saved.includes(m.id)).map(m=><article key={m.id}><small>{m.name} · {m.system}</small><p>{questions[m.id]}</p><button onClick={()=>toggleNote(m.id)}>Remove <X size={13}/></button></article>)}</div> :
                <div className="state-box"><Bookmark/><h3>No questions saved yet</h3><p>Open a marker to keep a question for Juniper’s next visit.</p><button onClick={()=>preview("Ready")}>Browse results</button></div>}
            </div>}
          </div>
          <nav className="phone-nav" aria-label="App navigation">{tabs.map(t=><button key={t.label} aria-current={tab === t.label ? "page" : undefined} onClick={()=>setTab(t.label)}><span><t.icon size={20} strokeWidth={1.8}/></span>{t.label}</button>)}</nav>
          <div className="gesture" aria-hidden="true"><i/></div>
          <dialog ref={dialog} className="marker-dialog" aria-label={selected ? selected.name + " details" : "Marker details"} onClose={()=>setSelected(null)} onClick={e=>{if(e.target===e.currentTarget)setSelected(null);}}>
            {selected && <div className="marker-detail">
              <button className="detail-back" onClick={()=>setSelected(null)}>{ios ? <ChevronLeft size={18}/> : <ArrowLeft size={18}/>} Results</button>
              <p className="app-eyeline">{selected.system} · December {year}</p><h2>{selected.name}</h2>
              <p>{selected.what}</p>
              <div className="value-pair"><div><small>2025</small><strong>{selected.y1}</strong><span>{selected.unit}</span></div>
                {year===2026 && <><ArrowRight size={17}/><div><small>2026</small><strong>{selected.y2}</strong><span>{selected.unit}</span></div></>}
              </div>
              <h3>Ask at the next visit</h3><p>{questions[selected.id]}</p>
              <button className="save-question" aria-pressed={saved.includes(selected.id)} onClick={()=>toggleNote(selected.id)}>{saved.includes(selected.id) ? <Check size={17}/> : <Bookmark size={17}/>} {saved.includes(selected.id) ? "Question saved" : "Save question"}</button>
            </div>}
          </dialog>
        </div>
        <p className="device-caption">{platform} prototype <span/> Sample data</p>
      </div>
    </section>
  </Showcase>;
}
