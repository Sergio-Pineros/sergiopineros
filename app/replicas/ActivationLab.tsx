"use client";

import { useState } from "react";
import styles from "./replicas.module.css";

const baseline = { signups: 100, start: 50, review: 40 };

export default function ActivationLab() {
  const [signups, setSignups] = useState(baseline.signups);
  const [start, setStart] = useState(baseline.start);
  const [review, setReview] = useState(baseline.review);
  const firstRun = Math.round(signups * start / 100);
  const firstPR = Math.round(firstRun * review / 100);
  const compare = Math.round(signups * baseline.start * baseline.review / 10000);
  const difference = firstPR - compare;
  const stages = [
    { name: "Signed up", count: signups },
    { name: "First agent run", count: firstRun },
    { name: "First PR ready for review", count: firstPR },
  ];
  return (
    <div className={styles.lab}>
      <div className={styles.labControls}>
        <p className={styles.labTag}>SIMULATION / ILLUSTRATIVE INPUTS</p>
        <label>
          <span className={styles.controlLine}><span>New signups</span><strong>{signups}</strong></span>
          <input aria-label="New signups" type="range" min={25} max={500} step={25} value={signups} onChange={event => setSignups(Number(event.target.value))} />
        </label>
        <label>
          <span className={styles.controlLine}><span>Start an agent run</span><strong>{start}%</strong></span>
          <input aria-label="Start an agent run percentage" type="range" min={0} max={100} value={start} onChange={event => setStart(Number(event.target.value))} />
        </label>
        <label>
          <span className={styles.controlLine}><span>Get a reviewable PR</span><strong>{review}%</strong></span>
          <input aria-label="Get a reviewable pull request percentage" type="range" min={0} max={100} value={review} onChange={event => setReview(Number(event.target.value))} />
        </label>
        <button type="button" onClick={() => { setSignups(baseline.signups); setStart(baseline.start); setReview(baseline.review); }}>Reset inputs</button>
      </div>
      <div className={styles.labOutput} aria-live="polite">
        <p className={styles.labTag}>MODELED FUNNEL</p>
        <div className={styles.funnel}>
          {stages.map(stage => (
            <div className={styles.funnelRow} key={stage.name}>
              <div><span>{stage.name}</span><strong>{stage.count}</strong></div>
              <div className={styles.bar} aria-hidden="true"><span style={{ width: String(stage.count / signups * 100) + "%" }} /></div>
            </div>
          ))}
        </div>
        <div className={styles.labResult}>
          <strong>{difference > 0 ? "+" : ""}{difference} PRs</strong>
          <p>Compared with the example baseline of 50% starting a run and 40% reaching a reviewable PR, at the same signup volume.</p>
          <p>This is a planning model, not Replicas data. I would also track failed runs and repeat usage.</p>
        </div>
      </div>
    </div>
  );
}
