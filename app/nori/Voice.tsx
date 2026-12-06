"use client";
import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";

interface Recognition {
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: { results: { transcript: string }[][] }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}
type Browser = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };

function wav(samples: Float32Array) {
  const size = samples.length * 2;
  const view = new DataView(new ArrayBuffer(44 + size));
  function tag(offset: number, s: string) { for (let i=0;i<s.length;i++) view.setUint8(offset+i,s.charCodeAt(i)); }
  tag(0,"RIFF"); view.setUint32(4,36+size,true); tag(8,"WAVE"); tag(12,"fmt ");
  view.setUint32(16,16,true); view.setUint16(20,1,true); view.setUint16(22,1,true);
  view.setUint32(24,16000,true); view.setUint32(28,32000,true); view.setUint16(32,2,true);
  view.setUint16(34,16,true); tag(36,"data"); view.setUint32(40,size,true);
  samples.forEach((v,i) => view.setInt16(44+i*2, Math.max(-1,Math.min(1,v))*32767,true));
  return new Blob([view.buffer],{type:"audio/wav"});
}

export default function Voice({ deepgram, hint, onText }: { deepgram:boolean; hint:string; onText:(text:string)=>boolean }) {
  const [state,setState] = useState<"idle"|"opening"|"listening"|"working">("idle");
  const [message,setMessage] = useState("");
  const cancel = useRef<AbortController|null>(null);
  const finish = useRef<()=>void>(()=>{});
  useEffect(()=>()=>cancel.current?.abort(),[]);
  async function record() {
    if (state === "listening") { finish.current(); return; }
    if (cancel.current) return;
    const controller = new AbortController();
    const signal = controller.signal;
    cancel.current = controller;
    setState("opening"); setMessage("");
    window.speechSynthesis?.cancel();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stream:MediaStream | undefined;
    let ctx: AudioContext | undefined;
    let recognition:Recognition | undefined;
    let recorder:MediaRecorder | undefined;
    const release = () => {
      clearTimeout(timer);
      if (recorder?.state === "recording") recorder.stop();
      stream?.getTracks().forEach(t=>t.stop());
      recognition?.abort();
      if (ctx && ctx.state !== "closed") void ctx.close();
    };
    signal.addEventListener("abort",release,{once:true});
    try {
      let text = "";
      if (deepgram) {
        stream = await navigator.mediaDevices.getUserMedia({audio:true});
        if (signal.aborted) return;
        ctx = new AudioContext();
        const rec = recorder = new MediaRecorder(stream);
        const parts:Blob[] = [];
        rec.ondataavailable = e => parts.push(e.data);
        const stopped = new Promise<void>((resolve,reject)=>{rec.onstop=()=>resolve();rec.onerror=()=>reject(new Error());});
        finish.current=()=>{if(rec.state==="recording") rec.stop();};
        rec.start(); setState("listening");
        timer=setTimeout(finish.current,7500);
        await stopped; clearTimeout(timer);
        stream.getTracks().forEach(t=>t.stop());
        if(signal.aborted) return;
        setState("working");
        const decoded=await ctx.decodeAudioData(await new Blob(parts).arrayBuffer());
        const offline=new OfflineAudioContext(1,Math.min(128000,Math.ceil(decoded.duration*16000)),16000);
        const source=offline.createBufferSource();source.buffer=decoded;source.connect(offline.destination);source.start();
        const samples=(await offline.startRendering()).getChannelData(0);
        const result=await fetch("/api/nori/voice",{method:"POST",body:wav(samples),signal});
        if(!result.ok) throw new Error();
        text=(await result.json()).text;
      } else {
        const win=window as Browser;
        const Speech=win.SpeechRecognition || win.webkitSpeechRecognition;
        if (!Speech) { setMessage("Voice is unavailable in this browser. Use the buttons below."); return; }
        const rec=recognition=new Speech();
        rec.lang=navigator.language || "en-US";
        text=await new Promise<string>((resolve,reject)=>{
          let heard="";
          rec.onresult=e=>{heard=e.results[0]?.[0]?.transcript || "";};
          rec.onerror=()=>reject(new Error());
          rec.onend=()=>resolve(heard);
          finish.current=()=>rec.stop(); rec.start(); setState("listening");
          timer=setTimeout(finish.current,7500);
        });
      }
      if(!signal.aborted && (!text || !onText(text))) setMessage(text ? 'Heard “'+text+'”. '+hint : "I didn’t catch that. "+hint);
    } catch { if(!signal.aborted) setMessage("Couldn’t hear you. Check microphone access or use the buttons below."); }
    finally {
      signal.removeEventListener("abort",release);
      if(recognition) { recognition.onend=null; recognition.onerror=null; }
      release(); cancel.current=null;
      if(!signal.aborted) setState("idle");
    }
  }
  return <div className="nori-voice"><button type="button" onClick={record} disabled={state==="opening" || state==="working"} aria-pressed={state==="listening"}>{state==="listening"?<Square size={18}/>:<Mic size={18}/>}{{idle:"Talk to Nori",opening:"Opening mic…",listening:"Finish recording",working:"Transcribing…"}[state]}</button>
    <p role="status">{message || (state==="listening" ? hint : deepgram && state==="idle" ? "Deepgram transcribes each mic turn." : "")}</p></div>;
}
