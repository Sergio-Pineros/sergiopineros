"use client";

import type { ReactNode } from "react";
import type { SpecNode } from "@/lib/method/specSchema";
import { BarChart, DonutChart, LineChart } from "./charts";

function textOf(value: unknown) {
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}

export function renderSpec(node: SpecNode, key: string): ReactNode {
  const children = (node.children ?? []).slice(0, 40).map((child, index) => renderSpec(child, `${key}-${index}`));
  switch (node.type) {
    case "stack":
      return (
        <div key={key} className="mt-stack" style={{ gap: typeof node.gap === "number" ? node.gap : 12 }}>
          {children}
        </div>
      );
    case "grid": {
      const cols = Math.min(3, Math.max(1, Math.round(node.cols || 1)));
      return (
        <div key={key} className="mt-spec-grid" style={{ ["--mt-cols" as string]: cols }}>
          {children}
        </div>
      );
    }
    case "card":
      return (
        <section key={key} className="mt-card">
          {node.title ? <h3>{textOf(node.title)}</h3> : null}
          {children}
        </section>
      );
    case "stat":
      return (
        <div key={key} className={`mt-stat tone-${node.tone || "neutral"}`}>
          <span>{textOf(node.label)}</span>
          <strong>{textOf(node.value)}</strong>
          {node.delta ? <em>{textOf(node.delta)}</em> : null}
        </div>
      );
    case "bar":
      return (
        <BarChart
          key={key}
          labels={(node.labels ?? []).map((label) => textOf(label))}
          values={(node.values ?? []).filter((value) => typeof value === "number")}
          unit={textOf(node.unit)}
        />
      );
    case "line":
      return (
        <LineChart
          key={key}
          labels={(node.labels ?? []).map((label) => textOf(label))}
          series={(node.series ?? []).filter((value) => typeof value === "number")}
          unit={textOf(node.unit)}
        />
      );
    case "donut":
      return <DonutChart key={key} segments={node.segments ?? []} />;
    case "list":
      return (
        <ul key={key} className="mt-list">
          {(node.rows ?? []).slice(0, 40).map((row, index) => (
            <li key={`${textOf(row.label)}-${index}`}>
              <span>{textOf(row.label)}</span>
              <b>{textOf(row.value)}</b>
              {row.tag ? <em className="mt-tag">{textOf(row.tag)}</em> : null}
            </li>
          ))}
        </ul>
      );
    case "tag":
      return (
        <em key={key} className="mt-tag">
          {textOf(node.label || node.text)}
        </em>
      );
    default:
      return null;
  }
}
