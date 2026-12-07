"use client";
import { useEffect, useState, type Ref } from "react";
import { Play, Pause } from "lucide-react";
const expressions = ["Thinking","Surprised","Curious","Sleepy","Delighted","Focused"] as const;
export function RobotFace({artRef}:{artRef?:Ref<HTMLDivElement>}) {
  return <div className="nori-art" ref={artRef} aria-hidden="true">
    <div className="nori-foot"/><div className="nori-post"/>
    <div className="nori-head"><i className="nori-ear le"/><i className="nori-ear ri"/>
      <div className="nori-shell"><div className="nori-camera"/><div className="nori-glass">
        <div className="nori-eyes"><i/><i/></div><div className="nori-pixels"/></div>
        <div className="nori-grille"/><i className="nori-screw le"/><i className="nori-screw ri"/>
      </div></div>
  </div>;
}
export default function Expressions() {
  const [index,setIndex]=useState(0);
  const [playing,setPlaying]=useState(false);
  const [take,setTake]=useState(0);
  useEffect(()=>{
    if(!playing)return;
    const timer=setTimeout(()=>{
      if(index===expressions.length-1)setPlaying(false);else setIndex(index+1);
    },2300);
    return ()=>clearTimeout(timer);
  },[index,playing,take]);
  return <section className="nori-expressions" aria-label="Robot expressions">
    <div className="nori-portrait" key={index+"-"+take} data-emotion={expressions[index]}><RobotFace/></div>
    <div className="nori-emotions"><h2>Expressions</h2>
      <div className="nori-choices">{expressions.map((name,i)=><button key={name} aria-pressed={i===index} onClick={()=>{setPlaying(false);setIndex(i);setTake(t=>t+1);}}>{name}</button>)}</div>
      <button className="nori-play-emotions" onClick={()=>{if(!playing){setIndex(0);setTake(t=>t+1);}setPlaying(!playing);}}>
        {playing?<Pause size={16}/>:<Play size={16}/>} {playing?"Stop sequence":"Play all"}
      </button><span className="nori-sr" role="status">{expressions[index]}</span>
    </div>
  </section>;
}
