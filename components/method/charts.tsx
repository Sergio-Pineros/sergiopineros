"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";

function useDrawn(signature: string) {
  const [drawn, setDrawn] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (reduced) {
      setDrawn(true);
      return;
    }
    setDrawn(false);
    const id = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(id);
  }, [signature, reduced]);
  return { drawn, reduced };
}

function HiddenTable({
  caption,
  headers,
  rows,
}: {
  caption: string;
  headers: string[];
  rows: string[][];
}) {
  return (
    <table className="mt-sr">
      <caption>{caption}</caption>
      <thead>
        <tr>
          {headers.map((header) => (
            <th key={header} scope="col">
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={`${row[0]}-${index}`}>
            {row.map((cell, cellIndex) => (
              <td key={`${cell}-${cellIndex}`}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Tip({ text }: { text: string }) {
  if (!text) return null;
  return <div className="mt-tip">{text}</div>;
}

export function BarChart({
  labels,
  values,
  unit = "",
}: {
  labels: string[];
  values: number[];
  unit?: string;
}) {
  const reactId = useId();
  const n = Math.min(labels.length, values.length);
  const signature = values.slice(0, n).join(",");
  const { drawn, reduced } = useDrawn(signature);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const max = Math.max(...values.slice(0, n), 1);
  const summary = `Bar chart, sample data. ${labels
    .slice(0, n)
    .map((label, i) => `${label} ${values[i]} ${unit}`.trim())
    .join(", ")}`;
  const tip =
    open && n > 0
      ? `Sample data · ${labels[index] ?? ""} · ${values[index]} ${unit}`.trim()
      : "";

  return (
    <div className="mt-chart">
      <Tip text={tip} />
      <svg
        role="img"
        aria-label={summary}
        viewBox={`0 0 ${Math.max(n, 1) * 48} 160`}
        className="mt-chart-svg"
        tabIndex={0}
        onMouseLeave={() => setOpen(false)}
        onBlur={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
          event.preventDefault();
          setOpen(true);
          setIndex((current) => {
            const next = event.key === "ArrowRight" ? current + 1 : current - 1;
            return Math.min(n - 1, Math.max(0, next));
          });
        }}
      >
        <title>{summary}</title>
        {Array.from({ length: n }, (_, i) => {
          const h = (values[i] / max) * 120;
          const x = i * 48 + 10;
          return (
            <g key={`${labels[i]}-${i}`}>
              <rect
                x={x}
                y={136 - h}
                width={28}
                height={Math.max(h, 2)}
                rx={6}
                className="mt-bar"
                style={{
                  transform: drawn ? "scaleY(1)" : "scaleY(0.04)",
                  transformBox: "fill-box",
                  transformOrigin: "center bottom",
                  transition: reduced ? "none" : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                onMouseEnter={() => {
                  setIndex(i);
                  setOpen(true);
                }}
              />
              {open && index === i ? (
                <rect x={x - 4} y={8} width={36} height={128} className="mt-bar-focus" />
              ) : null}
            </g>
          );
        })}
      </svg>
      <div className="mt-axis">
        {labels.slice(0, n).map((label, i) => (
          <span key={`${label}-${i}`}>{label}</span>
        ))}
      </div>
      <HiddenTable
        caption={summary}
        headers={["Label", "Value"]}
        rows={labels.slice(0, n).map((label, i) => [label, `${values[i]} ${unit}`.trim()])}
      />
      <span id={reactId} className="mt-sr">
        {summary}
      </span>
    </div>
  );
}

export function LineChart({
  labels,
  series,
  unit = "",
}: {
  labels: string[];
  series: number[];
  unit?: string;
}) {
  const n = Math.min(labels.length, series.length);
  const signature = series.slice(0, n).join(",");
  const { drawn, reduced } = useDrawn(signature);
  const pathRef = useRef<SVGPathElement>(null);
  const [length, setLength] = useState(0);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const width = 320;
  const height = 140;
  const pad = 16;
  const min = Math.min(...series.slice(0, n));
  const max = Math.max(...series.slice(0, n));
  const span = max - min || 1;
  const points = useMemo(() => {
    return Array.from({ length: n }, (_, i) => {
      const x = pad + (i / Math.max(n - 1, 1)) * (width - pad * 2);
      const y = 12 + (1 - (series[i] - min) / span) * (height - 36);
      return { x, y };
    });
  }, [n, series, min, span]);
  const d = points.map((point, i) => `${i === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" ");
  useEffect(() => {
    setLength(pathRef.current?.getTotalLength() ?? 0);
  }, [d]);
  const summary = `Line chart, sample data. ${labels
    .slice(0, n)
    .map((label, i) => `${label} ${series[i]} ${unit}`.trim())
    .join(", ")}`;
  const tip = open && n > 0 ? `Sample data · ${labels[index] ?? ""} · ${series[index]} ${unit}`.trim() : "";

  return (
    <div className="mt-chart">
      <Tip text={tip} />
      <svg
        role="img"
        aria-label={summary}
        viewBox={`0 0 ${width} ${height}`}
        className="mt-chart-svg"
        tabIndex={0}
        onMouseLeave={() => setOpen(false)}
        onBlur={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onMouseMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const ratio = (event.clientX - rect.left) / rect.width;
          setIndex(Math.min(n - 1, Math.max(0, Math.round(ratio * (n - 1)))));
          setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
          event.preventDefault();
          setOpen(true);
          setIndex((current) => {
            const next = event.key === "ArrowRight" ? current + 1 : current - 1;
            return Math.min(n - 1, Math.max(0, next));
          });
        }}
      >
        <title>{summary}</title>
        <path
          ref={pathRef}
          d={d}
          className="mt-line"
          style={{
            strokeDasharray: length || 1,
            strokeDashoffset: drawn ? 0 : length || 1,
            transition: reduced ? "none" : "stroke-dashoffset 520ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
        {open && points[index] ? (
          <circle cx={points[index].x} cy={points[index].y} r={5} className="mt-line-dot" />
        ) : null}
      </svg>
      <div className="mt-axis">
        {labels.slice(0, n).map((label, i) => (
          <span key={`${label}-${i}`}>{label}</span>
        ))}
      </div>
      <HiddenTable
        caption={summary}
        headers={["Label", "Value"]}
        rows={labels.slice(0, n).map((label, i) => [label, `${series[i]} ${unit}`.trim()])}
      />
    </div>
  );
}

const SEGMENT_COLORS = ["var(--tk-brand)", "var(--tk-700)", "var(--tk-300)", "var(--tk-success)", "var(--tk-400)"];

export function DonutChart({ segments }: { segments: { label?: string; value?: number }[] }) {
  const clean = segments
    .map((segment) => ({ label: segment.label || "Segment", value: Number(segment.value) || 0 }))
    .filter((segment) => segment.value > 0)
    .slice(0, 8);
  const signature = clean.map((segment) => segment.value).join(",");
  const { drawn, reduced } = useDrawn(signature);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const total = clean.reduce((sum, segment) => sum + segment.value, 0) || 1;
  const radius = 46;
  const circ = 2 * Math.PI * radius;
  let cursor = 0;
  const arcs = clean.map((segment, i) => {
    const len = (segment.value / total) * circ;
    const arc = { ...segment, len, offset: cursor, color: SEGMENT_COLORS[i % SEGMENT_COLORS.length] };
    cursor += len;
    return arc;
  });
  const summary = `Donut chart, sample data. ${clean
    .map((segment) => `${segment.label} ${Math.round((segment.value / total) * 100)} percent`)
    .join(", ")}`;
  const active = arcs[index];
  const tip = open && active ? `Sample data · ${active.label} · ${Math.round((active.value / total) * 100)} percent` : "";

  return (
    <div className="mt-chart mt-donut-wrap">
      <Tip text={tip} />
      <svg
        role="img"
        aria-label={summary}
        viewBox="0 0 160 160"
        className="mt-donut"
        tabIndex={0}
        onMouseLeave={() => setOpen(false)}
        onBlur={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
          event.preventDefault();
          setOpen(true);
          setIndex((current) => {
            const next = event.key === "ArrowRight" ? current + 1 : current - 1;
            return (next + arcs.length) % Math.max(arcs.length, 1);
          });
        }}
      >
        <title>{summary}</title>
        <g transform="rotate(-90 80 80)">
          {arcs.map((arc) => (
            <circle
              key={arc.label}
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke={arc.color}
              strokeWidth={open && arc.label === active?.label ? 16 : 14}
              strokeLinecap="butt"
              style={{
                strokeDasharray: `${drawn ? arc.len : 0} ${circ}`,
                strokeDashoffset: -arc.offset,
                transition: reduced ? "none" : "stroke-dasharray 520ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              onMouseEnter={() => {
                setIndex(arcs.indexOf(arc));
                setOpen(true);
              }}
            />
          ))}
        </g>
      </svg>
      <ul className="mt-legend">
        {arcs.map((arc) => (
          <li key={arc.label}>
            <i style={{ background: arc.color }} />
            <span>{arc.label}</span>
            <b>{Math.round((arc.value / total) * 100)}%</b>
          </li>
        ))}
      </ul>
      <HiddenTable
        caption={summary}
        headers={["Segment", "Share"]}
        rows={arcs.map((arc) => [arc.label, `${Math.round((arc.value / total) * 100)} percent`])}
      />
    </div>
  );
}
