"use client";

import { useState } from "react";

type Match = "Strong" | "Good" | "Fair" | "Weak";
type Status = "Saved" | "Applied" | "Interview";
type View = "fit" | "board";

type Role = {
  id: string;
  company: string;
  title: string;
  sample: boolean;
  place: string;
  match: Match;
  fits: string[];
  gaps: string[];
  resume: { id: string; live: string; tailored: string }[];
};

const ROLES: Role[] = [
  {
    id: "careerswift",
    company: "Careerswift",
    title: "Product Designer (UX/UI)",
    sample: false,
    place: "US remote",
    match: "Good",
    fits: ["Shipped SaaS UI", "CRM and memberships", "Builds in code"],
    gaps: ["About 1 year in the craft", "No Careerswift design system yet"],
    resume: [
      {
        id: "savron",
        live: "Designed and built SAVRON, a barbershop web app with CRM and memberships for a client.",
        tailored:
          "Shipped a client SaaS with CRM, memberships, and operator workflows. Designed the interface and built it.",
      },
      {
        id: "nxtseat",
        live: "Building NxtSeat, a booking SaaS for barbers.",
        tailored:
          "Designing booking, membership, and staff flows as a product designer who ships the UI in code.",
      },
    ],
  },
  {
    id: "studio",
    company: "Sample studio",
    title: "Brand designer",
    sample: true,
    place: "Sample role",
    match: "Fair",
    fits: ["Visual systems", "Shipped brand work"],
    gaps: ["This sample is not a product role"],
    resume: [
      {
        id: "savron-brand",
        live: "Identity, signage, and digital passes for SAVRON.",
        tailored: "Brand systems that still have to work inside a live product.",
      },
    ],
  },
  {
    id: "ops",
    company: "Sample market",
    title: "Operations lead",
    sample: true,
    place: "Sample role",
    match: "Weak",
    fits: ["Operator workflows"],
    gaps: ["Not an operations hire"],
    resume: [
      {
        id: "ops",
        live: "Sat with shop owners and designed around how their day actually runs.",
        tailored: "Useful for product work. A weak fit for an operations lead sample.",
      },
    ],
  },
];

const FILL: Record<Match, number> = { Weak: 0.25, Fair: 0.5, Good: 0.75, Strong: 1 };

export default function RoleFit() {
  const [view, setView] = useState<View>("fit");
  const [activeId, setActiveId] = useState(ROLES[0].id);
  const [tailored, setTailored] = useState(false);
  const [status, setStatus] = useState<Record<string, Status>>({
    careerswift: "Saved",
    studio: "Saved",
    ops: "Saved",
  });

  const role = ROLES.find((item) => item.id === activeId) ?? ROLES[0];
  const roleStatus = status[role.id];

  function selectRole(id: string) {
    setActiveId(id);
    setTailored(false);
  }

  function track() {
    setStatus((current) => ({
      ...current,
      [role.id]: current[role.id] === "Saved" ? "Applied" : current[role.id],
    }));
    setView("board");
  }

  return (
    <section className="cs-stage" id="concept" aria-labelledby="cs-app-title">
      <div className="cs-app">
        <div className="cs-chrome" aria-hidden="true">
          <span className="cs-dots"><i /><i /><i /></span>
          <span>Role Fit · concept</span>
        </div>

        <div className="cs-appbar">
          <div className="cs-brand">
            <SwiftMark />
            <div>
              <p id="cs-app-title">Role Fit</p>
              <p>Careerswift workspace concept</p>
            </div>
          </div>
          <div className="cs-tabs" role="tablist" aria-label="Concept views">
            <button type="button" role="tab" aria-selected={view === "fit"} className={view === "fit" ? "is-on" : ""} onClick={() => setView("fit")}>Fit</button>
            <button type="button" role="tab" aria-selected={view === "board"} className={view === "board" ? "is-on" : ""} onClick={() => setView("board")}>Board</button>
          </div>
          <span className="cs-pill">Concept</span>
        </div>

        {view === "fit" ? (
          <div className="cs-fit" role="tabpanel">
            <aside className="cs-roles">
              <p className="cs-label">Saved roles</p>
              <div role="listbox" aria-label="Saved roles" aria-activedescendant={`role-${role.id}`}>
                {ROLES.map((item) => (
                  <button
                    id={`role-${item.id}`}
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={item.id === role.id}
                    className={item.id === role.id ? "is-on" : ""}
                    onClick={() => selectRole(item.id)}
                  >
                    <span className={`cs-dot cs-${item.match.toLowerCase()}`} />
                    <span>
                      <strong>{item.title}</strong>
                      <em>{item.company}{item.sample ? " · Sample" : ""}</em>
                    </span>
                    <b>{status[item.id]}</b>
                  </button>
                ))}
              </div>
            </aside>

            <div className="cs-main">
              <header className="cs-job">
                <p className="cs-label">{role.sample ? "Sample role" : "Live posting"}</p>
                <h2>{role.title}</h2>
                <p>{role.company} · {role.place}</p>
              </header>

              <div className="cs-score" aria-live="polite">
                <div className="cs-ring-wrap">
                  <FitRing level={role.match} />
                  <p className="cs-score-word">{role.match}</p>
                </div>
                <div>
                  <p className="cs-label">Match</p>
                  <p className="cs-note">Concept sample. Not a live Careerswift score.</p>
                </div>
              </div>

              <div className="cs-split">
                <div>
                  <p className="cs-label">Fits</p>
                  <ul>{role.fits.map((item) => <li key={item}>{item}</li>)}</ul>
                </div>
                <div>
                  <p className="cs-label">Gaps</p>
                  <ul className="cs-gaps">{role.gaps.map((item) => <li key={item}>{item}</li>)}</ul>
                </div>
              </div>

              <div className="cs-actions">
                <button type="button" className={tailored ? "cs-btn is-on" : "cs-btn"} aria-pressed={tailored} onClick={() => setTailored((value) => !value)}>
                  {tailored ? "Show live lines" : "Tailor resume"}
                </button>
                <button type="button" className="cs-btn cs-ghost" onClick={track} disabled={roleStatus !== "Saved"}>
                  {roleStatus === "Saved" ? "Save to tracker" : roleStatus}
                </button>
              </div>
            </div>

            <aside className="cs-resume">
              <p className="cs-label">{tailored ? "Concept rewrite" : "Resume"}</p>
              <div className="cs-paper">
                <p>Sergio Piñeros</p>
                <p>Product designer</p>
                <ul>
                  {role.resume.map((line) => (
                    <li key={line.id}>{tailored ? line.tailored : line.live}</li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        ) : (
          <div className="cs-board" role="tabpanel">
            {(["Saved", "Applied", "Interview"] as Status[]).map((column) => {
              const cards = ROLES.filter((item) => status[item.id] === column);
              return (
                <div key={column} className="cs-col">
                  <p className="cs-label">{column}</p>
                  {cards.length === 0 ? <p className="cs-empty">Empty</p> : cards.map((item) => (
                    <button key={item.id} type="button" className="cs-card" onClick={() => { selectRole(item.id); setView("fit"); }}>
                      <strong>{item.title}</strong>
                      <em>{item.company}{item.sample ? " · Sample" : ""}</em>
                      <span className={`cs-chip cs-${item.match.toLowerCase()}`}>{item.match}</span>
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function FitRing({ level }: { level: Match }) {
  const radius = 52;
  const circ = 2 * Math.PI * radius;
  const filled = FILL[level] * circ;
  return (
    <svg className={`cs-ring cs-${level.toLowerCase()}`} viewBox="0 0 140 140" aria-hidden="true">
      <circle cx="70" cy="70" r={radius} className="cs-ring-track" />
      <circle
        cx="70"
        cy="70"
        r={radius}
        className="cs-ring-value"
        strokeDasharray={`${filled} ${circ}`}
        transform="rotate(-90 70 70)"
      />
    </svg>
  );
}

function SwiftMark() {
  return (
    <svg className="cs-mark" viewBox="0 0 32 26" aria-hidden="true">
      <path d="M2 12c8-1 16-2 22-8 2 6-2 12-8 14 6 .4 10 1 14 5-10 1-18-2-22-6 4 0 8-.4 12-2-6 .2-12 0-18-3z" />
    </svg>
  );
}
