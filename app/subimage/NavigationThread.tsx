"use client";

import { useLayoutEffect, useRef, useState } from "react";

type Point = { x: number; y: number };
type Link = { from: Point; to: Point; d: string };

function connect(from: Point, to: Point, stacked: boolean): Link {
  const { x, y } = from;
  if (stacked) {
    // Stay in the left gutter so the thread never crosses another option.
    const lane = 7;
    const bend = Math.min(9, Math.abs(to.y - y) / 2, x - lane, to.x - lane);
    const d = `M ${x} ${y} H ${lane + bend} Q ${lane} ${y} ${lane} ${y + bend}
      V ${to.y - bend} Q ${lane} ${to.y} ${lane + bend} ${to.y} H ${to.x}`;
    return { from, to, d };
  }
  const lane = (x + to.x) / 2;
  const bend = Math.min(9, (to.x - x) / 2, Math.abs(to.y - y) / 2);
  const dy = Math.sign(to.y - y) * bend;
  const d = `M ${x} ${y} H ${lane - bend} Q ${lane} ${y} ${lane} ${y + dy}
    V ${to.y - dy} Q ${lane} ${to.y} ${lane + bend} ${to.y} H ${to.x}`;
  return { from, to, d };
}

export default function NavigationThread({ stage, selection, query }: {
  stage: number;
  selection: string;
  query: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [links, setLinks] = useState<Link[]>([]);

  useLayoutEffect(() => {
    const svg = svgRef.current;
    const root = svg?.parentElement;
    if (!root || !svg) return;
    let frame = 0;

    function measure() {
      if (!root || !svg) return;
      const origin = svg.getBoundingClientRect();
      const stacked = getComputedStyle(root).flexDirection === "column" && getComputedStyle(root).display === "flex";
      function port(name: string, outgoing = false): Point | null {
        const nodes = root!.querySelectorAll<HTMLElement>(`[data-port="${name}"]`);
        const node = Array.from(nodes).find(el => el.getClientRects().length > 0);
        if (!node) return null;
        const box = node.getBoundingClientRect();
        return { x: (outgoing && !stacked ? box.right : box.left) - origin.left, y: box.top + box.height / 2 - origin.top };
      }

      const issue = port("issue", true);
      const option = port(stage === 2 ? "options" : "option");
      const next: Link[] = [];
      if (issue && option) next.push(connect(issue, option, stacked));
      const exit = port("option", true);
      const detail = port("detail");
      if (stage === 3 && exit && detail) next.push(connect(exit, detail, stacked));
      setLinks(next);
    }
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    }

    measure();
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    root.querySelectorAll<HTMLElement>(".panel, .panel > *").forEach(el => observer.observe(el));
    window.addEventListener("resize", schedule);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [stage, selection, query]);

  return <svg ref={svgRef} className="si-navigation-thread" aria-hidden="true" focusable="false">
    {links.map(({ from, to, d }, index) => (
      <g key={selection + stage + index} className="si-thread-segment">
        <path d={d} pathLength="1" />
        <circle cx={from.x} cy={from.y} r="2.8" />
        <circle cx={to.x} cy={to.y} r="2.8" />
      </g>
    ))}
  </svg>;
}
