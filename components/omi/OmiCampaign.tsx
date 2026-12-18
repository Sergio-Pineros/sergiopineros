"use client";
import {useState,useEffect,useRef,useCallback,type CSSProperties} from "react";
import DiscCascadeCarousel from "../ui/disc-cascade-carousel";
import OmiExperience from "./OmiExperience";
import OmiLoader from "./OmiLoader";
import campaign from "./campaign-assets.json";
import {Play,Pause,X,Download,Check,Mail,ChevronLeft,ChevronRight} from "lucide-react";

const figma="https://www.figma.com/design/M0B4pWRou2pR5GUrTxWIFe/Untitled?node-id=";
const groups=campaign.map(g=>({...g,assets:[...g.assets].sort((a,b)=>a.file.localeCompare(b.file))}));
type Asset=typeof groups[number]["assets"][number];

const channelNames=["Instagram","TikTok","YouTube","Substack","LinkedIn","Email"];
const channelLogos = ["instagram", "tiktok", "youtube", "substack", "linkedin"];

function BrandLogo({ name, size = 24 }: { name: string; size?: number }) {
 return <img className="omi-channel-logo" src={`/omi/brands/${name}.svg`} alt="" width={size} height={size}/>;
}
type Album={label:string;assets:Asset[];layout?:"six"|"banner"|"two"|"four"|"three"|"quad"};
const album=(group:number,label:string,first:number,last:number,layout?:Album["layout"]):Album=>({label,assets:groups[group].assets.slice(first-1,last),layout});
const channelAlbums:Album[][]=[
 [album(0,"Feed",1,3,"three"),album(0,"More feed posts",4,7,"four"),album(0,"Stories & ads",8,11,"four"),album(0,"Carousel",13,15,"three"),album(0,"Carousel continued",16,17,"two"),{label:"Profile & highlights",assets:[groups[0].assets[11],...groups[0].assets.slice(17)],layout:"six"}],
 [album(1,"Profile & covers",1,4,"four"),album(1,"Video scripts",5,7,"three")],
 [{label:"Channel & thumbnails",assets:[...groups[2].assets.slice(0,3),groups[2].assets[6]],layout:"quad"},album(2,"Shorts",4,6,"three")],
 [album(3,"Editorial & newsletter",1,4,"quad")],
 [album(4,"Company banner & posts",1,4,"banner")],
 [album(5,"Campaign headers",1,3,"three"),album(5,"Lifecycle emails",4,6,"three")],
];
const campaignAlbums=[album(6,"Campaign concepts",1,3,"three"),album(6,"More concepts",4,6,"three"),album(6,"Display & retargeting",7,8,"two")];
const screens = [
 { id: "ios", label: "Charlie’s results", chapter: "iOS app", duration: 0 },
 { id: "journey", label: "How Charlie got here", chapter: "Journey", duration: 0 },
 { id: "campaign", label: "Campaign concepts", chapter: "Campaign", duration: 14000 },
 { id: "website", label: "Website and booking", chapter: "Website", duration: 0 },
 ...channelNames.map((label, index) => ({ id: "channel-" + index, label, chapter: "Campaign", duration: 16000 })),
 { id: "library", label: "Video library", chapter: "Library", duration: 0 },
 { id: "closing", label: "What I built", chapter: "", duration: 0 },
];
const chapters = [
 ["iOS app", "App", "ios"],
 ["Journey", "Story", "journey"],
 ["Campaign", "Ads", "campaign"],
 ["Website", "Web", "website"],
 ["Library", "Library", "library"],
] as const;

const getAlbums=(id:string)=>id==="campaign"?campaignAlbums:id.startsWith("channel-")?channelAlbums[Number(id.slice(8))]:undefined;
const screenIndex = (hash: string) => {
 const target = hash === "#top" || hash === "#product" ? "#ios" : hash === "#channel-6" ? "#campaign" : hash;
 return screens.findIndex(screen => "#" + screen.id === target);
};
function Gallery({album,onAsset}:{album:Album;onAsset:(a:Asset)=>void}){
 return <div className={"deck-gallery deck-gallery--"+(album.layout||"three")}>{album.assets.map(a=><button className="deck-tile" key={a.id} onClick={()=>onAsset(a)} aria-label={"Preview "+a.name}><span className="deck-asset-sheet" style={{"--asset-ratio":a.w/a.h} as CSSProperties}><span className="deck-tile-image"><img src={assetURL(a)} alt={a.name} width={a.w} height={a.h} decoding="async"/></span><span className="deck-tile-caption"><span>{a.name.split(" / ")[1].split(" · ")[0]}</span><small>{a.w} × {a.h}</small></span></span></button>)}</div>
}
function AlbumTabs({albums,page,onChange}:{albums:Album[];page:number;onChange:(i:number)=>void}){
 if(albums.length<2)return null;
 return <div className="deck-album-tabs" role="group" aria-label="Asset sets">{albums.map((a,i)=><button key={a.label} type="button" aria-pressed={i===page} onClick={()=>onChange(i)}>{a.label}</button>)}</div>;
}
const videos=[
 ["VqESAYfI9Eg","T3, T4, TSH: The Thyroid Markers Behind Low Energy in Dogs","1:10"],["Nbz5pMMbrU0","Your Dog Hides Pain. Their Cells Don't.","0:54"],["m1-KHv3nfik","The future of pet healthcare is here","2:02"],["dAZPQhYitpI","The Real Reason Your Dog Can't Stop Having Stomach Issues","0:56"],["W71Wu28xdK8","Your Dog's Kidneys Are Failing Silently","1:26"],["70CSMudPUI8","Your Dog Slowing Down Isn’t “Just Aging”","1:04"],["-fdDBKJZXeE","Is Your Dog’s Heart Working Too Hard?","1:00"],["rzUbFcaBcs0","The Longevity Switch You Can Influence in Your Dog","1:16"],["PbDzOJIc5Hk","The Early Signal of Hidden Inflammation in Your Dog","1:25"],["4Z5zhTkX3wI","For more playdates together","0:21"],["dgvspQEEb40","For more rests together","0:32"],["Q76t0j69LDE","Make-believe drama. Actual health metrics.","0:25"],["_8kQk04Q-x8","For more walks together","1:02"],["3XPMm47MyuM","Spilling all the beans","0:36"],["IMhsPQclhJs","Don't worry, we get it. We love dogs, too.","0:17"],["UzN6c0m6xk0","Hyper-fixated. It's a personality trait","0:14"],["lAeqio5k-f0","Join the future of pet healthcare","2:07"],["2Y3j2t4UgTM","For more adventures together","0:33"],["z0pPObvn65s","The Hormone That Influences Your Dog’s Aging: IGF-1 Explained","1:51"],
];
const assetURL=(a:Asset)=>"/omi/campaign/"+a.file;
const discItems=videos.map(([id,title,time])=>({title,src:`https://i.ytimg.com/vi/${id}/hqdefault.jpg`,alt:title,label:title.length>42?title.slice(0,39)+"…":title,credits:[{label:"From",value:"Omi Health"},{label:"Duration",value:time}]}));

function AssetModal({asset,close}:{asset:Asset;close:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{dialog.current?.showModal()},[]);
 return <dialog ref={dialog} className="omi-dialog" onCancel={close} onClick={e=>{if(e.target===dialog.current)close()}}><div className="asset-dialog-content"><button className="dialog-close" onClick={close} aria-label="Close preview"><X/></button><img src={assetURL(asset)} alt={asset.name}/><div><h3>{asset.name.split(" · ")[0]}</h3><p>{asset.w} × {asset.h} px</p><a href={assetURL(asset)} download>Download image <Download size={15}/></a><a href={figma+asset.id.replace(":","-")} target="_blank" rel="noreferrer">View in Figma</a></div></div></dialog>
}
type CampaignPopup = "membership" | "results";

const popupCopy = {
 membership: {
  photo: "/omi/popup-membership.webp",
  alt: "A golden retriever rests a paw in their human’s hand.",
  title: "A little help, human?",
  body: "Get a closer look at what Omi includes, from the first lab visit to the results you’ll talk through with your vet.",
 },
 results: {
  photo: "/omi/popup-results.webp",
  alt: "A scruffy terrier rests beside their human at home.",
  title: "I can’t tell you how I feel.",
  body: "See how Charlie’s lab results can help you spot what’s changed and bring better questions to his vet.",
 },
};

function CampaignDialog({ variant, onClose, onPreviewResults }: {
 variant: CampaignPopup;
 onClose: () => void;
 onPreviewResults: () => void;
}) {
 const dialog = useRef<HTMLDialogElement>(null);
 const [submitted, setSubmitted] = useState(false);
 const copy = popupCopy[variant];

 useEffect(() => {
  const element = dialog.current;
  if (element && !element.open) element.showModal();
 }, []);

 return (
  <dialog
   ref={dialog}
   className="campaign-popup"
   aria-labelledby="campaign-popup-title"
   onClose={onClose}
   onClick={event => {
    if (event.target === event.currentTarget) event.currentTarget.close();
   }}
  >
   <div className="campaign-popup-panel">
    <img className="campaign-popup-photo" src={copy.photo} alt={copy.alt}/>
    <button
     type="button"
     className="campaign-popup-close"
     onClick={() => dialog.current?.close()}
     aria-label="Close campaign preview"
    ><X size={22} aria-hidden="true"/></button>
    <div className="campaign-popup-content">
     <h2 id="campaign-popup-title">{copy.title}</h2>
     <p>{copy.body}</p>
     {variant === "results" ? (
      <button type="button" className="landing-cta" onClick={onPreviewResults}>Open Charlie’s demo</button>
     ) : submitted ? (
      <div className="campaign-popup-confirmation" role="status">
       <p>Thanks for lending a hand.</p>
       <small>Preview complete. No email was sent.</small>
      </div>
     ) : (
      <form className="campaign-popup-form" onSubmit={event => {
       event.preventDefault();
       setSubmitted(true);
      }}>
       <label htmlFor="campaign-preview-email">Email address</label>
       <input id="campaign-preview-email" type="email" autoComplete="off" placeholder="you@example.com" required/>
       <button type="submit" className="landing-cta">Send me the details</button>
       <small>Prototype only. Your email stays on this page.</small>
      </form>
     )}
    </div>
   </div>
  </dialog>
 );
}

function Landing({ onPreviewResults }: { onPreviewResults: () => void }) {
 const [popup, setPopup] = useState<CampaignPopup | null>(null);
 const [booking,setBooking]=useState(false),[step,setStep]=useState(0),[city,setCity]=useState("New York"),[slot,setSlot]=useState(""),[dog,setDog]=useState("");
 const choose=()=>{setStep(0);setBooking(true)};
 return <section className="deck-landing">
 <div className="landing-demo" tabIndex={0} aria-label="Interactive website preview">
  <div className="landing-top"><span>Available in New York and Los Angeles</span><span>Redesign concept</span></div>
  <header className="landing-nav"><img src="/omi/mark.svg" alt="Omi Health"/><nav><a href="#landing-how">How it works</a><a href="#landing-tests">What we test</a><a href="#landing-faq">Questions</a></nav><button onClick={choose}>Book a test</button></header>
  <div className="landing-hero"><div><h2>Give me a hand, human.</h2><p>You know your dog better than anyone. Omi helps you understand what they can’t tell you, with regular lab testing and clear results to discuss with their vet.</p><button className="landing-cta" onClick={choose}>Book a test</button><a href="#landing-how">See how it works</a></div></div>
  <div className="landing-how" id="landing-how"><h3>Care that continues after the visit.</h3><div className="landing-steps"><figure><img src="/omi/omi-visit.webp" alt="A veterinary technician bandages Charlie’s front leg after his blood draw"/><figcaption><h4>One visit near you.</h4><p>Arrange a sample collection at a partner location.</p></figcaption></figure><figure><img src="/omi/omi-results.webp" style={{objectPosition:"65% center"}} alt="Charlie rests on his owner’s lap as she reviews his results on her phone"/><figcaption><h4>Results you can understand.</h4><p>Explore your dog’s lab report and bring questions to your veterinarian.</p><button type="button" className="landing-popup-link" onClick={() => setPopup("results")}>Preview the results</button></figcaption></figure><figure><img src="/omi/omi-care.webp" style={{objectPosition:"center top"}} alt="Charlie looks up at his owner on their daily walk"/><figcaption><h4>Keep caring, every day.</h4><p>Follow your vet’s guidance and compare future reports.</p></figcaption></figure></div></div>
  <div className="landing-tests" id="landing-tests"><div><h3>Know more about what’s happening inside.</h3><p>Explore categories of information from your dog’s lab results. Each result needs to be read in context by a veterinary professional.</p><button className="landing-cta" onClick={choose}>Find a location</button></div><div className="science-map"><img src="/omi/loader.webp" alt="Blue stippled illustration of a dog with its human"/><div className="science-nodes"><span>Bloodwork</span><span>Metabolism</span><span>Inflammation</span><span>Organ health</span></div></div></div>
  <div className="landing-faq" id="landing-faq"><h3>A few good questions.</h3>{[["Where can I book?","Omi currently serves New York and Los Angeles. This is a sample booking flow."],["What happens after the test?","You can review the lab results and discuss them with your veterinarian."],["Does Omi replace my veterinarian?","No. The proposed experience helps you understand and organize information for conversations with your vet."]].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
  <div className="landing-end"><h3>Here’s to more days together.</h3><button className="landing-cta" onClick={choose}>Book a test</button></div></div>
  {booking&&<div role="presentation" className="booking-overlay"><div className="booking-modal" role="dialog" aria-modal="true" aria-label="Sample booking"><button className="dialog-close" onClick={()=>setBooking(false)} aria-label="Close"><X/></button>{step===0?<><h3>Book a sample visit</h3><p>Choose your city. No real appointment or payment.</p><div className="booking-options">{["New York","Los Angeles","Somewhere else"].map(c=><button key={c} aria-pressed={city===c} onClick={()=>{setCity(c);setSlot("")}}>{c}</button>)}</div><label>Dog’s name (optional)<input value={dog} onChange={e=>setDog(e.target.value)} placeholder="Charlie"/></label><button className="landing-cta" onClick={()=>setStep(1)}>Continue</button></>:step===1?<><h3>{city==="Somewhere else"?"Join the sample waitlist":"Choose a sample appointment."}</h3>{city!=="Somewhere else"&&<div className="booking-options">{["Monday · 10:30 AM","Wednesday · 2:00 PM","Friday · 11:30 AM"].map(s=><button key={s} aria-pressed={slot===s} onClick={()=>setSlot(s)}>{s}</button>)}</div>}<button className="landing-cta" disabled={!slot&&city!=="Somewhere else"} onClick={()=>setStep(2)}>Review selection</button><button className="phone-text" onClick={()=>setStep(0)}>Back</button></>:step===2?<><h3>{city==="Somewhere else"?"Waitlist preview":"Review your booking"}</h3><p>{dog||"Your dog"} · {city}</p>{slot&&<p>{slot}</p>}<p>Example annual membership · $365</p><p>This is a prototype. No appointment is booked, no payment is collected and no information is sent.</p><button className="landing-cta" onClick={()=>setStep(3)}>Confirm sample</button><button className="phone-text" onClick={()=>setStep(1)}>Back</button></>:<><Check size={32}/><h3>All set, human.</h3><p>You’ve completed the sample flow. For real appointments, visit Omi’s official site.</p><a href="https://omihealth.com/" target="_blank" rel="noreferrer">Visit Omi Health</a><button className="landing-cta" onClick={()=>setBooking(false)}>Return to the study</button></>}</div></div>}
  {popup && <CampaignDialog variant={popup} onClose={() => setPopup(null)} onPreviewResults={onPreviewResults}/>}
 </section>
}

function VideoLibrary(){
 const [selected,setSelected]=useState(0),[play,setPlay]=useState(false);
 const v=videos[selected];
 return <div className="deck-library">
  {play?<div className="deck-video-player"><iframe src={`https://www.youtube-nocookie.com/embed/${v[0]}?autoplay=1`} title={v[1]} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/></div>:<div className="disc-shell"><DiscCascadeCarousel items={discItems} index={selected} height="clamp(240px, 48dvh, 510px)" discSize="clamp(170px, 26vw, 380px)" brand="" indexLabel="All videos" background="#e8eff4" color="#173349" serif="var(--font-dm-sans), sans-serif" sans="var(--font-dm-sans), sans-serif" display="var(--font-dm-sans), sans-serif" reviews={false} details={false} spin={0} onIndexChange={i=>{setSelected(i);setPlay(false)}} onSelect={(_,i)=>{setSelected(i);setPlay(true)}} hint="" controls={true}/></div>}
  <div className="video-selection"><div><h3>{v[1]}</h3><p>Omi Health · {v[2]}</p></div><button className="landing-cta" onClick={()=>setPlay(!play)}>{play?<X size={16}/>:<Play size={16}/>} {play?"Back to library":"Play video"}</button></div>
  <div className="video-index"><label>All {videos.length} videos<select value={selected} onChange={e=>{setSelected(+e.target.value);setPlay(false)}}>{videos.map((v,i)=><option value={i} key={v[0]}>{v[1]}</option>)}</select></label><a href={play?`https://www.youtube.com/watch?v=${v[0]}`:"https://www.youtube.com/@omipethealth"} target="_blank" rel="noreferrer">{play?"Watch on YouTube":"Original Omi channel"}</a></div>
 </div>;
}
export default function OmiCampaign(){
 const [index,setIndex]=useState(0),[page,setPage]=useState(0),[asset,setAsset]=useState<Asset|null>(null),[auto,setAuto]=useState(false),[visible,setVisible]=useState(true);
 const screen=screens[index];
 const albums=getAlbums(screen.id);
 const activeAlbum=albums?.[Math.min(page,albums.length-1)];
 const running=visible&&auto&&!asset&&screen.duration>0;
 const go=useCallback((next:number,manual=true)=>{
  const i=Math.max(0,Math.min(screens.length-1,next));
  setIndex(i);setPage(0);setAsset(null);
  if(manual)setAuto(false);
  if(window.location.hash!=="#"+screens[i].id)history.replaceState(null,"","#"+screens[i].id);
 },[]);
 useEffect(()=>{
  const sync=()=>{const found=screenIndex(location.hash);if(found>=0){setIndex(found);setPage(0);setAsset(null);setAuto(false)}};
  sync();window.addEventListener("hashchange",sync);
  const mq=matchMedia("(prefers-reduced-motion: reduce)");
  if(mq.matches)setAuto(false);
  const reduce=()=>{if(mq.matches)setAuto(false)};
  mq.addEventListener("change",reduce);
  const vis=()=>setVisible(!document.hidden);
  vis();document.addEventListener("visibilitychange",vis);
  return()=>{window.removeEventListener("hashchange",sync);mq.removeEventListener("change",reduce);document.removeEventListener("visibilitychange",vis)};
 },[]);
 useEffect(()=>{
  if(!running)return;
  const timer=window.setTimeout(()=>{
   if(albums&&page<albums.length-1)setPage(p=>p+1);
   else go(index+1,false);
  },screen.duration);
  return()=>clearTimeout(timer);
 },[running,index,page,screen.duration,albums,go]);
 const openScreen = (id: string) => go(screens.findIndex(screen => screen.id === id));
 const advance = useCallback((direction: number) => {
  const next = direction > 0 && index === screens.length - 1 ? 0 : index + direction;
  go(next);
 }, [index, go]);
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{
   if(e.defaultPrevented||asset||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
   const el=e.target as HTMLElement|null;
   if(el?.closest("button,a,input,select,textarea,video,iframe,summary,[contenteditable],.deck-library,.deck-landing,.omi-phone-demo"))return;
   if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();advance(e.key==="ArrowRight"?1:-1)}
  };
  window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);
 },[asset,advance]);
 const openAsset=(a:Asset)=>{setAuto(false);setAsset(a)};
 const pickAlbum=(p:number)=>{setAuto(false);setPage(p)};
 const channel=screen.id.startsWith("channel-")?Number(screen.id.slice(8)):-1;
 const channelLogo = channelLogos[channel];
 return <main className="omi-rebuild omi-deck">
  <OmiLoader/>
  <header className="deck-header">
   <button className="deck-brand" onClick={()=>go(0)} aria-label="Start over"><img src="/omi/mark.svg" alt="Omi Health"/></button>
   <nav aria-label="Presentation chapters" className="deck-chapters">
    {chapters.map(([name, shortName, id]) => <button key={id} aria-label={name} aria-current={screen.chapter === name ? "page" : undefined} onClick={() => openScreen(id)}><span className="deck-chapter-full">{name}</span><span className="deck-chapter-short">{shortName}</span></button>)}
   </nav>
   <div className="deck-mobile-progress" aria-hidden="true">
    {screens.map(({ id }, position) => <span key={id} data-step={position === index ? "current" : position < index ? "seen" : undefined}/>)}
   </div>
  </header>
  <div className="deck-stage" id={screen.id} aria-label={screen.label} key={screen.id}>
   {screen.id === "journey" && (
    <section className="deck-cover deck-journey">
     <div className="deck-cover-copy">
      <h1>It started with an ad.</h1>
      <p>Charlie’s owner saw the campaign, booked a test online and received the lab report you just explored.</p>
      <button className="landing-cta" onClick={() => openScreen("campaign")}>See the campaign</button>
     </div>
    </section>
   )}
   {screen.id==="campaign"&&activeAlbum&&<section className="deck-visual"><div className="deck-heading"><h1>Give me a hand, human.</h1></div><AlbumTabs albums={campaignAlbums} page={page} onChange={pickAlbum}/><Gallery key={page} album={activeAlbum} onAsset={openAsset}/></section>}
   {channel>=0&&activeAlbum&&albums&&<section className="deck-visual"><div className="deck-heading deck-channel-heading"><h1>{channelLogo ? <BrandLogo name={channelLogo}/> : <Mail size={24} strokeWidth={1.7} aria-hidden="true"/>} {channelNames[channel]}</h1><AlbumTabs albums={albums} page={page} onChange={pickAlbum}/></div><Gallery key={page} album={activeAlbum} onAsset={openAsset}/></section>}
   {screen.id==="website"&&<section className="deck-workspace" onPointerDown={()=>setAuto(false)}><div className="deck-heading"><h1 className="deck-website-title">Booking Charlie’s first test</h1></div><Landing onPreviewResults={() => openScreen("ios")}/></section>}
   {screen.id === "ios" && (
    <section className="deck-app" aria-label="Interactive iOS app" onPointerDown={() => setAuto(false)}>
     <div className="deck-app-intro">
      <h1>Understand Charlie’s health.</h1>
      <p>Explore a sample report and plan his next vet visit.</p>
      <button type="button" className="landing-popup-link" onClick={() => openScreen("journey")}>How did Charlie get here?</button>
     </div>
     <OmiExperience/>
    </section>
   )}
   {screen.id==="library"&&<section className="deck-workspace" onPointerDown={()=>setAuto(false)}><div className="deck-heading"><h1>Learn with Omi.</h1></div><VideoLibrary/></section>}
   {screen.id==="closing"&&<footer className="deck-closing"><img src="/omi/mark.svg" alt="Omi Health"/><h1>From the first ad to the next vet visit.</h1><p>I’m Sergio Piñeros. I designed the campaign and built the website, booking flow, and interactive iOS prototype.</p><div className="closing-next"><p>What I’d explore next</p><ul><li>Test whether dog owners can explain their dog’s results in their own words, then keep improving where the app falls short.</li><li>Research weekly check-ins, optional learning and ways to share observations with the vet. These ideas need more research.</li></ul></div><div className="deck-credit-links"><a href="https://www.linkedin.com/in/sergio-pineros-c/" target="_blank" rel="noreferrer"><BrandLogo name="linkedin" size={21}/> LinkedIn</a><a href={figma+"102-3434"} target="_blank" rel="noreferrer"><svg width="21" height="21" viewBox="0 0 38 57" aria-hidden="true"><path fill="#f24e1e" d="M19 0H9.5a9.5 9.5 0 0 0 0 19H19z"/><path fill="#ff7262" d="M19 0h9.5a9.5 9.5 0 0 1 0 19H19z"/><path fill="#a259ff" d="M19 19H9.5a9.5 9.5 0 0 0 0 19H19z"/><circle fill="#1abcfe" cx="28.5" cy="28.5" r="9.5"/><path fill="#0acf83" d="M19 38H9.5A9.5 9.5 0 1 0 19 47.5z"/></svg> Project</a></div><small>Independent speculative design study.<br/>Not affiliated with Omi Health.<br/><span className="closing-not-yet">(not yet)</span></small></footer>}
  </div>
  <button type="button" className="deck-edge deck-edge--previous" aria-label="Previous screen" onClick={() => advance(-1)} disabled={index === 0}/>
  <button type="button" className="deck-edge deck-edge--next" aria-label={index === screens.length - 1 ? "Start over" : "Next screen"} onClick={() => advance(1)}/>
  <span className="deck-mobile-status" aria-live="polite">{screen.label} · {index + 1} of {screens.length}</span>
  <footer className="deck-controls" aria-label="Presentation controls">
   <button className="deck-prev" onClick={()=>advance(-1)} disabled={index===0}><ChevronLeft size={18}/> <span>Previous</span></button>
   <div className="deck-progress"><div className="deck-progress-line">{screens.map((s,i)=><button key={s.id} type="button" title={s.label} aria-label={"Go to "+s.label} aria-current={i===index?"step":undefined} className={i<index?"seen":""} onClick={()=>go(i)}>{i===index&&running&&<span key={screen.id+"-"+page} className="deck-timer" style={{animationDuration:screen.duration+"ms"}}/>}</button>)}</div><span aria-live="polite">{index+1} / {screens.length}</span></div>
   <button className="deck-autoplay" aria-label={auto?"Pause automatic advance":"Resume automatic advance"} aria-pressed={auto} onClick={()=>setAuto(a=>!a)} title={auto?"Pause presentation":"Play presentation"}>{auto?<Pause size={18}/>:<Play size={18}/>}</button>
   <button className="deck-next" onClick={()=>advance(1)}><span>{index===screens.length-1?"Restart":"Next"}</span><ChevronRight size={18}/></button>
  </footer>
  {asset&&<AssetModal asset={asset} close={()=>setAsset(null)}/>}
 </main>;
}
