"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

export default function Rise({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (query.matches) {
      setShown(true);
      return;
    }
    const reveal = () => setShown(true);
    const box = node.getBoundingClientRect();
    if (box.top < window.innerHeight * 0.92) reveal();
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) reveal();
      },
      { threshold: 0.12 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={shown ? "mt-rise is-in" : "mt-rise"}>
      {children}
    </div>
  );
}
