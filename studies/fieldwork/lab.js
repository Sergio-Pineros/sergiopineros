import { Matrix4, Euler } from "three";
function brain({ $, icon, reduced }, clock) {
  const canvas = $("#model"),
    ctx = canvas.getContext("2d"),
    cap = $("#caption");
  let raw,
    yaw = 0.48,
    pitch = 0.31,
    drag,
    dirty = true,
    stamp = -1,
    spin = !reduced,
    scale = 1,
    w,
    h;
  const matrix = new Matrix4(),
    image = document.createElement("canvas"),
    off = image.getContext("2d");
  let buf, rgba, luma;
  const palette = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let t = i / 255;
    palette[i] =
      (Math.min(255, i * 4) << 24) |
      (Math.floor(104 + 151 * Math.min(1, 2 * t)) << 16) |
      (Math.floor(83 + 172 * t ** 0.61) << 8) |
      Math.floor(42 + 213 * t ** 0.82);
  }
  new ResizeObserver(() => {
    w = canvas.width = Math.round(
      canvas.clientWidth * Math.min(devicePixelRatio, 1.65),
    );
    h = canvas.height = Math.round(
      canvas.clientHeight * Math.min(devicePixelRatio, 1.65),
    );
    scale = Math.min(w / 215, h / 185);
    image.width = w;
    image.height = h;
    buf = off.createImageData(w, h);
    rgba = new Uint32Array(buf.data.buffer);
    luma = new Uint16Array(w * h);
    dirty = true;
  }).observe(canvas);
  cap.innerHTML =
    icon("rotate") +
    'Drag to rotate <button id="home" aria-label="Reset brain view">' +
    icon("reset") +
    "</button>";
  canvas.style.cursor = "grab";
  canvas.onpointerdown = (e) => {
    spin = false;
    drag = [e.clientX, e.clientY, yaw, pitch];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    yaw = drag[2] + 0.009 * (e.clientX - drag[0]);
    pitch = Math.max(
      -1.55,
      Math.min(1.55, drag[3] + 0.008 * (e.clientY - drag[1])),
    );
    dirty = true;
  };
  canvas.onpointercancel = canvas.onpointerup = () => (drag = null);
  $("#home").onclick = () => {
    yaw = 0.48;
    pitch = 0.31;
    spin = !reduced;
    dirty = true;
  };
  fetch("/fieldwork/cortex.bin")
    .then((r) => r.arrayBuffer())
    .then((b) => (raw = new Uint8Array(b)))
    .catch(() => (cap.textContent = "Atlas unavailable. Reload to retry."));
  function draw(now) {
    requestAnimationFrame(draw);
    if (
      document.hidden ||
      !raw ||
      !w ||
      (!dirty && !spin && stamp === clock()) ||
      canvas.getBoundingClientRect().bottom < 0
    )
      return;
    if (now - (draw.last || 0) < (w > 1050 ? 75 : 48)) return;
    draw.last = now;
    dirty = false;
    stamp = clock();
    const m = matrix.makeRotationFromEuler(
      new Euler(
        pitch,
        yaw + (spin ? 0.19 * Math.sin(now * 0.00033) : 0),
        -0.075,
        "XYZ",
      ),
    ).elements;
    luma.fill(0);
    const line = stamp * 8 - 96,
      gain = Math.min(1.5, Math.pow(scale / 3.35, 1.82));
    for (let i = 0; i < raw.length; i += 7) {
      const x = 118 - raw[i + 1],
        y = raw[i + 2] - 78,
        z = raw[i] - 98;
      const u = (w * 0.5 + scale * (x * m[0] + y * m[4] + z * m[8])) | 0,
        v = (h * 0.484 - scale * (x * m[1] + y * m[5] + z * m[9])) | 0;
      if (u < 1 || v < 1 || u >= w - 1 || v >= h - 1) continue;
      const depth = x * m[2] + y * m[6] + z * m[10];
      const nx = 127 - raw[i + 4],
        ny = raw[i + 5] - 127,
        nz = raw[i + 3] - 127;
      const f = (nx * m[2] + ny * m[6] + nz * m[10]) / 125;
      const occ = raw[i + 6] / 150;
      let light =
        (0.12 + 0.88 * Math.max(0, Math.min(1, 0.26 + depth * 0.012))) *
        (0.48 + 0.52 * Math.max(0, 1 - Math.abs(f)) + 0.004 * ny - 0.002 * nx) *
        occ *
        occ;
      let pulse =
        stamp > 0 && stamp < 24 ? Math.max(0, 1 - Math.abs(x - line) / 6) : 0;
      let a = Math.max(1, (light * gain * (78 + 110 * pulse)) | 0),
        p = v * w + u;
      luma[p] += a;
      luma[p + 1] += a >> 1;
      luma[p + w] += a >> 1;
      luma[p + w + 1] += a >> 2;
    }
    for (let i = 0; i < luma.length; i++)
      rgba[i] = palette[Math.min(255, luma[i])];
    off.putImageData(buf, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(image, 0, 0);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.31;
    ctx.filter = "blur(" + Math.round(2.4 * scale) + "px)";
    ctx.drawImage(image, 0, 0);
    ctx.filter = "none";
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }
  requestAnimationFrame(draw);
}
export function lab(api) {
  const { $, icon, dl, jump } = api;
  let raf = 0,
    t = 0,
    playing = false,
    last = 0,
    events = [],
    seq = 0;
  const defs = [
    [
      4.2,
      "Blink",
      "The gaze trace pauses for 180 ms. A brief deflection appears in the frontal channel.",
    ],
    [
      10.8,
      "EEG dropout",
      "Frontal EEG is missing for 800 ms. Gaze and force continue. Flag the gap for review.",
    ],
    [
      17.6,
      "Grip release",
      "The grip force falls before the cue at 18.4 s. Check the task log before assigning a cause.",
    ],
  ];
  const fmt = (s) => "00:" + s.toFixed(2).padStart(5, "0");
  $("#instrument").innerHTML =
    `<div class="bar"><div class="tools"><h2>Session monitor</h2><small>Synthetic data</small></div><div class="tools"><button class="round" id="toggle" aria-label="Play session">${icon("play")}</button><time></time><span class="muted mono">/ 00:24</span><button id="flag">+ Mark event</button></div></div>
<div class="traces"><div class="channels">${["EEG", "Gaze", "Grip"].map((v, i) => "<span>" + v + " <small>" + ["µV", "°", "N"][i] + "</small></span>").join("")}</div>
<div class="plot"><canvas id="graph"></canvas><input aria-label="Session time, seconds" type="range" id="time" min="0" max="24" step=".01" value="0"><div class="ticks">${[0, 4, 8, 12, 16, 20, 24].map((v) => "<small>" + v + "s</small>").join("")}</div></div></div>`;
  $("#details").innerHTML =
    `<div class="bar"><h2>Event review</h2><button id="save">${icon("download")}Export log</button></div><div id="issues"></div><div id="logs"></div>`;
  const graph = $("#graph"),
    c = graph.getContext("2d"),
    range = $("#time"),
    colors = ["#97b2ff", "#71dfcc", "#f6b783"];
  const wave = (s, k) => {
    const sin = Math.sin;
    if (!k)
      return s >= 10.8 && s <= 11.6
        ? null
        : 0.22 * sin(61 * s) +
            0.11 * sin(48 * s) +
            0.1 * sin(103 * s) +
            0.14 * sin(18 * s) +
            0.09 * sin(144 * s) +
            0.75 * Math.exp(-(((s - 4.23) * 18) ** 2));
    if (k === 1)
      return s > 4.2 && s < 4.38
        ? null
        : 0.32 * Math.tanh(6 * sin(s * 1.2)) +
            0.14 * sin(2.2 * s) +
            0.03 * sin(44 * s);
    return (
      -0.53 +
      0.97 *
        (0.5 + 0.5 * Math.tanh(10 * (s - 2))) *
        (0.5 - 0.5 * Math.tanh(9 * (s - 6))) +
      1.1 *
        (0.5 + 0.5 * Math.tanh(10 * (s - 13))) *
        (0.5 - 0.5 * Math.tanh(9 * (s - 17.6))) +
      0.026 * sin(31 * s) +
      0.055 * sin(3 * s)
    );
  };
  function plot() {
    const w = graph.clientWidth,
      h = graph.clientHeight,
      d = Math.min(devicePixelRatio, 2);
    if (!w) return;
    if (
      graph.width !== Math.round(w * d) ||
      graph.height !== Math.round(h * d)
    ) {
      graph.width = Math.round(w * d);
      graph.height = Math.round(h * d);
    }
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, w, h);
    c.fillStyle = "#ffffff10";
    for (let i = 0; i < 25; i++)
      c.fillRect((i * w) / 24, 0, i % 4 ? 0.5 : 1, h);
    colors.forEach((col, k) => {
      let y = (h * (k + 0.5)) / 3;
      c.fillStyle = "#ffffff13";
      c.fillRect(0, y, w, 1);
      c.strokeStyle = col;
      c.lineWidth = 1.35;
      c.beginPath();
      let gap = true;
      for (let i = 0; i <= 2400; i++) {
        let a = wave(i / 100, k);
        if (a == null) {
          gap = true;
          continue;
        }
        c[gap ? "moveTo" : "lineTo"]((w * i) / 2400, y - a * h * 0.128);
        gap = false;
      }
      c.stroke();
    });
    for (let [s] of defs) {
      let x = (w * s) / 24;
      c.fillStyle = "#ffd49924";
      c.fillRect(x, 0, Math.max(3, (w * (s === 10.8 ? 0.8 : 0.2)) / 24), h);
      c.fillStyle = "#ffd499";
      c.fillRect(x - 2, 0, 5, 5);
    }
    c.fillStyle = "#f6b783";
    c.fillRect((w * 18.4) / 24, (h * 2) / 3, 1.5, h / 3);
    for (let e of events) {
      c.fillStyle = "#b7c2ff";
      c.fillRect((w * e.t) / 24 - 2, 0, 4, h);
    }
    c.fillStyle = "#b4c9ff0b";
    c.fillRect(0, 0, (w * t) / 24, h);
    c.fillStyle = "white";
    c.fillRect(Math.min(w - 2, (w * t) / 24), 0, 2, h);
    $("time").textContent = fmt(t);
    range.value = t;
  }
  function sync() {
    let label = playing
      ? "Pause session"
      : t >= 24
        ? "Replay session"
        : "Play session";
    $("#start").innerHTML = icon(playing ? "pause" : "play") + label;
    $("#toggle").innerHTML = icon(playing ? "pause" : "play");
    $("#toggle").setAttribute("aria-label", label);
  }
  function frame(n) {
    if (!playing) return;
    t = Math.min(24, t + (n - last) / 1000);
    last = n;
    plot();
    if (t === 24) {
      playing = false;
      sync();
    } else raf = requestAnimationFrame(frame);
  }
  function seek(v) {
    playing = false;
    t = v;
    sync();
    plot();
  }
  $("#start").onclick = $("#toggle").onclick = () => {
    cancelAnimationFrame(raf);
    if (t >= 24) t = 0;
    playing = !playing;
    sync();
    last = performance.now();
    if (playing) raf = requestAnimationFrame(frame);
    if (innerWidth < 761) jump($("#instrument"));
  };
  range.oninput = () => seek(+range.value);
  $("#review").onclick = () => {
    $("#issues button").click();
  };
  const cue = document.createElement("p");
  cue.className = "cue";
  cue.textContent = "Task cue at 18.40 s · Release grip";
  $("#issues").before(cue);
  $("#issues").innerHTML = defs
    .map(
      ([s, n, d]) =>
        '<button class="issue"><time>' +
        fmt(s) +
        "</time><strong>" +
        n +
        "</strong><span>" +
        d +
        "</span></button>",
    )
    .join("");
  document.querySelectorAll(".issue").forEach(
    (b, i) =>
      (b.onclick = () => {
        seek(defs[i][0]);
        document
          .querySelectorAll(".issue")
          .forEach((el) => el.classList.toggle("selected", el === b));
        jump($("#instrument"));
      }),
  );
  $("#flag").onclick = () => {
    seek(t);
    let entry = { t, note: "", id: ++seq };
    events.push(entry);
    let row = document.createElement("div");
    row.className = "log";
    row.innerHTML =
      "<time>" +
      fmt(t) +
      '</time><input type="text" maxlength="300" placeholder="What did you observe?" aria-label="Observation at ' +
      fmt(t) +
      '"><button aria-label="Delete observation">' +
      icon("close") +
      "</button>";
    $("#logs").prepend(row);
    let inp = row.querySelector("input");
    inp.oninput = () => (entry.note = inp.value);
    row.querySelector("button").onclick = () => {
      events = events.filter((x) => x !== entry);
      row.remove();
      plot();
    };
    inp.focus();
    plot();
  };
  $("#save").onclick = () =>
    dl("session-review", [
      ["Time (s)", "Event", "Observation"],
      ...[
        ...defs,
        ...events.map((x) => [
          x.t.toFixed(2),
          "Operator note",
          /^[=+@-]/.test(x.note) ? "'" + x.note : x.note,
        ]),
      ].sort((a, b) => a[0] - b[0]),
    ]);
  new ResizeObserver(plot).observe(graph);
  brain(api, () => t);
}
