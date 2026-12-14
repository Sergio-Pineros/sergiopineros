"use client";

import Image from "next/image";
import { useState } from "react";
import { savronTourStops } from "./savron";
import styles from "./growth.module.css";

export default function SavronTour() {
  const [active, setActive] = useState(0);
  const stop = savronTourStops[active];

  return (
    <>
      <div className={styles.tourControls} role="group" aria-label="SAVRON product tour">
        {savronTourStops.map((item, index) => (
          <button key={item.label} type="button" aria-pressed={index === active}
            aria-controls="savron-tour-panel" onClick={() => setActive(index)}>{item.label}</button>
        ))}
      </div>
      <div id="savron-tour-panel" className={styles.featuredBody} aria-live="polite">
        <figure className={styles.featuredImage}>
          <Image src={`/growth/savron-${stop.image}.webp`} width={stop.width} height={stop.height}
            sizes="(max-width: 760px) 90vw, (max-width: 1440px) 56vw, 760px" alt={stop.alt} />
          <figcaption>Product screen shown with sample data.</figcaption>
        </figure>
        <div className={styles.featuredDetails}>
          <dl>
            {stop.details.map(([title, description]) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
          <a href="https://sergioatelier.co/sergio#savron">See the full product tour</a>
        </div>
      </div>
    </>
  );
}
