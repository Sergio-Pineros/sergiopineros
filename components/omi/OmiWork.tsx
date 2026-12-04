"use client";

import { useState } from "react";
import Image from "next/image";

const views = {
  website: { label: "Website", src: "/projects/savron.webp", alt: "The SAVRON website designed and built by Sergio", width: 1360, height: 907 },
  admin: { label: "Admin", src: "/projects/savron-crm.webp", alt: "SAVRON's live business interface for appointments, memberships, and clients", width: 1562, height: 976 },
};

export default function OmiWork() {
  const [view, setView] = useState<keyof typeof views>("website");
  const active = views[view];
  return (
    <section className="omi-work omi-container" id="work" aria-labelledby="omi-work-title">
      <div className="omi-section-heading">
        <div><p className="omi-eyebrow">A few things I’ve put into the world</p><h2 id="omi-work-title">Designed. Built.<br />Actually used.</h2></div>
        <p>I like being close to the whole thing.<br />The brand, the product, and the people using it.</p>
      </div>
      <div className="omi-work-grid">
        <article className="omi-project omi-project-savron">
          <div className="omi-project-visual">
            <div className="omi-project-toolbar">
              <span>SAVRON</span>
              <div className="omi-work-switch" role="group" aria-label="SAVRON project view">
                {(Object.keys(views) as (keyof typeof views)[]).map((key) => <button key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)}>{views[key].label}</button>)}
              </div>
            </div>
            <div className={`omi-project-screen omi-project-screen-${view}`} aria-live="polite"><Image key={view} src={active.src} alt={active.alt} width={active.width} height={active.height} sizes="(max-width: 760px) 90vw, 55vw" /></div>
          </div>
          <div className="omi-project-caption">
            <div><h3>SAVRON</h3><p>A website and the tools behind the chair.<br />Bookings, memberships, and client care.</p></div>
            <a href="https://savronmn.com" target="_blank" rel="noreferrer">Visit site</a>
          </div>
        </article>
        <article className="omi-project omi-project-studio">
          <a className="omi-studio-visual" href="https://sergioatelier.co/" target="_blank" rel="noreferrer" aria-label="Explore Sergio and Co. design work">
            <div className="omi-studio-wordmark">Sergio <span>&amp;</span> Co.</div>
            <div className="omi-studio-preview"><Image src="/projects/grafti.webp" alt="Grafti brand and website designed by Sergio and Co." width={1500} height={1000} sizes="(max-width: 760px) 80vw, 38vw" /></div>
            <span className="omi-studio-label">An independent design practice</span>
          </a>
          <div className="omi-project-caption">
            <div><h3>Sergio &amp; Co.</h3><p>Brands with a point of view.<br />Websites with a life of their own.</p></div>
            <a href="https://sergioatelier.co/" target="_blank" rel="noreferrer">Explore</a>
          </div>
        </article>
      </div>
    </section>
  );
}
