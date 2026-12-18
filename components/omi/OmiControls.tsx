import { Check } from "lucide-react";
import { useEffect, useId, useRef, useState, type PointerEvent } from "react";

const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n));

// Cancel horizontal kinetic scrolling before the browser can swallow the next tap.
// Leave vertical gestures to the scroll view, including gestures over a control.
function useHorizontalDrag() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let x = 0,
      y = 0;
    function start(event: TouchEvent) {
      x = event.touches[0].clientX;
      y = event.touches[0].clientY;
    }
    function move(event: TouchEvent) {
      if (!event.cancelable || event.touches.length !== 1) return;
      const dx = Math.abs(event.touches[0].clientX - x);
      if (dx > 4 && dx > Math.abs(event.touches[0].clientY - y))
        event.preventDefault();
    }
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
    };
  }, []);
  return ref;
}

// Keep the native buttons for taps and keyboard input. A horizontal drag
// previews the selection before committing it on release.
export function Segments({
  label,
  items,
  index,
  select,
  optional = false,
}: {
  label: string;
  items: string[];
  index: number;
  select: (n: number) => void;
  optional?: boolean;
}) {
  const ref = useHorizontalDrag();
  const start = useRef<number | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const active = preview ?? index;
  function drag(e: PointerEvent<HTMLDivElement>) {
    if (
      start.current === null ||
      !e.isPrimary ||
      (Math.abs(start.current - e.clientX) < 5 && preview === null)
    )
      return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const box = e.currentTarget.getBoundingClientRect();
    setPreview(
      clamp(
        Math.floor(((e.clientX - box.left) * items.length) / box.width),
        items.length - 1,
      ),
    );
  }
  function clear() {
    start.current = null;
    setPreview(null);
  }
  return (
    <div
      ref={ref}
      className="omi-segments glass"
      role="group"
      aria-label={label}
      onPointerDown={(e) => {
        if (e.isPrimary && e.button === 0) start.current = e.clientX;
      }}
      onPointerMove={drag}
      onPointerCancel={clear}
      onPointerUp={() => {
        if (preview !== null) select(preview);
        clear();
      }}
    >
      {active >= 0 && (
        <i
          aria-hidden
          style={{
            width: 100 / items.length + "%",
            transform: "translateX(" + active * 100 + "%)",
          }}
        />
      )}
      {items.map((item, i) => (
        <button
          type="button"
          key={item}
          aria-pressed={index === i}
          data-active={active === i}
          onClick={() => select(optional && index === i ? -1 : i)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

export function ReportTimeline({
  year,
  setYear,
  prior,
  current,
  unit,
}: {
  year: number;
  setYear: (year: number) => void;
  prior: number;
  current: number;
  unit: string;
}) {
  const id = useId();
  const latest = year === 2026;
  // Only two samples exist. Snap to real reports and never interpolate readings.
  const end = 24 + Math.round(((prior - current) / prior) * 155);
  const path = "M16 24 L284 " + end;
  return (
    <div className="report-timeline">
      <svg viewBox="0 0 300 116" aria-hidden>
        <defs>
          <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".22" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[24, 50, 76].map((y) => (
          <path
            key={y}
            d={"M16 " + y + "h268"}
            stroke="currentColor"
            strokeOpacity=".14"
            strokeDasharray="2 4"
          />
        ))}
        <path d={path + " V100 H16 Z"} fill={"url(#" + id + ")"} />
        <path
          d={path}
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {[16, 284].map((x, i) => {
          const active = Number(latest) === i,
            y = i ? end : 24;
          return (
            <g key={x}>
              <path
                d={"M" + x + " " + y + "V106"}
                stroke="currentColor"
                opacity={active ? 1 : 0.35}
                strokeDasharray="2 3"
              />
              <circle
                cx={x}
                cy={y}
                r={active ? 15 : 0}
                opacity=".13"
                fill="currentColor"
              />
              <circle
                cx={x}
                cy={y}
                r={active ? 8 : 5}
                fill="white"
                stroke="currentColor"
                strokeWidth={active ? 4 : 2}
              />
            </g>
          );
        })}
        {Array.from({ length: 41 }, (_, i) => (
          <path
            key={i}
            d={"M" + (16 + i * 6.7) + " 111v-" + (i % 5 ? 5 : 11)}
            stroke="currentColor"
            strokeWidth="1.4"
            opacity={i === (latest ? 40 : 0) ? 1 : 0.3}
          />
        ))}
      </svg>
      <div aria-hidden>
        <span data-active={!latest}>Dec 2025</span>
        <span>Slide to compare</span>
        <span data-active={latest}>Dec 2026</span>
      </div>
      <input
        type="range"
        aria-label="Report date"
        min={2025}
        max={2026}
        step={1}
        value={year}
        aria-valuetext={`December ${year}, ${latest ? current : prior} ${unit}`}
        onChange={(e) => setYear(+e.target.value)}
      />
    </div>
  );
}

export function PlayRuler({
  minutes,
  change,
}: {
  minutes?: number;
  change: (n: number) => void;
}) {
  const ref = useHorizontalDrag();
  const gesture = useRef<{ x: number; value: number } | null>(null);
  const value = minutes ?? 0;
  function move(e: PointerEvent<HTMLDivElement>, release = false) {
    const origin = gesture.current;
    if (!origin || !e.isPrimary) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = origin.x - e.clientX;
    if (Math.abs(dx) < 3 && !release) return;
    const offset =
      release && Math.abs(dx) < 3 && value === origin.value
        ? e.clientX - rect.left - rect.width / 2
        : dx;
    change(clamp(origin.value + Math.round((offset * 40) / rect.width), 180));
  }
  return (
    <div className="playtime">
      <div>
        Playtime today{" "}
        <strong>
          <span key={minutes}>
            {minutes === undefined ? "—" : "~" + minutes}
          </span>{" "}
          min
        </strong>
      </div>
      <div
        ref={ref}
        className="time-ruler"
        role="slider"
        tabIndex={0}
        aria-label="Minutes of play today"
        aria-valuemin={0}
        aria-valuemax={180}
        aria-valuenow={value}
        aria-valuetext={
          minutes === undefined ? "Not recorded" : "About " + value + " minutes"
        }
        onKeyDown={(e) => {
          const keys: Record<string, number> = {
            Home: 0,
            End: 180,
            ArrowLeft: value - 1,
            ArrowDown: value - 1,
            ArrowUp: value + 1,
            ArrowRight: value + 1,
            PageUp: value + 10,
            PageDown: value - 10,
          };
          if (Object.hasOwn(keys, e.key)) {
            e.preventDefault();
            change(clamp(keys[e.key], 180));
          }
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          gesture.current = { x: e.clientX, value };
        }}
        onPointerMove={(e) => move(e)}
        onPointerUp={(e) => {
          move(e, true);
          gesture.current = null;
        }}
        onPointerCancel={() => {
          gesture.current = null;
        }}
      >
        <div
          aria-hidden
          style={{ transform: `translateX(${50 - value * 2.5}%)` }}
        >
          {Array.from({ length: 181 }, (_, i) => (
            <i key={i} style={{ left: i * 2.5 + "%" }}>
              {i % 10 === 0 && <span>{i}</span>}
            </i>
          ))}
        </div>
      </div>
      <small role="status">
        {minutes === undefined ? (
          "Drag to log minutes"
        ) : (
          <>
            <Check
              aria-hidden="true"
              size="1em"
              style={{ verticalAlign: "-0.15em" }}
            />{" "}
            Saved on this device
          </>
        )}
      </small>
    </div>
  );
}
