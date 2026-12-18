"use client";
import {useEffect,useState,useRef} from "react";
import {House,ChartNoAxesCombined,CalendarHeart,Settings,Check,Plus,Minus,ChevronLeft,Wifi,BatteryFull,Signal,Bookmark,BookOpen,ChevronRight} from "lucide-react";

const markers=[
  {name:"CRP",label:"Inflammation",unit:"mg/L",prior:6.2,current:4.1,desc:"CRP is a blood marker associated with inflammation."},
  {name:"ALT",label:"Liver",unit:"U/L",prior:42,current:38,desc:"ALT is an enzyme measured in a blood test that can provide information about the liver."},
  {name:"Creatinine",label:"Kidneys",unit:"mg/dL",prior:1.1,current:1.0,desc:"Creatinine is one of the markers a vet may consider when assessing kidney function."},
];
const prompts=["Appetite","Activity and play","Sleep","Behavior"];
const options=["Less","About the same","More"];
const week=7*24*60*60*1000;
type View="Home"|"Results"|"Ask Omi"|"Evidence"|"Vet"|"Care"|"Check-in"|"Library"|"Progress"|"Preferences";
const scenarios = ["Ready", "First report", "Partial", "Loading", "Offline", "Vet review"] as const;
type Scenario = typeof scenarios[number];
type Saved={marker:number; baseline:boolean;question:string};
type Journal={answers:Record<string,string>;note:string;last:number;saved:Saved|null;reminders:boolean;education:boolean};
const initial:Journal={answers:{},note:"",last:0,saved:null,reminders:true,education:false};

export default function OmiExperience({ initialView = "Home" }: { initialView?: "Home" | "Results" }) {
 const [view,setView]=useState<View>(initialView),[marker,setMarker]=useState(0),[year,setYear]=useState(2026),[expanded,setExpanded]=useState(false),[scenario,setScenario]=useState<Scenario>("Ready"),[asked,setAsked]=useState(false),[journal,setJournal]=useState<Journal>(initial),[ready,setReady]=useState(false),[now,setNow]=useState(0),[draft,setDraft]=useState<Record<string,string>>({}),[note,setNote]=useState(""),[article,setArticle]=useState<number|null>(null);
 const body=useRef<HTMLDivElement>(null);
 useEffect(()=>{try{const saved=localStorage.getItem("omi-v5-journal");if(saved){const j={...initial,...JSON.parse(saved)};setJournal(j);setDraft(j.answers);setNote(j.note)}}catch{}setReady(true);setNow(Date.now());const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t)},[]);
 useEffect(()=>{if(ready)try{localStorage.setItem("omi-v5-journal",JSON.stringify(journal))}catch{}},[ready,journal]);
 function go(v:View){setView(v);body.current?.scrollTo({top:0});}
 const m=markers[marker],baseline=scenario==="First report"||scenario==="Vet review",blocked=scenario==="Loading"||scenario==="Offline";const delta=+(m.prior-m.current).toFixed(1);
 const question=baseline?"What should we watch for before Charlie’s next test?":`How does the change in Charlie’s ${m.name} fit with his other results?`;
 const remaining=journal.last?Math.max(0,journal.last+week-now):0;
 const day=Math.floor(remaining/86400000),hour=Math.floor(remaining/3600000)%24,min=Math.floor(remaining/60000)%60,sec=Math.floor(remaining/1000)%60;
 const currentTab=view==="Home"?"Home":view==="Results"?"Results":["Ask Omi","Evidence"].includes(view)?"Ask Omi":"Care";
 const selectMarker=(i:number)=>{setMarker(i);setYear(2026);setExpanded(false);setAsked(false)};
 const setCase=(v:Scenario)=>{setScenario(v);setYear(2026);setAsked(false);go("Results")};
 const saved=journal.saved, savedMarker=markers[saved?.marker??marker];
 const reset=()=>{setJournal(initial);setDraft({});setNote("");setMarker(0);setYear(2026);setScenario("Ready");setAsked(false);go("Home")};
 return <div className="omi-phone-demo">
  <div className="omi-device">
   <span className="omi-device-buttons" aria-hidden="true"/>
   <div className="omi-phone"><div className="phone-status"><span>9:41</span><div className="phone-island"/><span><Signal size={13}/><Wifi size={13}/><BatteryFull size={17}/></span></div>
  <header className="phone-head"><img src="/omi/mark.svg" alt="Omi"/><button type="button" className="icon-button" onClick={()=>go("Preferences")} aria-label="Preferences"><Settings size={19}/></button></header>
  <div className="phone-scroll" ref={body} aria-live="polite">
   {view === "Home" && (
    <>
     <div className="phone-profile">
      <h2>Charlie</h2>
      <div className="phone-portrait"><img src="/omi/charlie-photo.webp" alt="Charlie, a golden retriever"/></div>
     </div>
     <section className="phone-summary" aria-labelledby="phone-summary-title">
      <div className="phone-summary-head"><h3 id="phone-summary-title">Health summary</h3><small>Sample data</small></div>
      <button className="phone-summary-card" onClick={() => { setYear(2026); go("Results"); }}>
       <span className="phone-summary-label">Latest blood test</span>
       <span className="phone-summary-value">{markers.length} <span>biomarkers</span></span>
       <span className="phone-summary-rule" aria-hidden="true"/>
       <span className="phone-summary-detail">View his results <ChevronRight size={16} aria-hidden="true"/></span>
      </button>
      <button className="phone-summary-card" onClick={() => { setYear(baseline ? 2026 : 2025); go("Results"); }}>
       <span className="phone-summary-label">Report history</span>
       <span className="phone-summary-value">{baseline ? 1 : 2} <span>{baseline ? "report" : "reports"}</span></span>
       <span className="phone-summary-detail">{baseline ? "December 2026" : "December 2025–2026"} <ChevronRight size={16} aria-hidden="true"/></span>
      </button>
     </section>
     <button className="phone-row" onClick={() => go("Check-in")}>
      <span><b>How has Charlie been?</b><small>{remaining ? "Your next weekly check-in is coming up." : "Take a moment to note what you’ve noticed."}</small></span>
      <Plus size={18}/>
     </button>
    </>
   )}
   {view==="Results"&&<><div className="phone-section"><small>ANNUAL BLOOD TEST · SAMPLE</small><h2>Charlie’s results</h2><p>Choose a marker and compare his readings.</p><div className="marker-tabs">{markers.map((v,i)=><button key={v.name} aria-pressed={marker===i} onClick={()=>selectMarker(i)}>{v.name}</button>)}</div></div>{blocked?<div className="phone-panel"><h3>{scenario==="Loading"?"Waiting for the report":"You’re offline"}</h3><p>{scenario==="Loading"?"Charlie’s report is still loading.":"Connect to the internet to get the latest report."}</p><button className="phone-primary" onClick={()=>setCase("Ready")}>{scenario==="Loading"?"Show sample results":"Retry"}</button></div>:<><div className="phone-panel result-panel"><small>{m.label} · {m.name}</small><div className="result-number">{(year===2025?m.prior:m.current).toFixed(1)} <span>{m.unit}</span></div><small>December {year}</small><div className="result-chart">{(baseline?[2026]:[2025,2026]).map(y=><button key={y} aria-pressed={year===y} onClick={()=>setYear(y)}><span style={{height:`${(y===2025?m.prior:m.current)/Math.max(m.prior,m.current)*100}%`}}/><small>{y}</small></button>)}</div><p>{baseline?"This is Charlie’s baseline.":`${delta} ${m.unit} lower than December 2025.`}</p></div><button className="assistant-call" onClick={()=>{setAsked(false);go("Ask Omi")}}><img src="/omi/assistant.webp" alt=""/><span><small>ASK OMI</small><b>What changed this year?</b></span></button>{scenario==="Partial"&&<p className="phone-info">Some results are still pending.</p>}{scenario==="Vet review"&&<p className="phone-info">This report is awaiting veterinary review.</p>}<button className="phone-row" onClick={()=>setExpanded(!expanded)} aria-expanded={expanded}><span>What is {m.name}?</span>{expanded?<Minus size={16}/>:<Plus size={16}/>}</button>{expanded&&<p className="phone-info">{m.desc}</p>}</>}</>}
   {view==="Ask Omi"&&<><div className="phone-section"><img className="assistant-large" src="/omi/assistant.webp" alt="Omi assistant"/><small>CHARLIE’S ANNUAL REPORT</small><h2>Let’s look at {m.name} together.</h2><p>Ask me about the results in Charlie’s sample report.</p></div>{blocked?<button className="phone-primary" onClick={()=>go("Results")}>Return to results</button>:!asked?<><button className="phone-primary" onClick={()=>setAsked(true)}>How did his results change?</button><button className="phone-row" onClick={()=>{setAsked(true)}}>What should I ask the vet?<Plus size={16}/></button></>:<><div className="phone-panel"><small>FROM CHARLIE’S REPORTS</small><h3>{baseline?`${m.current} ${m.unit}`:`${delta} ${m.unit} lower`}</h3><p>{baseline?m.desc:`Charlie’s ${m.name} went from ${m.prior} to ${m.current} ${m.unit}. These readings alone can’t explain why it changed.`}</p><p>Ask his vet how this fits with his other results and what you’ve noticed at home.</p></div><button className="phone-row" onClick={()=>go("Evidence")}>See the reports behind this<Plus size={16}/></button><button className="phone-primary" onClick={()=>go("Vet")}>Prepare a question for his vet</button></>}</>}
   {view==="Evidence"&&<><button className="phone-back" onClick={()=>go("Ask Omi")}><ChevronLeft size={16}/> Ask Omi</button><div className="phone-section"><small>REPORT EVIDENCE</small><h2>Here’s how the readings connect.</h2></div><div className="evidence-map">{!baseline&&<div><small>DEC 2025</small><b>{m.prior} {m.unit}</b></div>}<div><small>DEC 2026</small><b>{m.current} {m.unit}</b></div><div className="map-connector"/><div className="map-result">{baseline?"Baseline result":`${delta} ${m.unit} lower`}</div></div><p>Each value comes from a dated sample report. A trend is not a diagnosis.</p><button className="phone-primary" onClick={()=>go("Vet")}>Prepare a question for his vet</button></>}
   {view==="Vet"&&<><div className="phone-section"><small>VISIT NOTE</small><h2>For Charlie’s vet.</h2><p>Bring this question to your next visit.</p></div><blockquote className="vet-question">“{question}”</blockquote><div className="phone-panel"><small>{m.name} · SAMPLE REPORTS</small>{!baseline&&<div className="phone-row">December 2025 <b>{m.prior} {m.unit}</b></div>}<div className="phone-row">December 2026 <b>{m.current} {m.unit}</b></div></div><button className="phone-primary" onClick={()=>{setJournal(j=>({...j,saved:{marker,baseline,question}}));go("Progress")}}>Save for his next visit</button></>}
   {view==="Care"&&<><div className="phone-section"><small>CARE JOURNAL</small><h2>The little things matter.</h2><p>Keep track of what you notice between visits.</p></div><div className="phone-panel checkin-teaser"><small>OPTIONAL WEEKLY CHECK-IN</small><h3>{remaining?"See you in a little while.":"How was Charlie’s week?"}</h3>{!!remaining&&<div className="countdown" aria-label="Time until next check-in">{[day,hour,min,sec].map((v,i)=><div key={i}><b>{String(v).padStart(2,"0")}</b><small>{["DAYS","HRS","MIN","SEC"][i]}</small></div>)}</div>}<button className="phone-primary" onClick={()=>go("Check-in")}>{remaining?"View or edit observations":"Start check-in"}</button></div><button className="phone-row" onClick={()=>go("Progress")}><span>Notes for the vet<small>{saved?"1 saved question":"No saved questions yet"}</small></span><Bookmark size={18}/></button><button className="phone-row" onClick={()=>go("Library")}>Learn about his health<BookOpen size={18}/></button></>}
   {view==="Check-in"&&<><button className="phone-back" onClick={()=>go("Care")}><ChevronLeft size={16}/> Care</button><div className="phone-section"><small>THIS WEEK</small><h2>What have you noticed?</h2><p>Compared with Charlie’s usual week, how has he been? Skip anything you’re unsure about.</p></div>{prompts.map(p=><fieldset className="checkin-field" key={p}><legend>{p}</legend><div>{options.map(o=><button key={o} type="button" aria-pressed={draft[p]===o} onClick={()=>setDraft(d=>({...d,[p]:d[p]===o?"":o}))}>{o}</button>)}</div></fieldset>)}<label className="checkin-note">Anything else? <textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="A little slower on walks…" rows={3}/></label><button className="phone-primary" onClick={()=>{setJournal(j=>({...j,answers:draft,note,last:journal.last&&remaining?journal.last:Date.now()}));go("Care")}}>Save observations</button><button className="phone-text" onClick={()=>go("Care")}>Skip for now</button></>}
   {view==="Progress"&&<><div className="phone-section"><small>CHARLIE’S HEALTH HISTORY</small><h2>Ready for the next visit.</h2><p>{saved?"Your question and the relevant readings are saved on this device.":"You haven’t saved a vet question yet."}</p></div>{saved&&<div className="phone-panel"><small><Check size={13}/> SAVED QUESTION</small><h3>{saved.question}</h3>{!saved.baseline&&<p>Dec 2025 · {savedMarker.prior} {savedMarker.unit}</p>}<p>Dec 2026 · {savedMarker.current} {savedMarker.unit}</p><button className="phone-text" onClick={()=>setJournal(j=>({...j,saved:null}))}>Remove note</button></div>}{journal.last>0&&<div className="phone-panel"><small>WEEKLY OBSERVATIONS</small>{Object.entries(journal.answers).filter(([,v])=>v).map(([k,v])=><div className="phone-row" key={k}>{k}<b>{v}</b></div>)}<p>{journal.note}</p></div>}<button className="phone-primary" onClick={()=>go("Care")}>Back to his journal</button></>}
   {view==="Library"&&<><button className="phone-back" onClick={()=>go("Care")}><ChevronLeft size={16}/> Care</button><div className="phone-section"><small>LEARN WITH OMI</small><h2>Answers at your own pace.</h2></div>{["Reading a result over time","What is a biomarker?","Preparing for your vet visit"].map((a,i)=><div key={a}><button className="phone-row" onClick={()=>setArticle(article===i?null:i)} aria-expanded={article===i}>{a}{article===i?<Minus size={16}/>:<Plus size={16}/>}</button>{article===i&&<p className="phone-info">{["Compare the dates, units and context of the measurements. Discuss changes with your vet.","A biomarker is a measurable indicator, such as a value on a blood test.","Bring the report, questions and observations about changes you have noticed."][i]}</p>}</div>)}<a className="phone-primary" href="#library">Explore Omi’s videos</a></>}
   {view==="Preferences"&&<><button className="phone-back" onClick={()=>go("Home")}><ChevronLeft size={16}/> Charlie</button><div className="phone-section"><h2>Make it yours.</h2><p>Choose which reminders you would like to see.</p></div>{([["Weekly check-in reminders","reminders"],["Educational updates","education"]] as const).map(([label,key])=><label className="phone-row" key={key}>{label}<input type="checkbox" checked={journal[key]} onChange={e=>setJournal(j=>({...j,[key]:e.target.checked}))}/></label>)}<details className="phone-scenarios">
      <summary>Sample report states</summary>
      <div role="group" aria-label="Sample report states">
       {scenarios.map(state => <button type="button" key={state} aria-pressed={scenario === state} onClick={() => setCase(state)}>{state}</button>)}
      </div>
     </details><button className="phone-text" onClick={reset}>Reset sample journey</button></>}
  </div><nav className="phone-tabs" aria-label="App navigation">{([["Home","Charlie",House],["Results","Results",ChartNoAxesCombined],["Care","Care",CalendarHeart],["Ask Omi","Ask Omi",null]] as const).map(([v,label,Icon])=><button key={v} aria-current={currentTab===v?"page":undefined} onClick={()=>go(v)}>{Icon?<Icon size={20}/>:<img src="/omi/assistant.webp" alt=""/>}<small>{label}</small></button>)}</nav><div className="phone-homebar"/></div>
  </div>
 </div>
}
