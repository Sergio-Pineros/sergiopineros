"use client";

import { useMemo, useState } from "react";
import { contrastGrade } from "@/lib/method/color";
import { setBrandState, useBrandState } from "@/lib/method/brandStore";
import { BRANDS, createTokens, stepLightness, tokensJson, tokensToCssVars, type RampMode } from "@/lib/method/tokens";
import FlowPhone from "./FlowPhone";

const STATES = ["Default", "Hover", "Focus", "Pressed", "Disabled", "Error"] as const;

function LightnessChart({ mode }: { mode: RampMode }) {
  const rows = BRANDS.map((brand) => ({
    name: brand.name,
    l: stepLightness(brand.hex, mode, 500),
  }));
  const min = 0.4;
  const max = 0.86;
  const base = 132;
  const yOf = (l: number) => base - ((Math.min(max, Math.max(min, l)) - min) / (max - min)) * 96;
  const refY = yOf(0.665);
  const summary = `Perceived lightness at step 500. ${rows.map((row) => `${row.name} ${row.l.toFixed(3)}`).join(", ")}`;

  return (
    <figure className="mt-lightness">
      <svg role="img" aria-label={summary} viewBox="0 0 360 188">
        <title>{summary}</title>
        <line x1="16" x2="348" y1={refY} y2={refY} className="mt-ref-line" />
        {rows.map((row, index) => {
          const x = 22 + index * 56;
          const y = yOf(row.l);
          return (
            <g key={row.name}>
              <rect x={x} y={y} width={32} height={Math.max(2, base - y)} rx={7} className="mt-light-bar" />
            </g>
          );
        })}
      </svg>
      <ul className="mt-light-labels">
        {rows.map((row) => (
          <li key={row.name}>
            <b>{row.l.toFixed(3)}</b>
            <span>{row.name}</span>
          </li>
        ))}
      </ul>
      <figcaption>
        <span>Perceived lightness at step 500, six brands</span>
        <span>Equal lightness means every partner gets the same contrast.</span>
      </figcaption>
      <table className="mt-sr">
        <caption>{summary}</caption>
        <thead>
          <tr>
            <th scope="col">Brand</th>
            <th scope="col">Lightness</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <td>{row.name}</td>
              <td>{row.l.toFixed(3)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

export default function TokenLab() {
  const brand = useBrandState();
  const tokens = useMemo(
    () => createTokens(brand.hex, brand.theme, brand.rampMode),
    [brand.hex, brand.theme, brand.rampMode],
  );
  const cssVars = useMemo(() => tokensToCssVars(tokens), [tokens]);
  const [openStop, setOpenStop] = useState<number | null>(500);
  const [copied, setCopied] = useState(false);
  const json = useMemo(() => JSON.stringify(tokensJson(tokens), null, 2), [tokens]);

  return (
    <section className="mt-section" id="tokens" aria-labelledby="mt-tokens-title">
      <div className="mt-wrap">
        <h2 id="mt-tokens-title">One color in. A full system out.</h2>
        <p className="mt-kicker">Pick a partner brand color.</p>
        <fieldset className="mt-brands">
          <legend className="mt-sr">Pick a partner brand color.</legend>
          {BRANDS.map((swatch) => (
            <label key={swatch.name} className="mt-brand">
              <input
                type="radio"
                name="mt-brand"
                checked={brand.name === swatch.name}
                onChange={() => setBrandState({ name: swatch.name, hex: swatch.hex })}
                style={{ background: swatch.hex }}
                aria-label={swatch.name}
              />
              <span>{swatch.name}</span>
            </label>
          ))}
          <label className="mt-brand">
            <input
              type="color"
              value={brand.hex}
              aria-label="Custom"
              onChange={(event) => setBrandState({ name: "Custom", hex: event.target.value })}
            />
            <span>Custom</span>
          </label>
        </fieldset>

        <div className="mt-controls">
          <fieldset className="mt-seg">
            <legend>Theme</legend>
            <label>
              <input
                type="radio"
                name="mt-theme"
                checked={brand.theme === "light"}
                onChange={() => setBrandState({ theme: "light" })}
              />
              <span>Light</span>
            </label>
            <label>
              <input
                type="radio"
                name="mt-theme"
                checked={brand.theme === "dark"}
                onChange={() => setBrandState({ theme: "dark" })}
              />
              <span>Dark</span>
            </label>
          </fieldset>
          <fieldset className="mt-seg">
            <legend>Ramp</legend>
            <label>
              <input
                type="radio"
                name="mt-ramp"
                checked={brand.rampMode === "oklch"}
                onChange={() => setBrandState({ rampMode: "oklch" })}
              />
              <span>OKLCH</span>
            </label>
            <label>
              <input
                type="radio"
                name="mt-ramp"
                checked={brand.rampMode === "hsl"}
                onChange={() => setBrandState({ rampMode: "hsl" })}
              />
              <span>Naive HSL</span>
            </label>
          </fieldset>
          {tokens.adjusted ? <p className="mt-adjust">Adjusted for contrast</p> : null}
        </div>

        <div className="mt-ramp" role="list">
          {tokens.ramp.map((step) => (
            <button
              key={step.stop}
              type="button"
              className="mt-ramp-swatch"
              style={{ background: step.hex, color: step.text }}
              aria-pressed={openStop === step.stop}
              onClick={() => setOpenStop((current) => (current === step.stop ? null : step.stop))}
            >
              <span>{step.stop}</span>
              {openStop === step.stop ? <span className="mt-hex">{step.hex}</span> : null}
              <span className="mt-grade">{contrastGrade(step.ratio)}</span>
            </button>
          ))}
        </div>

        <LightnessChart mode={brand.rampMode} />

        <div className="mt-demo" style={cssVars}>
          <div className="mt-token-layout">
            <FlowPhone />
            <div className="mt-states-col">
              <p className="mt-kicker">Component states</p>
              <div className="mt-states">
                {STATES.map((state) => (
                  <div key={state} className="mt-state">
                    <span>{state}</span>
                    <button
                      type="button"
                      tabIndex={-1}
                      className={`mt-primary is-${state.toLowerCase()}`}
                      disabled={state === "Disabled"}
                    >
                      Button
                    </button>
                    <input
                      tabIndex={-1}
                      readOnly
                      aria-label={`${state} input`}
                      className={`is-${state.toLowerCase()}`}
                      value={state === "Error" ? "Check this" : "Value"}
                      disabled={state === "Disabled"}
                    />
                    {state === "Error" ? <small>Error</small> : null}
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="mt-primary mt-show"
                onClick={() => {
                  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                  document.getElementById("top")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
                }}
              >
                Show it in the hero
              </button>
            </div>
          </div>
        </div>

        <details className="mt-fold mt-fold-light">
          <summary>Tokens as JSON</summary>
          <pre tabIndex={0} aria-label="Tokens as JSON">
            {json}
          </pre>
          <button
            type="button"
            className="mt-page-btn"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(json);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1600);
              } catch {
                setCopied(false);
              }
            }}
          >
            Copy tokens
          </button>
          <p aria-live="polite" className="mt-note">
            {copied ? "Copied" : ""}
          </p>
        </details>
      </div>
    </section>
  );
}
