"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useBrandState } from "@/lib/method/brandStore";
import { buildRamp } from "@/lib/method/tokens";
import { bgFrag, bgVert, linksFrag, linksVert, pointsFrag, pointsVert } from "./shaders";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false, loading: () => null });

const ROLE = "https://jobs.ashbyhq.com/method/0b5464a7-7b95-4adb-a9d1-bd7479224ae1";
const STUDIO = "https://sergioatelier.co/";

const SHADERS = [
  { id: "background", label: "Background", vert: bgVert, frag: bgFrag },
  { id: "nodes", label: "Nodes", vert: pointsVert, frag: pointsFrag },
  { id: "links", label: "Links", vert: linksVert, frag: linksFrag },
] as const;

class FieldBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function HeroField() {
  const host = useRef<HTMLElement>(null);
  const brand = useBrandState();
  const [visible, setVisible] = useState(false);
  const [supported, setSupported] = useState(true);
  const [ready, setReady] = useState(false);
  const [lost, setLost] = useState(false);
  const [motion, setMotion] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [flow, setFlow] = useState(1);
  const [glow, setGlow] = useState(1);
  const [shader, setShader] = useState<(typeof SHADERS)[number]["id"]>("background");
  const [readout, setReadout] = useState("Preparing the field");
  const onReadout = useCallback((text: string) => {
    setReadout((current) => (current === text ? current : text));
  }, []);
  const onLost = useCallback(() => setLost(true), []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReduced(query.matches);
      if (query.matches) setMotion(false);
    };
    sync();
    query.addEventListener("change", sync);
    const node = host.current;
    const observer = new IntersectionObserver(
      (entries) => setVisible(entries.some((entry) => entry.isIntersecting)),
      { rootMargin: "180px" },
    );
    if (node) observer.observe(node);
    try {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!context) setSupported(false);
      else {
        (context as WebGLRenderingContext).getExtension("WEBGL_lose_context")?.loseContext();
      }
    } catch {
      setSupported(false);
    }
    return () => {
      observer.disconnect();
      query.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!visible || !supported || lost) return;
    let cancelled = false;
    let idle = 0;
    let timer = 0;
    const start = () => {
      if (!cancelled) setReady(true);
    };
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (win.requestIdleCallback) idle = win.requestIdleCallback(start, { timeout: 600 });
    else timer = window.setTimeout(start, 600);
    return () => {
      cancelled = true;
      if (idle && win.cancelIdleCallback) win.cancelIdleCallback(idle);
      if (timer) window.clearTimeout(timer);
    };
  }, [visible, supported, lost]);

  useEffect(() => {
    if (!supported || lost) setReadout("Static preview");
  }, [supported, lost]);

  const ramp = useMemo(() => buildRamp(brand.hex, "oklch"), [brand.hex]);
  const activeShader = SHADERS.find((item) => item.id === shader) ?? SHADERS[0];
  const live = supported && ready && !lost;

  return (
    <>
      <section className="mt-hero" id="top" ref={host} aria-labelledby="mt-title">
        <div className="mt-hero-stage" aria-hidden="true" role="presentation">
          <div
            className="mt-poster"
            style={{
              background: `radial-gradient(70% 55% at 92% 108%, ${ramp[1].hex}, transparent 58%), radial-gradient(46% 70% at 0% 100%, ${ramp[5].hex}, transparent 60%), radial-gradient(36% 42% at 78% 12%, ${ramp[7].hex}, transparent 62%), #000b27`,
            }}
          />
          {live ? (
            <FieldBoundary onError={onLost}>
              <HeroScene
                motion={motion}
                reduced={reduced}
                flow={flow}
                glow={glow}
                active={visible}
                onReadout={onReadout}
                onLost={onLost}
              />
            </FieldBoundary>
          ) : null}
        </div>
        <div className="mt-hero-copy">
          <p className="mt-kicker mt-kicker-light">Application for Design Engineer</p>
          <p className="mt-role">New York or Austin, Hybrid</p>
          <h1 id="mt-title">Every account, one field.</h1>
          <p className="mt-hero-sub">Live GLSL in your browser. Move to pull the field. Tap to link accounts.</p>
          <p className="mt-hero-founder">
            <a href={STUDIO} target="_blank" rel="noreferrer">
              Founder of Sergio &amp; Co.
            </a>
          </p>
          <div className="mt-hero-actions">
            <a className="mt-pill mt-pill-primary" href="#tokens">
              See the token engine
            </a>
            <a className="mt-pill mt-pill-ghost" href={ROLE} target="_blank" rel="noreferrer">
              The role
            </a>
          </div>
        </div>
        <div className="mt-hero-bar">
          <p className="mt-readout">{lost || !supported ? "Static preview" : readout}</p>
          <p className="mt-palette">Palette: {brand.name}</p>
          <button type="button" className="mt-icon-btn" aria-pressed={motion} onClick={() => setMotion((value) => !value)}>
            {motion ? "Pause motion" : "Play motion"}
          </button>
        </div>
      </section>

      <div className="mt-shader-band">
        <div className="mt-wrap">
          <details className="mt-fold">
            <summary>View the shader</summary>
            <div className="mt-shader-tabs" role="tablist" aria-label="Shader source">
              {SHADERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`mt-tab-${item.id}`}
                  aria-selected={shader === item.id}
                  aria-controls={`mt-panel-${item.id}`}
                  onClick={() => setShader(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div role="tabpanel" id={`mt-panel-${activeShader.id}`} aria-labelledby={`mt-tab-${activeShader.id}`}>
              <pre tabIndex={0} aria-label={`${activeShader.label} vertex shader`}>
                {activeShader.vert}
              </pre>
              <pre tabIndex={0} aria-label={`${activeShader.label} fragment shader`}>
                {activeShader.frag}
              </pre>
            </div>
            <div className="mt-sliders">
              <label className="mt-slider">
                <span>Flow speed</span>
                <input
                  type="range"
                  min={0}
                  max={2}
                  step={0.01}
                  value={flow}
                  aria-label="Flow speed"
                  aria-valuetext={flow.toFixed(2)}
                  onChange={(event) => setFlow(Number(event.target.value))}
                />
              </label>
              <label className="mt-slider">
                <span>Link glow</span>
                <input
                  type="range"
                  min={0}
                  max={2}
                  step={0.01}
                  value={glow}
                  aria-label="Link glow"
                  aria-valuetext={glow.toFixed(2)}
                  onChange={(event) => setGlow(Number(event.target.value))}
                />
              </label>
            </div>
            <p className="mt-note mt-note-light">
              {live ? "These strings run on your GPU right now." : "Static preview is on screen."}
            </p>
          </details>
          <p className="mt-note mt-note-light">Built for this application. Written for this page.</p>
        </div>
      </div>
    </>
  );
}
