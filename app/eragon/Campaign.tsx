"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ArrowUp,
  BookOpen,
  Expand,
  X,
} from "lucide-react";
import campaign from "./campaign.json";
import Studio, { Street } from "./Studio";
const { plates, plan } = campaign;

const book = "/eragon/Before-you-ask.pdf";
const social = "/eragon/Social-copy.pdf";
function Art({ id, priority = false }: { id: number; priority?: boolean }) {
  const p = plates[id];
  return (
    <Image
      unoptimized
      width={1536}
      height={1024}
      className="er-art"
      priority={priority}
      alt={p.alt}
      src={"/eragon/" + p.id + ".webp"}
    />
  );
}
function Arrows({
  index,
  onChange,
}: {
  index: number;
  onChange: (i: number) => void;
}) {
  return (
    <div className="er-arrows">
      <button
        aria-label="Previous illustration"
        onClick={() => onChange((index + 2) % 3)}
      >
        <ArrowLeft strokeWidth={1.35} />
      </button>
      <button
        aria-label="Next illustration"
        onClick={() => onChange((index + 1) % 3)}
      >
        <ArrowRight strokeWidth={1.35} />
      </button>
    </div>
  );
}
function Gallery() {
  const [art, select] = useState(1);
  const modal = useRef<HTMLDialogElement>(null);
  const p = plates[art];
  return (
    <figure className="er-gallery">
      <button
        className="er-zoom"
        aria-label="Enlarge illustration"
        onClick={() => modal.current?.showModal()}
      >
        <span key={art}>
          <Art id={art} priority />
        </span>
        <Expand size={19} strokeWidth={1.5} />
      </button>
      <figcaption className="er-row">
        <span className="er-mono" aria-live="polite">
          Fig. 00{[2, 1, 3][art]} &nbsp; {p.title}
        </span>
        <Arrows index={art} onChange={select} />
      </figcaption>
      <dialog
        ref={modal}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") select((art + 1) % 3);
          if (e.key === "ArrowLeft") select((art + 2) % 3);
        }}
        aria-label="Illustration gallery"
      >
        <div className="er-row">
          <span className="er-mono">{p.title}</span>
          <button
            aria-label="Close illustration"
            onClick={() => modal.current?.close()}
          >
            <X />
          </button>
        </div>
        <Art id={art} />
        <div className="er-row">
          <a download href={"/eragon/" + p.id + ".webp"} className="er-link">
            Save illustration <ArrowDown size={16} />
          </a>
          <Arrows index={art} onChange={select} />
        </div>
      </dialog>
    </figure>
  );
}
function Story() {
  const [index, set] = useState(0);
  const [previous, was] = useState(0);
  const [turning, turn] = useState(false);
  const p = plates[index];
  const finger = useRef<number | null>(null);
  useEffect(() => {
    if (turning) {
      const time = setTimeout(() => turn(false), 620);
      return () => clearTimeout(time);
    }
  }, [turning, index]);
  function change(i: number) {
    if (i === index) return;
    was(index);
    turn(true);
    set(i);
  }
  return (
    <section className="er-section" id="campaign">
      <div className="er-heading">
        <div>
          <span className="er-mono">01 / The campaign</span>
          <h2>
            Half an hour <em>before nine.</em>
          </h2>
        </div>
        <p>
          Eragon’s <a href="https://www.eragon.ai/vision/">Vision</a> opens like
          a book. I wanted the next volume to follow a single promise from one
          customer call to the next.
        </p>
      </div>
      <div
        className="er-spread"
        onTouchStart={(e) => (finger.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (finger.current === null) return;
          const delta = finger.current - e.changedTouches[0].clientX;
          if (Math.abs(delta) > 55) change((index + (delta > 0 ? 1 : 2)) % 3);
          finger.current = null;
        }}
      >
        <div className="er-left">
          <div className="er-row er-mono">
            <span>Eragon / Volume II</span>
            <span>{p.time}</span>
          </div>
          <Art id={index} />
          <div className="er-mono">{p.title}</div>
        </div>
        <div className="er-right" aria-live="polite">
          <div className="er-row er-mono">
            <span>Before you ask</span>
            <span>00{index + 1}</span>
          </div>
          <div key={p.id}>
            <h3>
              {p.line} <br />
              <em>{p.accent}</em>
            </h3>
            <p>{p.body}</p>
          </div>
          <div className="er-note">
            <strong>{p.note}</strong>
            <span>{p.detail}</span>
          </div>
        </div>
        {turning && (
          <div
            key={index}
            className={"er-turn " + (previous > index ? "er-back" : "")}
            aria-hidden="true"
          >
            <Art id={previous} />
          </div>
        )}
      </div>
      <div className="er-row er-times">
        <div className="er-tabs">
          {plates.map((x, i) => (
            <button
              key={i}
              aria-pressed={i === index}
              onClick={() => change(i)}
            >
              {x.time}
            </button>
          ))}
        </div>
        <Arrows index={index} onChange={change} />
      </div>
      <p className="er-context">
        Illustrative account and timeline based on Eragon’s{" "}
        <a href="https://www.eragon.ai/">meeting prep walkthrough</a>.
      </p>
    </section>
  );
}
function Direction() {
  return (
    <section className="er-section" id="direction">
      <div className="er-heading">
        <div>
          <span className="er-mono">02 / Art direction</span>
          <h2>
            Morning <em>editions.</em>
          </h2>
        </div>
        <p>
          On the way to work, you pass a watch, a library and a letter. Each
          poster tells you what your agent has done by the time you reach it.
        </p>
      </div>
      <Street />
      <div className="er-spec">
        <div>
          <div className="er-specimen">
            <Image
              src="/eragon/avatar.jpg"
              width={400}
              height={400}
              alt="Eragon profile mark"
              unoptimized
            />
            <Image
              src="/eragon/wordmark.png"
              width={700}
              height={190}
              alt="Eragon"
              unoptimized
            />
          </div>
          <h3>The signature</h3>
          <p>
            Use the star alone for a profile image. Give the full wordmark a
            quiet corner on every poster.
          </p>
        </div>
        <div>
          <div className="er-specimen">
            Before <em>nine.</em>
          </div>
          <h3>The voice</h3>
          <p>
            Set the time in IBM Plex Mono. Use Instrument Serif for the promise
            and DM Sans for the detail.
          </p>
        </div>
        <div>
          <div className="er-palette">
            {["#F7F6F2", "#18243B", "#244CCB"].map((color) => (
              <span key={color} style={{ background: color }}>
                {color}
              </span>
            ))}
          </div>
          <h3>The ink</h3>
          <p>
            Keep the page warm. Use sapphire for the engraving and the words
            you’d underline by hand.
          </p>
        </div>
      </div>
    </section>
  );
}
export default function Campaign() {
  return (
    <main className="er" id="top">
      <header className="er-row er-nav">
        <a href="#top">
          <Image
            src="/eragon/wordmark.png"
            width={700}
            height={190}
            alt="Eragon"
            priority
            unoptimized
          />
        </a>
        <nav>
          <a href="#campaign">Campaign</a>
          <a href="#direction">Art direction</a>
          <a href="#studio">Social studio</a>
          <a href="#launch">Launch plan</a>
        </nav>
        <a className="er-link" href={book} download>
          Campaign PDF <ArrowDown size={17} />
        </a>
      </header>
      <div className="er-hero">
        <div className="er-intro">
          <span className="er-mono">Eragon / Launch concept</span>
          <h1>
            Before <br />
            <em>you ask.</em>
          </h1>
          <p>
            It’s 8:55. Your Eragon agent has your 9 AM brief ready, including
            the question you promised to answer last Tuesday.
          </p>
          <a className="er-link" href="#campaign">
            <BookOpen size={20} strokeWidth={1.5} />
            Open the campaign
          </a>
        </div>
        <Gallery />
      </div>
      <Story />
      <Direction />
      <Studio />
      <section id="launch" className="er-section">
        <div className="er-heading">
          <div>
            <span className="er-mono">04 / Launch plan</span>
            <h2>
              Launch <em>week.</em>
            </h2>
          </div>
          <p>
            I’d start with account leads who walk into customer calls every
            morning. The goal is to get them to try their own meeting in a demo.
          </p>
        </div>
        {plan.map(([date, title, body, metric]) => (
          <div className="er-step" key={date}>
            <span className="er-mono">{date}</span>
            <h3>{title}</h3>
            <div>
              <p>{body}</p>
              <p>{metric}</p>
            </div>
          </div>
        ))}
      </section>
      <footer>
        <div className="er-row">
          <span className="er-mono">Independent concept / Sergio Piñeros</span>
          <a href="#top" aria-label="Back to top">
            <ArrowUp />
          </a>
        </div>
        <h2>
          For <em>Eragon.</em>
        </h2>
        <div className="er-buttons">
          <a className="er-link" download href={book}>
            Campaign book <ArrowDown size={17} />
          </a>
          <a className="er-link" download href={social}>
            Social copy <ArrowDown size={17} />
          </a>
          <a
            className="er-link"
            href="mailto:s.dpineros@gmail.com?subject=Before%20you%20ask"
          >
            Talk to Sergio <ArrowUpRight size={17} />
          </a>
        </div>
      </footer>
    </main>
  );
}
