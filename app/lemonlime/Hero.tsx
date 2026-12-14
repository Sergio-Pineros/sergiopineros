"use client";

import type { PointerEvent, ReactNode } from "react";
import styles from "./lemonlime.module.css";

export default function Hero({ children }: { children: ReactNode }) {
  function moveTexture(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    const hero = event.currentTarget;
    const bounds = hero.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    hero.style.setProperty("--texture-x", `${(x - .5) * 34}px`);
    hero.style.setProperty("--texture-y", `${(y - .5) * 28}px`);
  }

  return (
    <section
      className={styles.hero}
      aria-labelledby="lemonlime-title"
      onPointerMove={moveTexture}
      onPointerLeave={event => {
        event.currentTarget.style.removeProperty("--texture-x");
        event.currentTarget.style.removeProperty("--texture-y");
      }}
    >
      <div className={styles.heroTexture} aria-hidden="true" />
      {children}
    </section>
  );
}
