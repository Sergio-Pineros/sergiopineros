"use client";
import { useState } from "react";

const probability = 93;
export default function Confidence() {
  const [threshold, setThreshold] = useState(90);
  const passes = threshold <= probability;
  return (
    <div className="ts-console" id="instrument">
      <div className="ts-output">
        <span className="ts-meta">Example output / Jev</span>
        <code>
          decision: <b>ship</b>
          <span> · </span>p = 0.93
        </code>
      </div>
      <div className="ts-control">
        <label htmlFor="ts-threshold">
          Set the threshold{" "}
          <output htmlFor="ts-threshold">{(threshold / 100).toFixed(2)}</output>
        </label>
        <div className="ts-slider">
          <input
            id="ts-threshold"
            aria-describedby="ts-threshold-help"
            type="range"
            min="50"
            max="100"
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            aria-valuetext={`Threshold ${threshold} percent`}
          />
        </div>
        <span id="ts-threshold-help" className="ts-sr">
          The example confidence is 93%. A higher threshold sends the decision
          for review.
        </span>
      </div>
      <div className="ts-outcome">
        <span className="ts-meta">Workflow action</span>
        <strong role="status">
          <span className="ts-status-mark" aria-hidden="true" />{" "}
          {passes ? "Ship to prod" : "Send for review"}
        </strong>
      </div>
    </div>
  );
}
