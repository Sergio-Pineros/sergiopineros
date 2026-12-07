"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LampDesk, ScanEye, Shirt, Pizza, Volume2, VolumeX } from "lucide-react";
import ScreenLoader from "@/components/ScreenLoader";
import { FrostedFolderLookbook, type FolderSheet } from "@/components/ui/frosted-folder-lookbook";
import dynamic from "next/dynamic";
import Expressions, { RobotFace } from "./Expressions";
import Voice from "./Voice";
import "./nori.css";

const Dinner = dynamic(() => import("./Dinner"), { ssr: false });

type Phase = "ready" | "listen" | "choose" | "work" | "done";
type Basket = "Lavender" | "Sage";
const scenes = {
  dinner: { phrase: "Termina de cocinar la cena", icon: Pizza, moving: "Dinner is on its way…", done: "Pizza’s ready." },
  towel: { phrase: "Put the towel away", icon: Shirt, moving: "Putting the towel away…", done: "All tucked away." },
  lamp: { phrase: "Turn on the lamp", icon: LampDesk, moving: "Switching on the lamp…", done: "The light is on." },
  look: { phrase: "Look around", icon: ScanEye, moving: "Taking a look around…", done: "Back to you." },
} as const;
type Scene = keyof typeof scenes;
const application = "/nori/application";
const resume = application + "/Sergio_Pineros_Nori_Resume.pdf";
const letter = application + "/Sergio_Pineros_Nori_Cover_Letter.pdf";
const folderSheets: FolderSheet[] = [
  { title: "Cover letter", image: application + "/letter.webp", alt: "Cover letter for Nori Robotics", href: letter, fit: "contain" },
  { title: "Early electronics", image: "/subimage/application/electronics.webp", alt: "A small wheeled robot on a workbench", href: "/subimage/application/electronics.webp" },
  { title: "Résumé", image: application + "/resume.webp", alt: "Sergio Piñeros’s Design Engineer résumé", href: resume, fit: "contain" },
];
const status = { ready: "Ready", listen: "Your turn", choose: "Waiting for you", work: "Moving", done: "Complete" };

export default function Nori({deepgram}: {deepgram:boolean}) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [scene,setScene] = useState<Scene>("towel");
  const [basket, setBasket] = useState<Basket>("Lavender");
  const [sound, setSound] = useState(false);
  const [dinnerRun,setDinnerRun] = useState(0);
  const finishDinner = useCallback(() => setPhase("done"), []);
  const folder = useRef<HTMLElement>(null);
  const arrival = useRef<IntersectionObserver | null>(null);
  useEffect(() => () => arrival.current?.disconnect(), []);
  function openOnArrival() {
    arrival.current?.disconnect();
    if (!folder.current) return;
    arrival.current = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .5) return;
      arrival.current?.disconnect();
      folder.current?.querySelector<HTMLButtonElement>('.ffl-hint[aria-expanded="false"]')?.click();
    }, { threshold: .5 });
    arrival.current.observe(folder.current);
  }
  const voiceMuted = useRef(false);
  const audio = useRef<AudioContext | null>(null);
  const art = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const look = (x: number, y = 0) => {
    art.current?.style.setProperty("--look", x + "px");
    art.current?.style.setProperty("--lift", y + "px");
  };
  useEffect(() => {
    if (phase !== "work" || scene === "dinner") return;
    const timer = window.setTimeout(() => setPhase("done"), 2800);
    return () => clearTimeout(timer);
  }, [phase,scene]);
  useEffect(() => {
    if (phase !== "ready" && (document.activeElement === document.body || controls.current?.contains(document.activeElement))) {
      controls.current?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
    }
  }, [phase]);
  useEffect(() => () => { void audio.current?.close(); window.speechSynthesis?.cancel(); }, []);
  function chime(on = sound, pitch = 440) {
    if (!on || !window.AudioContext) return;
    const ctx = audio.current ??= new AudioContext();
    void ctx.resume().then(() => {
      [pitch, pitch * 1.5].forEach((hz, index) => {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        const t = ctx.currentTime + index * .09;
        osc.frequency.value = hz;
        gain.gain.setValueAtTime(.0001, t);
        gain.gain.exponentialRampToValueAtTime(.038, t + .015);
        gain.gain.exponentialRampToValueAtTime(.0001, t + .28);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t); osc.stop(t + .3);
      });
    }).catch(() => {});
  }
  function advance(next: Phase) { look(0); chime(); setPhase(next); }
  function play(action:Scene, destination?:Basket) {
    setScene(action);
    if(action === "dinner") setDinnerRun(n=>n+1);
    if (action === "towel" && !destination) { advance("choose"); return; }
    if (destination) setBasket(destination);
    advance("work");
    if(destination) look(destination === "Sage" ? 10 : -10,4);
  }
  const line = { ready: "What should Nori do?", listen: "What can I help with?", choose: "Which basket?", work: scenes[scene].moving, done: scenes[scene].done }[phase];
  function spoken(input:string) {
    const words=input.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    let response="";
    const towel=/\b(towels?|toallas?)\b/.test(words);
    const lavender=/\b(lavender|lavanda|purple|morad[ao]|lila|left|izquierda)\b/.test(words);
    const sage=/\b(sage|green|verde|salvia|right|derecha)\b/.test(words);
    const spanishDinner = /\b(?:la|mi) cena\b/.test(words) || (/\b(cocina(?:r)?|termina|prepara)\b/.test(words) && /\b(cena|pizza)\b/.test(words));
    const englishDinner = /\b(finish(?:ed)?|cook(?:ing|ed)?|make|bring)\b/.test(words) && /\b(dinner|pizza)\b/.test(words);
    if (spanishDinner || englishDinner) {
      play("dinner"); response="Dinner is on its way.";
    } else if (/\b(lamp|light|lampara|luz)\b/.test(words) && /\b(on|light up|enciende|enciendas|prende|prendas|encender)\b/.test(words)) {
      play("lamp"); response="Turning on the lamp.";
    } else if (/\b(look around|scan the room|mira alrededor|mira a tu alrededor|busca alrededor)\b/.test(words)) {
      play("look"); response="Taking a look around.";
    } else if (phase === "choose" || (towel && lavender !== sage)) {
      if (lavender === sage) return false;
      play("towel",lavender ? "Lavender" : "Sage");
      response=lavender ? "Lavender basket. On it." : "Sage basket. On it.";
    } else if (towel) { play("towel"); response="Which basket? Lavender or sage?"; }
    else if ((phase==="ready" || phase==="done") && /\b(hey|hi|hello|hola|nori)\b/.test(words)) { advance("listen"); response="What can I help with?"; }
    else return false;
    if ("speechSynthesis" in window && !voiceMuted.current) { const reply=new SpeechSynthesisUtterance(response); reply.lang="en-US"; window.speechSynthesis.speak(reply); setSound(true); }
    return true;
  }
  return <main className="nori-page" data-phase={phase} data-scene={scene} data-basket={basket}>
    <ScreenLoader wordmarkSrc="/nori/mark.svg" />
    <header className="nori-mast"><span className="nori-sign"><img src="/nori/mark.svg" width="32" height="35" alt="" /><b>nori</b></span><a href="#nori-folder" onClick={openOnArrival}>About me</a></header>
    <section className="nori-stage" aria-label="Nori expression simulator" onPointerMove={e => {
      if (e.pointerType === "touch" || phase !== "ready") return;
      const r = e.currentTarget.getBoundingClientRect();
      look(((e.clientX-r.left)/r.width-.5)*16, ((e.clientY-r.top)/r.height-.5)*8);
    }} onPointerLeave={() => { if (phase === "ready") look(0); }}>
      <h1>Hey, Nori<span>.</span></h1>
      <div className="nori-orbit" aria-hidden="true"/>
      <RobotFace artRef={art}/>
      {scene==="dinner" && (phase==="work" || phase==="done") && <Dinner key={dinnerRun} onComplete={finishDinner}/>}
      {(phase==="choose" || phase==="work" || phase==="done") && <div className="nori-props" aria-hidden="true">
        {scene==="towel" && <><i className="nori-cloth"/><i className="nori-bin lavender"/><i className="nori-bin sage"/></>}
        {scene==="lamp" && <div className="nori-lamp"><i className="nori-glow"/><i className="nori-stem"/><i className="nori-shade"/></div>}
      </div>}
    </section>
    <section className="nori-console" aria-label="Conversation controls">
      <div className="nori-status"><span><i/>{status[phase]}</span><button aria-label={sound ? "Mute sound" : "Enable sound"} aria-pressed={sound} onClick={() => { voiceMuted.current=sound; if(sound) window.speechSynthesis?.cancel(); chime(!sound, 560); setSound(!sound); }}>{sound ? <Volume2/> : <VolumeX/>}</button></div>
      <div aria-live="polite" aria-atomic="true"><h2>{line}</h2>{phase === "done" && scene==="towel" && <p>One towel in the {basket.toLowerCase()} basket.</p>}</div>
      {phase !== "work" && <Voice key={phase+scene} deepgram={deepgram} onText={spoken} hint={phase==="choose" ? "Say lavender or sage." : "Try “Put the towel away.”"}/>}
      <div className="nori-actions" ref={controls}>
        {(phase==="ready" || phase==="listen" || phase==="done") && (Object.keys(scenes) as Scene[]).map(id=>{
          const {icon:Icon,phrase}=scenes[id];
          return <button className="nori-example" key={id} onClick={()=>play(id)}><Icon/>{phrase}</button>;
        })}
        {phase === "choose" && (["Lavender","Sage"] as const).map((b,i) => <button className="nori-choice" key={b} onFocus={() => look(i ? 10 : -10)} onPointerEnter={() => look(i ? 10 : -10)} onClick={() => { play("towel",b); }}><i data-color={b}/>{b}</button>)}
        {phase === "work" && <div className="nori-progress" aria-hidden="true"><i/></div>}

      </div>
    </section>
    <Expressions/>
    <footer ref={folder} id="nori-folder" className="nori-folder">
      <FrostedFolderLookbook title="Sergio Piñeros" subtitle="Design & electronics" line="San Francisco" sheets={folderSheets} tint="#96bd3c" background="#172014" paper="#f3f4e9" height="clamp(420px,68svh,700px)" openLabel="Open my folder" closeLabel="Close folder" />
      <nav aria-label="More about Sergio"><a href={resume} target="_blank" rel="noopener noreferrer">Résumé</a><a href={letter} target="_blank" rel="noopener noreferrer">Cover letter</a><a href="https://sergioatelier.co/sergio">Portfolio</a><a href="https://www.linkedin.com/in/sergio-pineros-c/">LinkedIn</a></nav>
    </footer>
  </main>;
}
