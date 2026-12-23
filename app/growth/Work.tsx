"use client";

import Image from "next/image";
import { ArrowUpRight, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { projects } from "./projects";
import styles from "./growth.module.css";

const assistant = {
  id: "nxtseat", name: "NxtSeat", url: "", alt: "",
  situation: "A barber can’t always pick up the phone mid-cut. I wanted callers to be able to find a time in English or Spanish while the barber kept working.",
  hypothesis: "Could a caller book in their own language without having to learn the shop’s booking software?",
  work: "I co-founded NxtSeat and built the scheduling flow with Next.js, TypeScript and Supabase. I integrated Stripe Connect for shop onboarding and payments.",
  outcome: "We piloted a bilingual voice assistant at SAVRON in Minneapolis. The conversation here is an illustrative example of the booking flow.",
};

const captions: Record<string, string> = {
  taste: "904 organic signups. 50 copies sold by email in 36 hours.",
  nxtseat: "A bilingual voice assistant for barbershops. Piloted at SAVRON.",
  estancia: "$32K in additional revenue reported over six weeks.",
  chaga: "Online sales doubled in two months.",
  onyx: "Five annual memberships sold at one rally.",
  ecuabet: "215K Instagram followers in four months.",
};

type Study = typeof assistant;
const ordered = ["taste", "nxtseat", "estancia", "onyx", "chaga", "ecuabet"];
const studies: Study[] = [...projects, assistant].sort((a,b) => ordered.indexOf(a.id) - ordered.indexOf(b.id));

const conversation = {
  EN: ["Any openings after work?", "I have 5:30 or 6:15 today.", "6:15 works for me.", "Haircut booked for 6:15 PM"],
  ES: ["¿Hay citas después del trabajo?", "Tengo a las 5:30 o a las 6:15.", "A las 6:15 está bien.", "Corte reservado para las 6:15 p. m."],
};

function BookingDemo() {
  const [language, change] = useState<keyof typeof conversation>("EN");
  return (
    <div className={styles.demo} role="group" aria-label="NxtSeat sample booking conversation">
      <div className={styles.switcher} role="group" aria-label="Demo language">
        {(["EN", "ES"] as const).map(lang => (
          <button key={lang} type="button" aria-label={lang === "EN" ? "English" : "Español"}
            aria-pressed={language === lang} onClick={() => change(lang)}>
            {language === lang && <motion.span layoutId="booking-language" transition={{ type: "spring", stiffness: 440, damping: 35 }} />}
            <b>{lang}</b>
          </button>
        ))}
      </div>
      <div className={styles.dialogue} key={language} lang={language.toLowerCase()} aria-live="polite">
        <div className={styles.wave} aria-hidden="true">
          {Array.from({ length: 39 }, (_, index) => (
            <i key={index} style={{
              height: (10 + 88 * Math.sin(index * Math.PI / 38) ** 2 * (.24 + .76 * Math.cos(index * .58) ** 2)) + "%",
              animationDelay: index * 25 + "ms",
            }} />
          ))}
        </div>
        {conversation[language].map((line, index) => (
          <motion.p key={line} initial={{ y: 7, opacity: .65 }} whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }} transition={{ duration: .38, delay: .12 * index }}>
            {index === 3 && <span aria-hidden="true">✓ </span>}{line}
          </motion.p>
        ))}
      </div>
    </div>
  );
}

function CaseStudy({ study, first }: { study: Study; first: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setOpen] = useState(false);
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [isOpen]);
  const open = () => { dialog.current?.showModal(); setOpen(true); };
  return (
    <article className={styles.study} id={study.id}>
      {study.id === "nxtseat" ? <BookingDemo /> : (
        <button type="button" className={styles.cover} data-id={study.id} onClick={open}
          aria-label={"View " + study.name + " case study"} aria-haspopup="dialog">
          <Image src={"/growth/" + study.id + ".webp"} alt={study.alt} fill priority={first}
            sizes="(max-width: 760px) 92vw, (max-width: 1440px) 45vw, 625px" />
        </button>
      )}
      <h2>
        <button type="button" aria-haspopup="dialog" onClick={open}>
          {study.name} <Plus size={21} aria-hidden strokeWidth={1.6} />
        </button>
      </h2>
      <p>{captions[study.id]}</p>
      <dialog ref={dialog} onClose={() => setOpen(false)} className={styles.details} aria-labelledby={study.id + "-title"}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div>
          <button className={styles.close} type="button" aria-label="Close case study" onClick={() => dialog.current?.close()}><X size={21} /></button>
          <h3 id={study.id + "-title"}>{study.name}</h3>
          <p>{study.situation}</p>
          <p>{study.hypothesis}</p>
          <p>{study.work}</p>
          <p>{study.outcome}</p>
          {study.url ? <a href={study.url} target="_blank" rel="noopener noreferrer">Visit {study.name} <ArrowUpRight size={19} aria-hidden /></a>
            : <a href="#savron" onClick={() => dialog.current?.close()}>See the SAVRON dashboard <ArrowUpRight size={19} aria-hidden /></a>}
        </div>
      </dialog>
    </article>
  );
}

export default function Work() {
  return (
    <MotionConfig reducedMotion="user">
      <section className={styles.gallery} aria-label="Selected growth and product work">
        {studies.map((study, index) => <CaseStudy key={study.id} study={study} first={index === 0} />)}
      </section>
    </MotionConfig>
  );
}
