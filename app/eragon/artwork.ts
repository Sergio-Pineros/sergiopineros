import campaign from "./campaign.json";
const { channels, plates } = campaign;

export const frames = [
  { title: "Before", accent: "you ask.", art: 1, stamp: "PROACTIVE AGENTS" },
  { title: "Your call", accent: "is at nine.", art: 0, stamp: "8:30 AM" },
  { title: "You owe Maya", accent: "a start date.", art: 1, stamp: "8:42 AM" },
  { title: "Your brief", accent: "is ready.", art: 2, stamp: "8:55 AM" },
];
export type Frame = (typeof frames)[number];

const cache = new Map<string, Promise<HTMLImageElement>>();
function loadImage(file: string) {
  const url = "/eragon/" + file;
  if (!cache.has(url)) {
    const img = new Image();
    img.src = url;
    cache.set(
      url,
      img
        .decode()
        .then(() => img)
        .catch((e) => {
          cache.delete(url);
          throw e;
        }),
    );
  }
  return cache.get(url)!;
}
export async function draw(frame: Frame, channel: (typeof channels)[number]) {
  const { w, h } = channel;
  const [art, logo] = await Promise.all([
    loadImage(plates[frame.art].id + ".webp"),
    loadImage("wordmark.png"),
    ...["100px ErSerif", "italic 100px ErSerif", "32px ErMono"].map((f) =>
      document.fonts.load(f),
    ),
  ]);
  const page = document.createElement("canvas");
  page.width = w;
  page.height = h;
  const ctx = page.getContext("2d")!;
  const documentPost =
    channel.name === "LinkedIn" || channel.name === "Instagram";
  const wide = w > h,
    tall = h / w > 1.5,
    street = w / h > 2;
  const pad = wide ? w * 0.052 : w * 0.072;
  const mid = wide ? pad : w / 2;
  const logoW = wide ? w * 0.139 : w * 0.23;
  const logoY = wide ? h * 0.105 : tall ? h * 0.135 : pad * 0.84;
  ctx.fillStyle = "#f7f6f2";
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(
    logo,
    wide ? pad : (w - logoW) / 2,
    logoY,
    logoW,
    (logoW * logo.height) / logo.width,
  );
  const artW = wide
    ? w * (street ? 0.496 : 0.52)
    : documentPost
      ? w * 0.76
      : Math.min(w * 0.905, h * 0.64);
  const artY = wide
    ? (h - (artW * 2) / 3) / 2
    : h * (tall ? 0.592 : documentPost ? 0.582 : 0.627) - artW / 3;
  ctx.globalCompositeOperation = "darken";
  ctx.drawImage(
    art,
    wide ? w * 0.962 - artW : (w - artW) / 2,
    artY,
    artW,
    (artW * 2) / 3,
  );
  ctx.globalCompositeOperation = "source-over";
  ctx.textAlign = wide ? "left" : "center";
  const lines = [frame.title, frame.accent];
  let size = wide
    ? Math.min(0.118 * w, 0.283 * h)
    : Math.min(w * 0.165, h * 0.135);
  const width = wide ? w * 0.38 : w * 0.86;
  lines.forEach((line, i) => {
    ctx.font = (i ? "italic " : "") + "100px ErSerif";
    size = Math.min(size, (width * 100) / (ctx.measureText(line).width || 1));
  });
  const y = wide ? h * 0.512 : h * (tall ? 0.289 : 0.243);
  lines.forEach((line, i) => {
    ctx.font = (i ? "italic " : "") + size + "px ErSerif";
    ctx.fillStyle = i ? "#244ccb" : "#18243b";
    ctx.fillText(line, mid, y + size * (i * 0.94 - 0.12));
  });
  if (documentPost) {
    const notes = [
      ["How an Eragon agent prepares you", "for a customer call."],
      [
        "A calendar invite starts the work.",
        "Eragon checks your last call with Maya.",
      ],
      [
        "You promised to confirm Friday’s pilot.",
        "Engineering needs another day.",
      ],
      [
        "Eragon flags the delay. You have five",
        "minutes to check before you commit.",
      ],
    ];
    await document.fonts.load("40px ErSans");
    ctx.font = w * 0.034 + "px ErSans";
    ctx.fillStyle = "#18243b";
    const note =
      notes[
        Math.max(
          0,
          frames.findIndex((f) => f.stamp === frame.stamp),
        )
      ];
    note.forEach((line, i) =>
      ctx.fillText(line, mid, h * (0.834 + i * 0.037), w * 0.88),
    );
  }
  ctx.fillStyle = "#244ccb";
  ctx.font = (wide ? w * 0.015 : w * 0.024) + "px ErMono";
  ctx.fillText(
    frame.stamp + "   /   ERAGON.AI",
    mid,
    h * (wide ? 0.905 : tall ? 0.843 : 0.942),
  );
  return page;
}

// Each exported PDF page keeps the selected social aspect ratio. Images are
// encoded locally, so edits and drafts never go to a third-party service.
export function pdf(canvases: HTMLCanvasElement[]) {
  const chunks: BlobPart[] = [];
  const offsets: number[] = [0];
  let bytes = 0;
  function push(data: string | Uint8Array) {
    const part =
      typeof data === "string" ? new TextEncoder().encode(data) : data;
    chunks.push(new Uint8Array(part).buffer);
    bytes += part.length;
  }
  function start(id: number) {
    offsets[id] = bytes;
    push(id + " 0 obj\n");
  }
  push("%PDF-1.4\n");
  start(1);
  push("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  start(2);
  push(
    "<< /Type /Pages /Count " +
      canvases.length +
      " /Kids [" +
      canvases.map((_, i) => i * 3 + 3 + " 0 R").join(" ") +
      "] >>\nendobj\n",
  );
  canvases.forEach((canvas, i) => {
    const w = canvas.width,
      h = canvas.height,
      n = 3 + i * 3;
    const data = Uint8Array.from(
      atob(canvas.toDataURL("image/jpeg", 0.96).split(",")[1]),
      (c) => c.charCodeAt(0),
    );
    const ops = "q " + w + " 0 0 " + h + " 0 0 cm /Art Do Q\n";
    start(n);
    push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Art ${n + 1} 0 R >> >> /Contents ${n + 2} 0 R >>\nendobj\n`,
    );
    start(n + 1);
    push(
      `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${data.length} >>\nstream\n`,
    );
    push(data);
    push("\nendstream\nendobj\n");
    start(n + 2);
    push(
      "<< /Length " +
        ops.length +
        " >>\nstream\n" +
        ops +
        "endstream\nendobj\n",
    );
  });
  const xref = bytes;
  push("xref\n0 " + offsets.length + "\n0000000000 65535 f \n");
  offsets
    .slice(1)
    .forEach((o) => push(String(o).padStart(10, "0") + " 00000 n \n"));
  push(
    "trailer\n<< /Size " +
      offsets.length +
      " /Root 1 0 R >>\nstartxref\n" +
      xref +
      "\n%%EOF\n",
  );
  return new Blob(chunks, { type: "application/pdf" });
}
export function save(file: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
