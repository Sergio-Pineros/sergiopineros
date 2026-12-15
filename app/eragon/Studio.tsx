"use client";
import { useEffect, useRef, useState } from "react";
import { draw, frames, pdf, save, type Frame } from "./artwork";
import campaign from "./campaign.json";
import { ArrowDown, Copy, RotateCcw } from "lucide-react";
const { channels, plates } = campaign;

function Proof({ frame, channel }: { frame: Frame; channel: number }) {
  const el = useRef<HTMLCanvasElement>(null);
  const [fail, setFail] = useState(false);
  useEffect(() => {
    let current = true;
    draw(frame, channels[channel])
      .then((page) => {
        if (!current || !el.current) return;
        el.current.width = page.width;
        el.current.height = page.height;
        el.current.getContext("2d")!.drawImage(page, 0, 0);
        setFail(false);
      })
      .catch(() => {
        if (current) setFail(true);
      });
    return () => {
      current = false;
    };
  }, [frame, channel]);
  return (
    <>
      {fail && <p>Couldn’t load the artwork. Please reload this page.</p>}
      <canvas
        ref={el}
        aria-label={
          frame.title + " " + frame.accent + " " + plates[frame.art].alt
        }
        role="img"
      />
    </>
  );
}

export function Street() {
  const [face, setFace] = useState(0);
  return (
    <figure className="er-street">
      <div className="er-scene">
        <div className="er-sign">
          <Proof frame={frames[face]} channel={channels.length - 1} />
        </div>
      </div>
      <figcaption className="er-row">
        <span>San Francisco · Transit concept</span>
        <div className="er-tabs">
          {["Campaign", "8:30", "8:42", "8:55"].map((name, i) => (
            <button
              key={name}
              aria-pressed={i === face}
              onClick={() => setFace(i)}
            >
              {name}
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}
function CopyBlock({ label, text }: { label: string; text: string }) {
  const [status, set] = useState("Copy");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      set("Copied");
    } catch {
      set("Select text to copy");
    }
    setTimeout(() => set("Copy"), 2400);
  }
  return (
    <div className="er-copy">
      <div className="er-row">
        <span className="er-mono">{label}</span>
        <button onClick={copy}>
          <Copy size={15} />
          {status}
        </button>
      </div>
      <p>{text}</p>
    </div>
  );
}
export default function Studio() {
  const [idx, choose] = useState(0);
  const [active, show] = useState(0);
  const [drafts, update] = useState<Record<number, Frame[]>>({});
  const [status, setStatus] = useState("");
  const channel = channels[idx],
    set = drafts[idx] || frames,
    frame = set[active];
  function edit(values: Partial<Frame>) {
    update({
      ...drafts,
      [idx]: set.map((f, i) => (i === active ? { ...f, ...values } : f)),
    });
  }
  async function download(kind: "png" | "pdf" | "all") {
    const items = kind === "all" ? set : [frame];
    setStatus("Preparing…");
    try {
      const pages = await Promise.all(items.map((f) => draw(f, channel)));
      const name =
        "Eragon-" + channel.name + "-" + (kind === "all" ? "set" : active + 1);
      if (kind === "png") {
        const png = await new Promise<Blob>((resolve, reject) =>
          pages[0].toBlob((b) => (b ? resolve(b) : reject())),
        );
        save(png, name + ".png");
      } else save(pdf(pages), name + ".pdf");
      setStatus("");
    } catch {
      setStatus("Export failed. Try again.");
    }
  }
  const busy = status === "Preparing…";
  return (
    <section id="studio" className="er-section">
      <div className="er-heading">
        <div>
          <span className="er-mono">03 / Templates</span>
          <h2>
            Social <em>studio.</em>
          </h2>
        </div>
        <p>
          I wrote a document post for <a href={channels[0].url}>LinkedIn</a> and
          a four-part thread for <a href={channels[1].url}>X</a>. The other
          formats extend the campaign to new placements.
        </p>
      </div>
      <div className="er-tabs er-networks">
        {channels.map((c, i) => (
          <button
            key={c.name}
            aria-pressed={idx === i}
            onClick={() => {
              choose(i);
              show(0);
            }}
          >
            {c.name}
          </button>
        ))}
      </div>
      <div className="er-work">
        <div className="er-proof">
          <div className="er-board">
            <Proof frame={frame} channel={idx} />
          </div>
          <div className="er-row">
            <span className="er-mono">
              {channel.format} / {channel.w} × {channel.h}
            </span>
            <div className="er-tabs">
              {frames.map((_, i) => (
                <button
                  key={i}
                  aria-label={"Frame " + (i + 1)}
                  aria-pressed={i === active}
                  onClick={() => show(i)}
                >
                  0{i + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="er-fields">
          <div className="er-row">
            <h3>{channel.name}</h3>
            <button onClick={() => edit(frames[active])}>
              <RotateCcw size={15} />
              Reset frame
            </button>
          </div>
          <label>
            Headline
            <input
              maxLength={28}
              value={frame.title}
              onChange={(e) => edit({ title: e.target.value })}
            />
          </label>
          <label>
            Italic line
            <input
              maxLength={28}
              value={frame.accent}
              onChange={(e) => edit({ accent: e.target.value })}
            />
          </label>
          <label>
            Illustration
            <select
              value={frame.art}
              onChange={(e) => edit({ art: Number(e.target.value) })}
            >
              {plates.map((plate, i) => (
                <option key={i} value={i}>
                  {plate.title}
                </option>
              ))}
            </select>
          </label>
          <div className="er-buttons">
            <button
              className="er-blue"
              disabled={busy}
              onClick={() => download("all")}
            >
              All 4 as PDF <ArrowDown size={17} />
            </button>
            <button
              className="er-link"
              disabled={busy}
              onClick={() => download("pdf")}
            >
              Frame PDF
            </button>
            <button
              className="er-link"
              disabled={busy}
              onClick={() => download("png")}
            >
              PNG
            </button>
          </div>
          <div className="er-status" role="status">
            {status || "Edits stay in this tab until you refresh."}
          </div>
        </div>
      </div>
      <details className="er-post" key={idx} open={idx < 2}>
        <summary>
          {channel.name}{" "}
          {idx === 1 ? "thread" : idx === 8 ? "placement notes" : "copy"}
        </summary>
        {channel.copy.map((text, i) => (
          <CopyBlock
            key={text}
            label={
              idx === 1
                ? "Post 0" + (i + 1)
                : idx === 0 && i
                  ? "First comment"
                  : idx === 5
                    ? i
                      ? "Description"
                      : "Title"
                    : idx === 8
                      ? "Transit"
                      : i
                        ? "Link"
                        : "Caption"
            }
            text={text}
          />
        ))}
      </details>
    </section>
  );
}
