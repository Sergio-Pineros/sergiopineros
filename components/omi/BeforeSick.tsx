"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { driftCaptions, driftEvents, driftSeries, type DriftMode } from "./data";

const plot = { x0: 72, x1: 760, y0: 28, y1: 292 };

function xOf(year: number) {
  return plot.x0 + (year / 5) * (plot.x1 - plot.x0);
}

function yOf(frac: number) {
  return plot.y0 + frac * (plot.y1 - plot.y0);
}

function smoothPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

const modes: { id: DriftMode; label: string }[] = [
  { id: "without", label: "Without a plan" },
  { id: "with", label: "With an Omi plan" },
];

export default function BeforeSick() {
  const [mode, setMode] = useState<DriftMode>("without");
  const [year, setYear] = useState(0);
  const headingId = useId();
  const baseId = useId();
  const pathRef = useRef<SVGPathElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const seen = useRef(false);
  const [inView, setInView] = useState(false);

  const series = driftSeries[mode];
  const points = series.map((frac, index) => ({ x: xOf(index), y: yOf(frac) }));
  const d = smoothPath(points);
  const dot = points[year];
  const stdTop = yOf(0.16);
  const stdBot = yOf(0.92);
  const prevTop = yOf(0.5);
  const events = driftEvents[mode].filter((event) => year >= event.year);
  const caption = driftCaptions[mode][year];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          if (!el.classList.contains("om-in")) el.classList.add("om-wait");
          return;
        }
        el.classList.remove("om-wait");
        el.classList.add("om-in");
        setInView(true);
        io.disconnect();
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const path = pathRef.current;
    if (!path || !inView) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      path.style.transition = "none";
      path.style.strokeDasharray = "none";
      path.style.strokeDashoffset = "0";
      return;
    }
    const len = path.getTotalLength();
    path.style.transition = "none";
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = seen.current ? "0" : `${len}`;
    if (seen.current) return;
    const frame = requestAnimationFrame(() => {
      path.style.transition = "stroke-dashoffset 700ms cubic-bezier(.4, 0, .2, 1)";
      path.style.strokeDashoffset = "0";
      seen.current = true;
    });
    return () => cancelAnimationFrame(frame);
  }, [inView, mode]);

  function onModeKey(event: KeyboardEvent<HTMLDivElement>) {
    const index = modes.findIndex((item) => item.id === mode);
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % modes.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + modes.length) % modes.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = modes.length - 1;
    else return;
    event.preventDefault();
    const id = modes[next].id;
    setMode(id);
    requestAnimationFrame(() => {
      document.getElementById(`${baseId}-mode-${id}`)?.focus();
    });
  }

  return (
    <section className="om-block" id="site" ref={sectionRef} aria-labelledby={headingId}>
      <div className="om-wrap">
        <p className="om-eyebrow">02 · The website</p>
        <h2 id={headingId}>Show the drift before the symptoms.</h2>
        <p className="om-lead">One slider explains a new kind of care.</p>

        <div className="om-site-card">
          <p className="om-chart-caption">One marker over five years. Illustration with sample data.</p>

          <div
            className="om-seg"
            role="tablist"
            aria-label="Care plan"
            onKeyDown={onModeKey}
          >
            {modes.map((item) => (
              <button
                key={item.id}
                id={`${baseId}-mode-${item.id}`}
                type="button"
                role="tab"
                aria-selected={mode === item.id}
                tabIndex={mode === item.id ? 0 : -1}
                onClick={() => setMode(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <ul className="om-bands">
            <li>
              <i className="om-swatch om-swatch-std" aria-hidden="true" />
              Standard lab range
            </li>
            <li>
              <i className="om-swatch om-swatch-prev" aria-hidden="true" />
              Preventive range
            </li>
          </ul>

          <div className="om-chart-stage">
            <svg viewBox="0 0 800 360" className="om-chart" aria-hidden="true">
              <rect x={plot.x0} y={stdTop} width={plot.x1 - plot.x0} height={stdBot - stdTop} rx="16" fill="#ece7dc" />
              <rect
                x={plot.x0}
                y={prevTop}
                width={plot.x1 - plot.x0}
                height={stdBot - prevTop}
                rx="14"
                fill="rgba(29,146,252,.18)"
              />
              {points.map((point) => (
                <line
                  key={point.x}
                  x1={point.x}
                  x2={point.x}
                  y1={plot.y1}
                  y2={plot.y1 + 8}
                  stroke="#7a6664"
                  strokeWidth="1"
                />
              ))}
              {points.map((point, index) => (
                <text
                  key={`y-${point.x}`}
                  x={point.x}
                  y={plot.y1 + 26}
                  textAnchor="middle"
                  fill="#7a6664"
                  fontSize="13"
                >
                  {index}
                </text>
              ))}
              <path
                ref={pathRef}
                d={d}
                fill="none"
                stroke={mode === "with" ? "#1d92fc" : "#594241"}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx={dot.x} cy={dot.y} r="11" fill="#fffdf6" />
              <circle cx={dot.x} cy={dot.y} r="7" fill={mode === "with" ? "#1d92fc" : "#594241"} />
            </svg>

            <ul className="om-events">
              {events.map((event) => {
                const point = points[event.year];
                return (
                  <li
                    key={event.label}
                    className={`om-event om-event-${event.year}`}
                    style={{
                      left: `${(point.x / 800) * 100}%`,
                      top: `${(point.y / 360) * 100}%`,
                    }}
                  >
                    {event.label}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="om-slider">
            <label htmlFor={`${baseId}-year`}>
              Year
              <span>{`Year ${year}`}</span>
            </label>
            <input
              id={`${baseId}-year`}
              type="range"
              min={0}
              max={5}
              step={1}
              value={year}
              aria-label="Year"
              aria-valuetext={`Year ${year}`}
              onChange={(event) => setYear(Number(event.target.value))}
              style={{ "--om-pct": `${(year / 5) * 100}%` } as CSSProperties}
            />
          </div>

          <p className="om-live" aria-live="polite">
            {caption}
          </p>

          <article className="om-impression">
            <h3>Website first impression</h3>
            <p>Keep the warm photo hero and the one email field.</p>
            <p>Add this slider where the page now explains the current system.</p>
            <p>Show &quot;Results in a week&quot; and &quot;$1 a day&quot; on the first mobile screen.</p>
          </article>
        </div>
      </div>
    </section>
  );
}
