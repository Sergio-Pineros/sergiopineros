"use client";

import { useRef, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { ThemeProvider } from "next-themes";
import dynamic from "next/dynamic";
import { CREATIVE_LINKS } from "@/lib/projects";
import { PowerKey } from "@/components/ui/power-key";
import s from "./Portfolio.module.css";

const StudioDesktop = dynamic(() => import("@/components/StudioDesktop"), { ssr: false });
const studio = "https://sergioatelier.co";
const product = studio + "/sergio";
const cases = [
  {
    name: "SAVRON", field: "Product design", href: product + "#savron",
    image: "/growth/savron.webp", alt: "SAVRON identity over the barbershop interior",
    copy: "I designed a calendar for the front desk. Staff can add a walk-in alongside online bookings and see which barber has an opening.",
    action: "Explore the booking system",
  },
  {
    name: "Taste Magazine", field: "Creative direction", href: "/growth#taste",
    image: "/growth/taste.webp", alt: "The red cover of Taste Magazine’s second issue on a laptop",
    copy: "I introduced the cover and contributors in a preorder email. Readers bought 50 copies through the newsletter in the first 36 hours.",
    action: "See the campaign results",
  },
];

export default function Portfolio() {
  const desktopEntry = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState<DOMRect | null>(null);
  const closeDesktop = useCallback(() => setOpen(false), []);

  return (
    <>
      <div id="top" className={s.page} inert={open}>
        <a href="#work" className="skip-link">Skip to selected work</a>
        <header className={s.bar}>
          <Image src="/icon.svg" alt="" width={45} height={45} priority />
          <nav aria-label="Portfolio">
            <a href="#work">Work</a>
            <a href="#about">About</a>
            <a href={studio} className={s.studio}>
              <Image src="/linq/sergio-co.svg" alt="Sergio & Co." width={118} height={26} />
              <span aria-hidden="true">↗</span>
            </a>
          </nav>
        </header>
        <main>
          <h1 className={s.name}>Sergio <em>Piñeros</em></h1>
          <div className={s.intro}>
            <figure className={s.portrait}>
              <Image src="/story-photos/2026.jpeg" alt="Sergio at his desk with a microphone and camera monitor" width={2048} height={1152} priority sizes="(max-width: 720px) 92vw, 52vw" />
            </figure>
            <div className={s.bio}>
              <p>I’m a Colombian designer based in San Francisco. I design booking software for barbershops and direct campaigns for restaurants and magazines.</p>
              <div className={s.links}>
                <a className={s.line} href={product}>Product design ↗</a>
                <Link className={s.line} href="/growth">Marketing &amp; growth →</Link>
              </div>
            </div>
          </div>
          <section id="work" className={s.work}>
            <h2>Selected <em>work</em></h2>
            <div className={s.pair}>
              {cases.map(c => (
                <article key={c.name}>
                  <a className={s.project} href={c.href}>
                    <div><Image src={c.image} alt={c.alt} width={1080} height={720} sizes="(max-width:720px) 92vw, 46vw" /></div>
                    <h3>{c.name}</h3>
                    <span>{c.field}</span>
                  </a>
                  <p>{c.copy}</p>
                  <a className={s.line} href={c.href}>{c.action} ↗</a>
                </article>
              ))}
            </div>
          </section>
          <section id="about" className={s.about}>
            <h2>About <em>me</em></h2>
            <div>
              <p>I grew up in Colombia taking computers apart. I’ve worked behind a camera, helped start a record label and built a design studio in Minneapolis. I still make things to understand the world and myself.</p>
              <p>I write about technology, attention and what we choose to treat as sacred.</p>
              <div className={s.links}>
                <a className={s.line} href={CREATIVE_LINKS[0].href}>Read my essays ↗</a>
                <a className={s.line} href={CREATIVE_LINKS[1].href}>Instagram ↗</a>
              </div>
              <div className={s.archive}>
                <span ref={desktopEntry}>
                  <PowerKey onPowerStart={() => { void import("@/components/StudioDesktop"); }} onPowerOn={() => {
                    setOrigin(desktopEntry.current?.getBoundingClientRect() ?? null);
                    setOpen(true);
                  }} />
                </span>
                <span>Open my desktop<br /><small>Photos, artwork and experiments</small></span>
              </div>
            </div>
          </section>
        </main>
        <footer id="contact">
          <div className={s.links}>
            <a className={s.line} href="https://www.linkedin.com/in/sergio-pineros-c/">Connect on LinkedIn ↗</a>
            <a className={s.line} href="#top">Back to top ↑</a>
          </div>
          <div className="footer__logotype" role="img" aria-label="Sergio Piñeros" />
        </footer>
      </div>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
        {open && <StudioDesktop open={open} onClose={closeDesktop} origin={origin} />}
      </ThemeProvider>
    </>
  );
}
