"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion, MotionConfig } from "motion/react";
import { studies } from "./projects";
import s from "./growth.module.css";

const ease = [.16, 1, .3, 1] as const;
const receipt = [
  ["TikTok views", "≈540,000"], ["New followers", "1,200+"],
];

function Illustration({ id }: { id: string }) {
  switch (id) {
    case "estancia":
      return <div className={s.receipt}>
        <strong>La Estancia</strong><span>Minneapolis, MN</span>
        <div>First month on TikTok</div>
        {receipt.map(([key,value]) => <p key={key}>{key}<b>{value}</b></p>)}
        <div>First six weeks</div>
        <p>New revenue<b>$32,000</b></p>
        <i aria-hidden="true" />
      </div>;
    case "taste":
      return <>
        <Image src="/growth/taste.webp" alt="Taste Magazine, Issue 02" fill sizes="(max-width:760px) 95vw, 46vw" />
        <div className={s.copies} aria-label="50 copies sold">
          {Array.from({length:50},(_,i)=><i key={i} style={{animationDelay: i*19+"ms"}} />)}
        </div>
      </>;
    case "chaga":
      return <div className={s.chart} aria-label="Relative sales baseline">
        {["Before", "After two months"].map((label,i)=><div key={label}>
          <b>{i+1}×</b>
          <i style={{height:i===0?"30%":"60%",animationDelay:i*.14+"s"}} />
          <span>{label}</span>
        </div>)}
      </div>;
    case "savron":
      return <div className={s.screen}>
        <Image src="/growth/savron-partnerships.webp" alt="SAVRON dashboard tracking bookings and partner balances" width={1320} height={790} sizes="(max-width:760px) 90vw, 44vw" />
        <span>Partner dashboard with sample data</span>
      </div>;
    case "nxtseat":
      return <div className={s.call}>
        <div aria-hidden="true">{Array.from({length:39},(_,i)=>
          <i key={i} style={{height: (12+88*Math.sin(i*Math.PI/38)**2*(.35+.65*Math.cos(i*.58)**2))+"%",animationDelay:i*26+"ms"}} />)}</div>
        <p>“Can I get a haircut after work?”</p>
        <p lang="es">“¿Hay citas después del trabajo?”</p>
        <span>Sample booking requests</span>
      </div>;
    case "onyx":
      return <>
        <Image src="/growth/onyx.webp" alt="Onyx car rally campaign" fill sizes="(max-width:760px) 95vw, 46vw" />
        <div className={s.passes} aria-label="Five annual memberships">
          {Array.from({length:5},(_,i)=><i key={i} style={{rotate:(i-2)*9+"deg",animationDelay:i*90+"ms"}}>ONYX<span>Annual member</span></i>)}
        </div>
      </>;
    case "ecuabet":
      return <div className={s.audience}>
        <div aria-hidden="true">{Array.from({length:215},(_,i)=><i key={i} style={{animationDelay: i*5+"ms"}} />)}</div>
        <span>Each dot represents 1,000 followers</span>
      </div>;
  }
}

function Story({study}: {study: typeof studies[number]}) {
  const reduce = useReducedMotion();
  return (
    <motion.article id={study.id} className={s.story}
      initial="rest" whileInView="active" viewport={{once:true, amount:.12}}
      onViewportEnter={event=>{event.target.setAttribute("data-visible","true");}}>
      <div className={s.copy}>
        <h2>{study.url ? <a href={study.url} target="_blank" rel="noopener noreferrer">{study.name}<ArrowUpRight size={20} aria-hidden /></a> : study.name}</h2>
        <p className={s.result}>
          <motion.strong variants={{rest:{y:reduce?0:10}, active:{y:0,transition:{duration:.7,ease}}}}>{study.metric}</motion.strong>
          <span>{study.result}</span>
        </p>
        <dl>
          <div><dt>Hypothesis</dt><dd>{study.hypothesis}</dd></div>
          <div><dt>My role</dt><dd>{study.work}</dd></div>
        </dl>
      </div>
      <motion.div className={s.visual} data-id={study.id}
        variants={{rest:{scale:reduce?1:.975},active:{scale:1,transition:{duration:.8,ease}}}}>
        <Illustration id={study.id} />
      </motion.div>
    </motion.article>
  );
}

export default function Work() {
  return <MotionConfig reducedMotion="user">
    <section aria-label="Growth results">
      {studies.map(study=><Story key={study.id} study={study} />)}
    </section>
  </MotionConfig>;
}
