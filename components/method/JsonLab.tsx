"use client";

import { useMemo, useState } from "react";
import { useBrandState } from "@/lib/method/brandStore";
import { jsonErrorLine, validateSpec, type SpecNode } from "@/lib/method/specSchema";
import { PRESETS, balancesSpec, presetText, type PresetName } from "@/lib/method/sampleSpecs";
import { createTokens, tokensToCssVars } from "@/lib/method/tokens";
import { renderSpec } from "./specRenderer";

const NAMES = Object.keys(PRESETS) as PresetName[];

export default function JsonLab() {
  const brand = useBrandState();
  const cssVars = useMemo(
    () => tokensToCssVars(createTokens(brand.hex, brand.theme, brand.rampMode)),
    [brand.hex, brand.theme, brand.rampMode],
  );
  const [text, setText] = useState(() => presetText("Balances"));
  const [node, setNode] = useState<SpecNode>(balancesSpec);
  const [status, setStatus] = useState("Valid spec");
  const [stale, setStale] = useState(false);
  const ok = status === "Valid spec" || status.startsWith("Valid spec.");

  function apply(next: string) {
    setText(next);
    try {
      const value = JSON.parse(next) as unknown;
      const result = validateSpec(value, next);
      if (!result.ok) {
        setStatus(result.errors[0]?.message ?? "Invalid JSON at line 1");
        setStale(true);
        return;
      }
      const warnings = [...new Set(result.warnings)];
      setStatus(warnings.length ? `Valid spec. ${warnings[0]}` : "Valid spec");
      setNode(value as SpecNode);
      setStale(false);
    } catch (error) {
      setStatus(`Invalid JSON at line ${jsonErrorLine(next, error)}`);
      setStale(true);
    }
  }

  return (
    <section className="mt-section mt-section-mist" id="json" aria-labelledby="mt-json-title">
      <div className="mt-wrap">
        <h2 id="mt-json-title">Describe it. It renders.</h2>
        <p className="mt-kicker">Edit the JSON. The dashboard builds itself.</p>
        <div className="mt-json">
          <div className="mt-json-edit">
            <div className="mt-presets">
              {NAMES.map((name) => (
                <button key={name} type="button" className="mt-chip-btn" onClick={() => apply(presetText(name))}>
                  {name}
                </button>
              ))}
              <button type="button" className="mt-chip-btn" onClick={() => apply(presetText("Balances"))}>
                Reset
              </button>
            </div>
            <textarea
              spellCheck={false}
              aria-label="UI spec as JSON"
              value={text}
              onChange={(event) => apply(event.target.value)}
            />
            <p className="mt-status" aria-live="polite">
              {!ok ? <span aria-hidden="true">!</span> : null}
              {status}
            </p>
          </div>
          <div className="mt-demo mt-render-frame" style={cssVars}>
            <p className="mt-kicker">Rendered from the spec</p>
            <p className="mt-kicker">Sample data</p>
            {stale ? <p className="mt-note">Showing last valid spec</p> : null}
            <div className="mt-render">{renderSpec(node, "root")}</div>
          </div>
        </div>
        <p className="mt-kicker mt-registry">Components: stack, grid, card, stat, bar, line, donut, list, tag.</p>
      </div>
    </section>
  );
}
