"use client";
import { useState } from "react";
import {
  GalleryVerticalEnd,
  Mail,
  Monitor,
  PanelsTopLeft,
  Shirt,
} from "lucide-react";

const surfaces = [
  {
    name: "Jacket",
    icon: Shirt,
    detail:
      "A confidence scale down the sleeve. The last mark lands at the cuff.",
  },
  {
    name: "Website",
    icon: Monitor,
    detail:
      "The output gets the headline. Its probability sits beside it, ready to read.",
  },
  {
    name: "Deck",
    icon: PanelsTopLeft,
    detail:
      "One decision per slide. The scale leaves room to talk through the uncertainty.",
  },
  {
    name: "Newsletter",
    icon: Mail,
    detail: "The same scale becomes the masthead for Jev field notes.",
  },
  {
    name: "Booth",
    icon: GalleryVerticalEnd,
    detail: "A reading big enough to spot from the other end of the aisle.",
  },
] as const;
type SurfaceName = (typeof surfaces)[number]["name"];

function Surface({ name }: { name: SurfaceName }) {
  if (name === "Jacket" || name === "Booth")
    return (
      <img
        className="ts-object"
        src={"/typesafe/" + name.toLowerCase() + ".webp"}
        alt={
          name === "Jacket"
            ? "Black Jev jacket with an embroidered wordmark and pink calibration marks on the sleeve"
            : "Model of a graphite conference booth carrying the Jev wordmark and a pink 0.93"
        }
        width="1685"
        height="887"
        loading="lazy"
      />
    );
  if (name === "Deck")
    return (
      <div className="ts-slide">
        <div className="ts-artbar">
          <b>Jev</b>
          <span>System One</span>
        </div>
        <strong>0.93</strong>
        <div className="ts-art-scale" />
        <code>decision: ship</code>
      </div>
    );
  if (name === "Newsletter")
    return (
      <div className="ts-letter">
        <div className="ts-artbar">
          <b>TypeSafe AI</b>
          <span>Field notes</span>
        </div>
        <strong>
          The confidence
          <br />
          interval<span>.</span>
        </strong>
        <div className="ts-art-scale" />
        <code>Jev / Dispatch 01</code>
      </div>
    );
  return (
    <div className="ts-web">
      <div className="ts-window">
        <i aria-hidden="true">● ● ●</i>
        <span>Jev / Website concept</span>
      </div>
      <div className="ts-web-content">
        <b>TypeSafe AI</b>
        <strong>
          Sure enough
          <br />
          for prod.
        </strong>
        <code>decision: ship · p=0.93</code>
        <img src="/typesafe/contour.webp" alt="" />
      </div>
    </div>
  );
}
export default function Surfaces() {
  const [index, setIndex] = useState(0);
  const current = surfaces[index];
  return (
    <section
      id="identity"
      className="ts-identity ts-wrap"
      aria-labelledby="ts-identity-title"
    >
      <div className="ts-section-title">
        <span className="ts-meta">TypeSafe AI / Identity study</span>
        <h2 id="ts-identity-title">
          Confidence Tool<span>.</span>
        </h2>
      </div>
      <div className="ts-gallery">
        <div className="ts-gallery-aside">
          <div
            className="ts-choices"
            role="group"
            aria-label="View a brand application"
          >
            {surfaces.map(({ name, icon: Icon }, i) => (
              <button
                type="button"
                aria-controls="ts-surface"
                aria-pressed={i === index}
                key={name}
                onClick={() => setIndex(i)}
              >
                <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                {name}
                <span aria-hidden="true">{i === index ? "●" : "○"}</span>
              </button>
            ))}
          </div>
          <p className="ts-caption" aria-live="polite">
            {current.detail}
          </p>
        </div>
        <div
          id="ts-surface"
          className={"ts-stage ts-stage-" + current.name.toLowerCase()}
        >
          <div key={current.name} className="ts-display">
            <Surface name={current.name} />
          </div>
        </div>
      </div>
    </section>
  );
}
