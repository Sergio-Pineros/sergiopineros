"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, RotateCcw, AudioLines, Volume2, VolumeX } from "lucide-react";
import Voice from "./Voice";
import "./nori.css";

type Phase = "ready" | "listen" | "choose" | "work" | "done";
type Basket = "Lavender" | "Sage";
const status = { ready: "Ready", listen: "Your turn", choose: "Waiting for you", work: "Moving", done: "Complete" };

export default function Nori({deepgram}: {deepgram:boolean}) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [basket, setBasket] = useState<Basket>("Lavender");
  const [sound, setSound] = useState(false);
  const voiceMuted = useRef(false);
  const audio = useRef<AudioContext | null>(null);
  const art = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const look = (x: number, y = 0) => {
    art.current?.style.setProperty("--look", x + "px");
    art.current?.style.setProperty("--lift", y + "px");
  };
  useEffect(() => {
    if (phase !== "work") return;
    const timer = window.setTimeout(() => setPhase("done"), 1900);
    return () => clearTimeout(timer);
  }, [phase]);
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
  const line = { ready: "Say hello to Nori.", listen: "What can I help with?", choose: "Which basket?", work: "Putting the towel away…", done: "All tucked away." }[phase];
  function spoken(input:string) {
    const words=input.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    let response="";
    const towel=/\b(towels?|toallas?)\b/.test(words);
    const lavender=/\b(lavender|lavanda|purple|morad[ao]|lila|left|izquierda)\b/.test(words);
    const sage=/\b(sage|green|verde|salvia|right|derecha)\b/.test(words);
    if (phase === "choose" || (towel && lavender !== sage)) {
      if (lavender === sage) return false;
      setBasket(lavender ? "Lavender" : "Sage"); advance("work"); look(lavender ? -10 : 10,4);
      response=lavender ? "Lavender basket. On it." : "Sage basket. On it.";
    } else if (towel) { advance("choose"); response="Which basket? Lavender or sage?"; }
    else if (phase==="ready" && /\b(hey|hi|hello|hola|nori)\b/.test(words)) { advance("listen"); response="What can I help with?"; }
    else return false;
    if ("speechSynthesis" in window && !voiceMuted.current) { const reply=new SpeechSynthesisUtterance(response); reply.lang="en-US"; window.speechSynthesis.speak(reply); setSound(true); }
    return true;
  }
  return <main className="nori-page" data-phase={phase}>
    <header className="nori-mast"><span className="nori-sign"><i aria-hidden="true"/><b>nori</b></span><span>Expression study <b>/</b> A3</span></header>
    <section className="nori-stage" aria-label="Nori expression simulator" onPointerMove={e => {
      if (e.pointerType === "touch" || phase !== "ready") return;
      const r = e.currentTarget.getBoundingClientRect();
      look(((e.clientX-r.left)/r.width-.5)*16, ((e.clientY-r.top)/r.height-.5)*8);
    }} onPointerLeave={() => { if (phase === "ready") look(0); }}>
      <h1>Hey, Nori<span>.</span></h1>
      <div className="nori-orbit" aria-hidden="true"/>
      <div className="nori-art" ref={art} aria-hidden="true">
        <div className="nori-foot"/><div className="nori-post"/>
        <div className="nori-head"><i className="nori-ear le"/><i className="nori-ear ri"/>
          <div className="nori-shell"><div className="nori-camera"/><div className="nori-glass">
            <div className="nori-eyes"><i/><i/></div><div className="nori-pixels"/></div>
            <div className="nori-grille"/><i className="nori-screw le"/><i className="nori-screw ri"/>
          </div></div>
      </div>
    </section>
    <section className="nori-console" aria-label="Conversation controls">
      <div className="nori-status"><span><i/>{status[phase]}</span><button aria-label={sound ? "Mute sound" : "Enable sound"} aria-pressed={sound} onClick={() => { voiceMuted.current=sound; if(sound) window.speechSynthesis?.cancel(); chime(!sound, 560); setSound(!sound); }}>{sound ? <Volume2/> : <VolumeX/>}</button></div>
      <div aria-live="polite" aria-atomic="true"><h2>{line}</h2>{phase === "done" && <p>One towel in the {basket.toLowerCase()} basket.</p>}</div>
      {phase !== "work" && phase !== "done" && <Voice key={phase} deepgram={deepgram} onText={spoken} hint={phase==="choose" ? "Say lavender or sage." : "Try “Put the towel away.”"}/>}
      <div className="nori-actions" ref={controls}>
        {phase === "ready" && <button onClick={() => advance("listen")}><AudioLines/> Hey Nori <ArrowRight/></button>}
        {phase === "listen" && <button onClick={() => advance("choose")}>Put the towel away <ArrowRight/></button>}
        {phase === "choose" && (["Lavender","Sage"] as const).map((b,i) => <button className="nori-choice" key={b} onFocus={() => look(i ? 10 : -10)} onPointerEnter={() => look(i ? 10 : -10)} onClick={() => { setBasket(b); advance("work"); look(i ? 10 : -10, 4); }}><i data-color={b}/>{b}</button>)}
        {phase === "work" && <div className="nori-progress" aria-hidden="true"><i/></div>}
        {phase === "done" && <button onClick={() => advance("ready")}><RotateCcw/> Try again</button>}
      </div>
    </section>
  </main>;
}
