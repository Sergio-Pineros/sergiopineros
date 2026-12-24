"use client";

import { useEffect, useRef, useState } from "react";
import { logsFor, makeLiveLine, type LogEntry } from "./sampleApp";

const MEMORY_CAP = 200;

export function useLiveLogs(version: string, enabled: boolean) {
  const [extra, setExtra] = useState<LogEntry[]>([]);
  const [freshId, setFreshId] = useState<string | null>(null);
  const index = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    let timer = 0;
    const tick = () => {
      const line = makeLiveLine(index.current);
      index.current += 1;
      setFreshId(line.id);
      setExtra((prev) => {
        const base = prev.length >= MEMORY_CAP ? prev.slice(prev.length - (MEMORY_CAP - 1)) : prev.slice();
        base.push(line);
        return base;
      });
      timer = window.setTimeout(tick, 1050 + Math.floor(Math.random() * 300));
    };
    timer = window.setTimeout(tick, 1200);
    return () => window.clearTimeout(timer);
  }, [enabled]);

  const lines = version === "v14" ? logsFor("v14").concat(extra) : logsFor(version);
  return { lines, freshId: version === "v14" ? freshId : null };
}
