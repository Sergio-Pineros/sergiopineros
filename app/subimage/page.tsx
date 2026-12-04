"use client";
import { useEffect, useId, useState } from "react";
import ScreenLoader from "@/components/ScreenLoader";
import NavigationThread from "./NavigationThread";
import "./navigation.css";

import { modules, optionSummary, views, type Facet, type Module } from "./workspace-data";
import { FrostedFolderLookbook, type FolderSheet } from "@/components/ui/frosted-folder-lookbook";

const applicationAssets = "/subimage/application";
const applicationPdf = applicationAssets + "/Sergio_Pineros_SubImage_Application.pdf";
const applicationSheets: FolderSheet[] = [
  { title: "Cover letter", image: applicationAssets + "/letter.webp", alt: "My letter to the SubImage team", fit: "contain", href: applicationPdf + "#page=1" },
  { title: "Early electronics", image: applicationAssets + "/electronics.webp", alt: "A small wheeled robot on a workbench" },
  { title: "At the shop", image: applicationAssets + "/at-the-shop.webp", alt: "Sergio with his laptop at a barbershop" },
  { title: "Résumé", image: applicationAssets + "/resume.webp", alt: "My product design experience and education", fit: "contain", href: applicationPdf + "#page=2" },
];

const facetOrder: Facet[] = ["signal", "context", "related", "steps", "owner"];
const icons = ["◉", "◇", "⌘", "▤", "▧"];

function Mark() {
 return <img className="wordmark" src="/subimage/wordmark.svg" width="256" height="54" alt="Subimage" />;
}

function Graph({ asset, module, active, onPick }: {
  asset: string;
  module: Module;
  active: Facet;
  onPick: (facet: Facet) => void;
}) {
  const patternId = useId();
  const { options } = views[module];
  const nodes: [Facet, number, number, string][] = [
    ["context", 48, 28, "#83a8ff"],
    ["signal", 178, 28, "#f69aca"],
    ["related", 48, 112, "#83a8ff"],
    ["steps", 178, 112, "#9cf3ba"],
  ];
  return (
    <svg className="si-graph" viewBox="0 0 226 148" role="group" aria-label={module + " relationship map"}>
      <defs><pattern id={patternId} width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".65" fill="#2b3b48" /></pattern></defs>
      <rect width="226" height="148" fill={`url(#${patternId})`} />
      {nodes.map(([key, x, y, color]) => (
        <g key={key}>
          <path d={`M ${x} ${y} Q ${x} 74 113 74`} stroke={active === key ? color : "#40515f"} strokeWidth={active === key ? 2 : 1} fill="none" />
          <g role="button" tabIndex={0} aria-label={options[key].label} onClick={() => onPick(key)}
            onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(key); } }} style={{ cursor: "pointer" }}>
            <rect x={x - 37} y={y - 12} width="74" height="24" rx="4" fill={active === key ? "#263645" : "#111b24"} stroke={color} strokeOpacity={active === key ? 1 : .5} />
            <text x={x} y={y + 4} textAnchor="middle" fill={color} fontSize="10">{options[key].node}</text>
          </g>
        </g>
      ))}
      <rect x="56" y="61" width="114" height="26" rx="4" fill="#182631" stroke="#f69aca" />
      <text x="113" y="77" textAnchor="middle" fill="#f4e8f1" fontSize="10">{asset}</text>
    </svg>
  );
}

export default function SubimagePage() {
  const [intro, setIntro] = useState<"sergio" | "subimage" | "done">("sergio");
  useEffect(() => {
    if (intro !== "subimage") return;
    const timer = window.setTimeout(() => setIntro("done"), 1500);
    return () => window.clearTimeout(timer);
  }, [intro]);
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
  const filtered = view.items.filter(row => [row.title, row.asset, row.id].join(" ").toLowerCase().includes(filter));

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
 return <main className="si">{intro !== "done" && <div className="subimage-loader" role="status" aria-label="Loading Subimage"><img src="/subimage/wordmark.svg" alt="Subimage" /></div>}{intro === "sergio" && <ScreenLoader alwaysRun onComplete={() => setIntro("subimage")} />}<style>{`
 .subimage-loader{position:fixed;inset:0;z-index:9998;display:grid;place-items:center;background:#fff}.subimage-loader img{width:min(220px,55vw);height:auto;animation:subimage-appear .55s ease both}@keyframes subimage-appear{from{opacity:0}to{opacity:1}}
 .si{--bg:#090f15;--panel:#101a23;--line:#2a3c49;--green:#9cf3ba;--pink:#f69aca;--blue:#83a8ff;min-height:100vh;background:#f7f9f5;color:#15241c;font-family:var(--font-dm-sans),Arial,sans-serif;line-height:1.45;overflow:hidden}
 .si *{box-sizing:border-box}.si button,.si input{font:inherit}.si button{cursor:pointer}.si a{color:inherit;text-decoration:none}.si button:focus-visible,.si a:focus-visible,.si input:focus-visible{outline:2px solid #83a8ff;outline-offset:3px}.si .top{max-width:1440px;margin:auto;padding:24px 5%;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #dedfd8;gap:20px}.si .wordmark{width:132px;height:auto;display:block}.si .bar .wordmark{width:102px;filter:invert(1)}.si .top nav{display:flex;gap:24px;align-items:center;font-size:14px;font-weight:600}.si .top nav a:hover{text-decoration:underline}
 .si .si-intro-section{width:90%;max-width:1320px;margin:auto;display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:3%;padding:clamp(36px,4vw,64px) 0}
 .si .eyebrow{font:600 13px/1.4 ui-monospace,monospace;letter-spacing:.065em;text-transform:uppercase}
 .si .intro .eyebrow{display:flex;align-items:center;gap:10px;color:#42534b}
 .si .intro .eyebrow:before{content:"";width:23px;height:2px;background:currentColor}
 .si h1{font-size:clamp(48px,6.1vw,92px);font-weight:550;line-height:.99;letter-spacing:-.074em;margin:16px 0 17px}
 .si h1 span{color:#2b654b}.si .si-intro-section p{font-size:clamp(16px,1.24vw,19px);line-height:1.5;max-width:43ch;margin:0 0 20px;color:#3e4b44}
 .si .hero-map{width:100%;max-width:620px;height:auto;justify-self:center}
 .si .start{display:inline-flex;align-items:center;background:#162a20;color:#fff;border-radius:6px;padding:12px 18px;font-weight:600;font-size:15px}.si .start:hover{background:#28593e}
 .si .demo-wrap{max-width:1600px;margin:0 auto;padding:0 3% 30px;scroll-margin-top:12px}.si .demo{background:var(--bg);color:#e9eff4;padding:14px;box-shadow:0 25px 60px #17222a26;position:relative;border:1px solid #273b48;border-radius:8px;background-image:linear-gradient(#a4c6de08 1px,transparent 1px),linear-gradient(90deg,#a4c6de08 1px,transparent 1px);background-size:20px 20px}.si .bar{display:flex;align-items:center;gap:15px;justify-content:space-between;padding:8px 10px 17px;flex-wrap:wrap}.si .crumb{display:flex;gap:6px;align-items:center;font:12px monospace;flex-wrap:wrap;color:#a6b7c5}.si .crumb button{background:transparent;border:0;color:inherit;padding:3px}.si .crumb button:hover{color:var(--blue)}.si .crumb b{color:var(--blue)}.si .reset{background:transparent;border:1px solid var(--line);color:#cddae6;padding:7px 10px;border-radius:4px;font-size:12px}.si .live{color:var(--green);font:11px monospace;display:flex;align-items:center;gap:6px}.si .live:before{content:"";width:7px;height:7px;border-radius:50%;background:var(--green)}.si .workspace{display:grid;grid-template-columns:148px minmax(210px,1fr) minmax(170px,.75fr) minmax(260px,1.35fr);gap:12px;align-items:stretch;min-height:510px}.si .workspace.s1{grid-template-columns:148px 1fr}.si .workspace.s2{grid-template-columns:148px minmax(210px,1fr) minmax(230px,1.4fr)}.si .panel{background:var(--panel);border:1px solid var(--line);min-width:0;position:relative;padding:12px;border-radius:6px;animation:si-in .24s ease both}@keyframes si-in{from{opacity:.2;transform:translateX(7px)}to{opacity:1;transform:translateX(0)}}.si .panel.active{border-color:#83a8ff85}.si .panel-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font:12px monospace;letter-spacing:.7px;text-transform:uppercase;color:#e1eaf2;margin-bottom:15px}.si .panel-head small{color:#9eb1c0;font:11px monospace}.si .rail{padding:8px;display:flex;flex-direction:column;gap:7px}.si .rail .panel-head{padding:6px}.si .rail button,.si .facet{display:flex;align-items:center;gap:9px;text-align:left;width:100%;background:transparent;color:#c8d5df;border:1px solid transparent;padding:11px 8px;border-radius:4px;font-size:13px}.si .rail button:hover,.si .facet:hover{background:#1b2a35}.si .rail button.selected,.si .facet.selected{border-color:#83a8ff90;background:#1b2b40;color:#b6ceff}.si .rail button span:first-child{color:var(--blue);font-size:18px}.si .rail button span:nth-child(2){margin-left:auto;color:var(--green)}.si .rail .railfoot{margin-top:auto;color:#a4b7c4;font:11px monospace;padding:8px}.si .search{width:100%;border:1px solid var(--line);background:#0b131b;color:white;padding:9px 10px;border-radius:4px;font-size:13px;margin-bottom:10px}.si .issue{position:relative;display:flex;gap:10px;text-align:left;width:100%;background:#131f29;border:1px solid #293d4b;border-radius:4px;color:#e6edf2;padding:11px 9px;margin-bottom:8px;align-items:flex-start}.si .issue:hover{border-color:#83a8ff}.si .issue.selected{border-color:var(--pink);box-shadow:inset 3px 0 var(--pink);background:#261e2d}.si .score{font:700 23px monospace;color:var(--pink);line-height:1.15}.si .issue strong{display:block;font-size:13px;line-height:1.35;font-weight:600}.si .issue small{display:block;color:#aabcca;font-size:11px;margin-top:5px}.si .tag{display:inline-block;color:var(--green);font:10px monospace;margin-top:7px}.si .map-title{margin:18px 0 8px;color:#9eb1c0;font:11px monospace;text-transform:uppercase;letter-spacing:.6px}.si .si-graph{width:100%;display:block;border:1px solid var(--line);border-radius:4px;background:#0c151e}.si .facet{margin-bottom:6px;border-color:#293d4b;background:#13202a;justify-content:space-between}.si .facet span:first-child{font-weight:600}.si .facet small{display:block;color:#a9bac8;font-size:11px;font-weight:400}.si .facet.selected{border-color:var(--blue)}.si .detail h2{font-size:24px;line-height:1.15;letter-spacing:-.6px;margin:8px 0 10px}.si .detail p{font-size:14px;color:#b5c5d2;line-height:1.5;margin:8px 0 16px}.si .metrics{display:flex;flex-wrap:wrap;gap:14px;border-block:1px solid var(--line);padding:12px 0;margin-bottom:15px}.si .metrics div{flex:1;min-width:72px}.si .metrics small{display:block;color:#9eb1c0;font:10px monospace;text-transform:uppercase}.si .metrics b{font:600 15px monospace;color:var(--pink)}.si .metrics div:last-child b{color:var(--green)}.si .step{display:flex;align-items:flex-start;gap:10px;border:1px solid var(--line);padding:12px;margin:8px 0;background:#0d1720;border-radius:4px}.si .step input{accent-color:#9cf3ba;width:17px;height:17px;flex-shrink:0}.si .step strong{font-size:14px;display:block}.si .step small{color:#a8bac9;font:11px monospace}.si .step.checked{border-color:#9cf3ba80}.si .actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.si .action{background:#192b3b;color:#d9e7ff;border:1px solid #5876a5;border-radius:4px;padding:9px 12px;font-size:12px;font-weight:600}.si .action.primary{color:#0b1911;background:var(--green);border-color:var(--green)}.si .action:hover{filter:brightness(1.15)}.si .result{border:1px solid #9cf3ba70;background:#14271f;color:#c4f5d4;padding:12px;margin-top:13px;font-size:13px;border-radius:4px}.si .detail-row{border-bottom:1px solid var(--line);padding:13px 0;display:flex;justify-content:space-between;gap:12px;font-size:13px}.si .detail-row b{color:#b6ceff;text-align:right}.si .demo-foot{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:12px 4px 0;color:#a6b6c3;font:11px monospace}.si .legend{display:flex;gap:13px;flex-wrap:wrap}.si .legend span:before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--c);margin-right:6px}.si .story{max-width:1440px;margin:auto;padding:50px 5% 65px;display:grid;grid-template-columns:1fr 1fr;gap:50px}.si .story h2{font-size:clamp(30px,4.4vw,62px);line-height:1.04;letter-spacing:-.055em;margin:10px 0 18px;font-weight:500}.si .story p{font-size:17px;max-width:550px}.si .principle{border-top:1px solid #c8d0c7;padding:17px 0;display:grid;grid-template-columns:12px 1fr;gap:16px}.si .principle b{font-size:16px}.si .principle p{margin:5px 0 0;font-size:15px}.si .swatch{width:12px;height:12px;margin-top:6px;border-radius:3px;background:var(--pink);border:1px solid #17222a4d}.si .principle:nth-child(2) .swatch{background:var(--blue)}.si .principle:nth-child(3) .swatch{background:var(--green)}.si .contact{background:#c9efcf;padding:45px 5%;display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap}.si .contact h2{font-size:clamp(27px,4vw,52px);margin:0;letter-spacing:-.05em;font-weight:500}.si .contact p{margin:8px 0 0;font-size:16px}.si .contact-links{display:flex;gap:12px;flex-wrap:wrap}.si .contact-links a{padding:12px 18px;border:1px solid #17222a;border-radius:3px;font-weight:600;font-size:14px}.si .contact-links a:first-child{background:#17222a;color:white}.si footer{padding:20px 5%;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:13px}.si footer a{text-decoration:underline}
 @media(max-width:1050px){.si .workspace,.si .workspace.s2{grid-template-columns:120px minmax(180px,1fr) minmax(170px,1fr)}.si .workspace.s3 .detail{grid-column:2/-1}.si .workspace.s1{grid-template-columns:120px 1fr}.si .rail{grid-row:1/3}.si .si-intro-section{padding-top:42px}.si .detail h2{font-size:23px}}
 @media(max-width:650px){.si .top{padding:16px 5%;gap:12px}.si .top nav{gap:12px;font-size:12px}.si .top nav a:first-child{display:none}.si .si-intro-section{grid-template-columns:1fr;gap:0;padding:28px 0 12px}.si .hero-map{width:min(100%,380px)}.si .top .wordmark{width:112px}.si .si-intro-section p{font-size:17px}.si .demo-wrap{padding:0 3% 15px}.si .demo{padding:8px}.si .workspace,.si .workspace.s1,.si .workspace.s2{display:flex;flex-direction:column;min-height:0;gap:8px}.si .rail{flex-direction:row;flex-wrap:wrap;gap:3px;align-items:center}.si .rail .panel-head,.si .railfoot{display:none}.si .rail button{width:auto;padding:7px;font-size:12px;gap:4px}.si .rail button span:nth-child(2){display:none}.si .bar .wordmark{width:86px}.si .crumb button{padding:7px 4px}.si .si-graph{max-height:180px}.si .bar{gap:8px;padding:6px 4px 10px}.si .crumb{order:3;width:100%}.si .story{grid-template-columns:1fr;gap:16px;padding:38px 5%}.si .contact{padding:30px 5%}.si .demo-foot{font-size:10px}.si .panel{padding:12px}}
 @media(prefers-reduced-motion:reduce){.si .panel{animation:none}.si *{scroll-behavior:auto!important}}

 .si footer.si-application{display:block;width:100%;max-width:none;margin:0;padding:0;border:0;background:#0b1416;color:#eef7f0}
 .si-application .ffl-head{letter-spacing:.12em;line-height:1.25;row-gap:.6em}
 .si-application .ffl-title{font-weight:600;letter-spacing:-.045em;text-transform:none;margin-bottom:.25em}
 .si-application .ffl-cover{background:linear-gradient(110deg,#7cbbaa99,#214737e8 28%,#153829f5 62%,#45705bd9);box-shadow:inset 0 0 0 1px #aae7c69c,inset 0 0 36px #5ea37b45}
 .si-application .ffl-foot{justify-content:flex-end}.si-application .ffl-mark{max-width:30%}
 .si-application .ffl-cap{display:block;text-align:left}.si-application .ffl-name{font-size:1em}
 .si .si-application a.ffl-document{color:#14261d;background:#a3edbf;font-weight:650}.si .si-application a.ffl-document:hover{background:#c2f6d5}
 .si .si-application-links{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:12px 24px;padding:0 18px 26px;font-size:14px;color:#dde7df}.si .si-application-links a:hover{text-decoration:underline}
`}</style>
 <header className="top"><Mark/><nav><a href="#approach">Design approach</a><a href="#demo">Interactive demo</a><a href="#application" onClick={() => { const button = document.querySelector<HTMLButtonElement>("#application .ffl-hint"); if (button?.getAttribute("aria-expanded") === "false") button.click(); }}>About me</a></nav></header>
 <section className="si-intro-section">
   <div className="intro">
     <h1>Follow the signal.<br/><span>Find the fix.</span></h1>
     <p>Trace a security finding through the cloud graph, then review the changes that could resolve it.</p>
     <a className="start" href="#demo">Explore the workspace</a>
   </div>
   <img className="hero-map" src="/subimage/issue-map.svg" width="560" height="330" alt="A base image finding connects to the demo-backend workload and its proposed fix."/>
 </section>
 <section id="demo" className="demo-wrap"><div className="demo">
 <div className="bar"><Mark/><nav className="crumb" aria-label="Investigation path"><button onClick={()=>setStage(1)}>{mod}</button>{stage>=2&&<><span aria-hidden="true" /><button onClick={()=>setStage(2)}>{item.id}</button></>}{stage>=3&&<><span aria-hidden="true" /><b aria-current="step">{option.label}</b></>}</nav><span className="live">DEMO DATA</span><button className="reset" onClick={() => chooseModule(mod)}>Reset view</button></div>
 <div className={"workspace s"+stage}>
 {stage >= 2 && <NavigationThread stage={stage} selection={item.id + facet} query={query} />}
 <aside className="panel rail"><div className="panel-head">Workspace</div>{modules.map((m,i)=><button key={m} aria-pressed={m === mod} className={m===mod?"selected":""} onClick={()=>chooseModule(m)}><span>{icons[i]}</span>{m}{m===mod&&<span>●</span>}</button>)}</aside>
 <section className={"panel issue-list "+(stage===1?"active":"")}>
 {stage >= 2 && <button type="button" className="thread-context" data-port="issue" onClick={() => setStage(1)} aria-label={"Change selected item: " + item.title}>
   <small>{item.id}</small><strong>{item.title}</strong><span className="edit">Change</span>
 </button>}
 <div className="panel-head">{mod}<small>{view.items.length} items</small></div><input className="search" aria-label="Search items" placeholder="Search workspace..." value={query} onChange={e=>{setQuery(e.target.value);setStage(1)}}/>{filtered.map(x=><button key={x.id} data-port={x.id === item.id ? "issue" : undefined} aria-pressed={x.id === item.id} className={"issue "+(x.id===item.id?"selected":"")} onClick={()=>chooseItem(view.items.indexOf(x))}><span className="score">{x.score}</span><span><strong>{x.title}</strong><small>{x.signal} · {x.id}</small><span className="tag">● Review available</span></span></button>)}{!filtered.length&&<p>No matching items.</p>}{stage===1&&filtered.some(x=>x.id===item.id)&&<><div className="map-title">Relationship preview</div><Graph module={mod} asset={item.asset} active={facet} onPick={chooseFacet}/></>}</section>
 {stage>=2&&<section className={"panel facet-list "+(stage===2?"active":"")}>
 {stage === 3 && <button type="button" className="thread-context" data-port="option" onClick={() => setStage(2)} aria-label={"Change selected option: " + option.label}>
   <small>{item.asset}</small><strong>{option.label}</strong><span className="edit">Change</span>
 </button>}
 <div className="panel-head thread-heading"><i data-port="options" aria-hidden="true" />{view.menu} <small>{item.id}</small></div>
 {facetOrder.map(key => {
   const selected = key === facet && stage === 3;
   return <button key={key} data-port={selected ? "option" : undefined} aria-pressed={selected} className={"facet " + (selected ? "selected" : "")} onClick={() => chooseFacet(key)}>
     <span>{view.options[key].label}<small>{optionSummary(item, key)}</small></span><span aria-hidden="true">›</span>
   </button>;
 })}
 <div className="map-title">Explore relationships</div><Graph module={mod} asset={item.asset} active={facet} onPick={chooseFacet}/></section>}
 {stage>=3&&<section className="panel detail active" key={facet+item.id}><div className="panel-head">{option.label}<small>{item.id}</small></div>
 <h2 className="thread-heading"><i data-port="detail" aria-hidden="true" />{option.heading}</h2><p>{option.description}</p><div className="metrics"><div><small>Priority</small><b>{item.score} / 100</b></div><div><small>Owner</small><b style={{color:"#83a8ff"}}>{item.owner}</b></div><div><small>Next step</small><b>Review</b></div></div>
 {facet==="steps"?<><div className="panel-head">{mod === "Issues" ? "Proposed changes" : "Review steps"} <small>{done.length}/{item.steps.length} reviewed</small></div>{item.steps.map((s,i)=><label key={s} className={"step "+(done.includes(i)?"checked":"")}><input type="checkbox" checked={done.includes(i)} onChange={()=>{setDone(d=>d.includes(i)?d.filter(n=>n!==i):[...d,i]);setPreview(false)}}/><span><small>STEP 0{i+1}</small><strong>{s}</strong><small>{done.includes(i)?"Reviewed":"Awaiting review"}</small></span></label>)}<div className="actions"><button className="action primary" onClick={()=>setPreview(v=>!v)}>{preview?"Hide preview":view.previewLabel}</button><button className="action" onClick={async()=>{try{await navigator.clipboard.writeText(prompt);setCopiedFor(item.id)}catch{setCopiedFor("");setPreview(true)}}}>{copiedFor === item.id?"Prompt copied":"Copy agent prompt"}</button></div>{preview&&<div className="result"><strong>{done.length===item.steps.length?"All steps reviewed":"Review in progress"}</strong><p style={{margin:"6px 0",color:"inherit"}}>{view.previewNote}</p><details><summary>Agent prompt</summary><p style={{color:"inherit",overflowWrap:"anywhere"}}>{prompt}</p></details></div>}</>:<><Graph module={mod} asset={item.asset} active={facet} onPick={chooseFacet}/><div className="detail-row"><span>Resource</span><b>{item.asset}</b></div><div className="detail-row"><span>{option.label}</span><b>{optionSummary(item, facet)}</b></div>
 <div className="actions"><button className="action primary" onClick={() => chooseFacet("steps")}>{view.reviewLink}</button></div></>}
 </section>}
 </div><div className="demo-foot"><span>Sample infrastructure</span><div className="legend"><span style={{"--c":"#f69aca"} as React.CSSProperties}>Risk</span><span style={{"--c":"#83a8ff"} as React.CSSProperties}>Relationship</span><span style={{"--c":"#9cf3ba"} as React.CSSProperties}>Action</span></div></div>
 </div></section>
 <section id="approach" className="story"><div><h2>Keep the evidence<br/>in view.</h2><p>Subimage already connects security evidence to prioritized issues and remediation. This exploration focuses on keeping that context visible as an engineer moves from a finding to its resolution.</p><p>I wanted an engineer reviewing a fix to be able to look back at the original signal in one click.</p></div><div>{[["Progressive disclosure","Each selection opens the next layer, preserving the path you took."],["A graph that navigates","Select a node to see how the workload connects to a signal, a resource, or a proposed fix."],["Color with a purpose","Pink flags the finding, blue connects its resources, and green marks the next action."]].map(([title,body])=><div className="principle" key={title}><span className="swatch" aria-hidden="true"/><div><b>{title}</b><p>{body}</p></div></div>)}</div></section>
 <footer id="application" className="si-application" aria-label="Application from Sergio Piñeros">
   <FrostedFolderLookbook
     title="Sergio Piñeros"
     subtitle="Product Designer"
     line="SubImage"
     wordmark="SP"
     sheets={applicationSheets}
     tint="#9cf3ba"
     background="#0b1416"
     height="clamp(430px, 68svh, 680px)"
     openLabel="Open application folder"
     closeLabel="Close folder"
     document={{ href: applicationPdf, label: "View résumé & cover letter" }}
   />
   <nav className="si-application-links" aria-label="Contact and project links">
     <a href="https://www.linkedin.com/in/sergio-pineros-c/" target="_blank" rel="noreferrer">Let’s talk</a>
     <a href="/me">Portfolio</a>
     <a href="https://www.subimage.io/" target="_blank" rel="noreferrer">Original SubImage product</a>
   </nav>
 </footer></main>
}
