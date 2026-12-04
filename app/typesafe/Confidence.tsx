"use client";

import { useState, type CSSProperties } from "react";

const probability = 93;
const minimum = 80;

export default function Confidence() {
  const [threshold, setThreshold] = useState(90);
  const ships = threshold <= probability;
  const thresholdPosition = ((threshold - minimum) / (100 - minimum)) * 100;

  const scaleStyle = {
    "--threshold": `${thresholdPosition}%`,
    "--confidence": `${((probability - minimum) / (100 - minimum)) * 100}%`,
  } as CSSProperties;

  return (
    <div className="ts-demo" style={scaleStyle}>
      <div className="ts-readout">
        <div>
          <span>Jev / Example output</span>
          <strong>decision: ship</strong>
        </div>
        <strong className="ts-score" aria-label={`${probability} percent confidence`}>{probability}<span>%</span></strong>
      </div>
      <div className="ts-scale" aria-hidden="true">
        <div className="ts-divider" />
        <div className="ts-signal"><i /></div>
      </div>
      <div className="ts-axis" aria-hidden="true"><span>80%</span><span>100%</span></div>
      <div className="ts-control">
        <label htmlFor="ts-threshold">Confidence threshold <b>{threshold}%</b></label>
        <input
          id="ts-threshold"
          type="range"
          min={minimum}
          max={100}
          value={threshold}
          aria-valuetext={`${threshold}%`}
          onChange={(event) => setThreshold(Number(event.target.value))}
        />
      </div>
      <div className="ts-routes" data-ships={ships} aria-hidden="true">
        <span className="ts-route-light" />
        <span>Review</span>
        <span>Ship to prod</span>
      </div>
      <span className="ts-sr" role="status">{ships ? "Ship to prod" : "Send for review"}</span>
    </div>
  );
}
