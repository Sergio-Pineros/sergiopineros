"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./scroll-timeline.module.css";

export interface Milestone {
  id: string;
  title: string;
  description: string;
  date: string;
  media?: ReactNode;
}

export interface TimelineProps {
  milestones: readonly Milestone[];
}

// Adapted from @ibrandify's scroll timeline on 21st.dev.
export default function ScrollTimeline({ milestones }: TimelineProps) {
  const containerRef = useRef<HTMLOListElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const list = containerRef.current;
    const line = lineRef.current;
    if (!list || !line) return;

    const rows = Array.from(list.children) as HTMLElement[];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    // Measure the actual markers. Photos and wrapped text make each row a different height.
    const draw = () => {
      frame = 0;
      const centers = rows.map((row) => {
        const rect = row.getBoundingClientRect();
        return rect.top + rect.height / 2;
      });
      const cursor = window.innerHeight / 2;
      const distance = centers[centers.length - 1] - centers[0];
      const progress = distance ? (cursor - centers[0]) / distance : 1;
      line.style.height = `${distance}px`;
      line.style.transform = `scaleY(${motion.matches ? 1 : Math.max(0, Math.min(1, progress))})`;
      rows.forEach((row, i) => {
        row.toggleAttribute("data-reached", motion.matches || centers[i] <= cursor);
      });
    };

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    const observer = new ResizeObserver(schedule);
    rows.forEach((row) => observer.observe(row));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    draw();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
    };
  }, [milestones]);

  return (
    <ol className={styles.timeline} ref={containerRef}>
      {milestones.map(({ id, date, title, description, media }, index) => (
        <li className={styles.row} key={id}>
          {index === 0 && (
            <span aria-hidden="true" className={styles.track}>
              <span ref={lineRef} className={styles.progress} />
            </span>
          )}
          <span className={styles.dot} aria-hidden="true" />
          <div className={styles.memory}>
            {media}
            <span className={styles.date}>{date}</span>
          </div>
          <div className={styles.copy}>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
