import { arm } from "./arm";
export function robotLab({ $, icon, jump, dl, reduced }) {
  const canvas = $("#model"),
    model = arm(canvas),
    intro = $(".intro"),
    title = intro.innerHTML;
  const init = () => ({
    x: -1.35,
    z: 0.43,
    h: 1.27,
    grip: 0,
    px: -1.83,
    pz: 0.62,
    py: 0,
  });
  let s = init(),
    busy = false,
    holding = false,
    mode = "idle",
    generation = 0,
    started = null,
    history = [],
    runs = [],
    shown = 0,
    misses = 0,
    moves = 0;
  const now = () =>
    started == null ? 0 : (performance.now() - started) / 1000;
  const num = (n) => n.toFixed(2);
  const floor = () => (holding ? [0.85, 1.15] : [s.px, s.pz]);
  const dist = () => Math.hypot(s.x - floor()[0], s.z - floor()[1]);
  const mm = (n) => Math.round(n * 100);
  $("#caption").innerHTML =
    '<button id="view">' + icon("rotate") + "Top view</button>";
  $("#view").onclick = () =>
    ($("#view").innerHTML =
      icon("rotate") + (model.switchView() ? "Side view" : "Top view"));
  $("#instrument").innerHTML =
    '<div class="bar"><div class="tools"><h2>Run monitor</h2><small id="status">Simulation ready</small></div><div class="tools"><button id="replay" disabled>' +
    icon("play") +
    'Replay</button><button id="reset">' +
    icon("reset") +
    'Reset</button></div></div><div id="metrics">' +
    ["Run time", "Missed grasps", "Moves", "Placement error"]
      .map(
        (x, i) =>
          "<div><small>" +
          x +
          '</small><strong id="v' +
          i +
          '">0</strong></div>',
      )
      .join("") +
    "</div>";
  $("#details").innerHTML =
    '<div class="bar"><h2>Run history</h2><button disabled id="save">' +
    icon("download") +
    'Export log</button></div><div id="runs">Completed runs will appear here.</div>';
  function status(msg) {
    $("#status").textContent = msg;
  }
  function show(elapsed = now(), error = null) {
    model.render(s);
    [
      num(elapsed) + " s",
      misses,
      moves,
      error == null ? "—" : mm(error) + " mm",
    ].forEach((a, i) => ($("#v" + i).textContent = a));
    if ($("#delta")) {
      $("#delta").textContent =
        mm(dist()) + " mm to " + (holding ? "socket" : "part");
      $("#act").textContent = holding ? "Place" : "Grasp";
      $("#align").textContent = holding ? "Align to socket" : "Align to part";
    }
  }
  function record(name) {
    history.push({ ...s, t: now(), name, misses, moves });
  }
  function animate(target, duration, token) {
    if (mode === "manual" && now() - history.at(-1).t > 0.08) record("Hold");
    let begin = performance.now(),
      from = { ...s };
    return new Promise((resolve) => {
      function tick(n) {
        if (token !== generation) return resolve(false);
        const u = Math.min(1, (n - begin) / (reduced ? 30 : duration)),
          a = u * u * (3 - 2 * u);
        for (let k in target) s[k] = from[k] + (target[k] - from[k]) * a;
        if (holding) {
          s.px = s.x;
          s.pz = s.z;
          s.py = s.h - 0.3;
        }
        show();
        if (u < 1) requestAnimationFrame(tick);
        else resolve(true);
      }
      requestAnimationFrame(tick);
    });
  }
  setInterval(() => {
    if (mode === "manual" && started != null && !busy)
      $("#v0").textContent = num(now()) + " s";
  }, 100);
  function clear() {
    generation++;
    s = init();
    mode = "idle";
    busy = holding = false;
    started = null;
    moves = misses = 0;
    history = [];
    show();
    status("Simulation ready");
    $("#replay").disabled = !runs.length;
    canvas.style.cursor = "default";
  }
  function landing() {
    intro.innerHTML = title;
    $("#start").onclick = () => enter(false);
    $("#review").onclick = () => enter(true);
  }
  $("#reset").onclick = () => {
    clear();
    landing();
  };
  function enter(auto) {
    clear();
    mode = auto ? "demo" : "manual";
    $("#replay").disabled = true;
    intro.innerHTML = `<div class="operating"><h2>${auto ? "Automatic run" : "Move the arm"}</h2><p>${auto ? "Automatic alignment, grasp and placement." : "Tap the table or use the arrow keys (10 mm per step). Use Align for assistance."}</p><div id="delta" class="mono"></div>
 <div class="pad"><button data-m="0,-1">Back</button><button data-m="-1,0">Left</button><button data-m="1,0">Right</button><button data-m="0,1">Forward</button></div>
 <div class="actions"><button id="align">Align to part</button><button class="primary" id="act">Grasp</button></div>
 <p class="hint" aria-live="polite"></p></div>`;
    if (auto) {
      $(".pad").hidden = true;
      $(".operating .actions").hidden = true;
    } else {
      canvas.style.cursor = "crosshair";
      for (const b of document.querySelectorAll("[data-m]"))
        b.onclick = () => step(...b.dataset.m.split(",").map(Number));
      $("#align").onclick = () => move(...floor(), "Guided alignment");
      $("#act").onclick = action;
    }
    status(auto ? "Guided demo" : "Manual control");
    show();
    if (auto) demo();
  }
  function prompt(msg) {
    if ($(".hint")) $(".hint").textContent = msg;
  }
  function start() {
    if (started == null) {
      started = performance.now();
      record("Start");
    }
  }
  function step(dx, dz) {
    move(s.x + dx * 0.1, s.z + dz * 0.1, "Fine adjustment");
  }
  async function move(x, z, name) {
    if (busy || !["manual", "demo"].includes(mode)) return;
    if (
      x < -2.35 ||
      x > 1.65 ||
      z < -0.58 ||
      z > 1.74 ||
      Math.hypot(x - 1.68, z + 1.06) > 4.3 ||
      Math.hypot(x - 1.68, z + 1.06) < 1.26
    ) {
      prompt("Outside the working area. Choose a point closer to the center.");
      return;
    }
    start();
    busy = true;
    prompt("");
    moves++;
    if (
      !(await animate(
        { x, z },
        Math.max(
          mode === "demo" ? 900 : 110,
          Math.hypot(x - s.x, z - s.z) * 320,
        ),
        generation,
      ))
    )
      return;
    record(name);
    busy = false;
  }
  canvas.onclick = (e) => {
    if (mode === "manual") {
      const p = model.point(e);
      if (p) move(p.x, p.z, "Table target");
    }
  };
  document.addEventListener("keydown", (e) => {
    if (mode !== "manual" || e.metaKey || e.altKey || e.ctrlKey) return;
    const d = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[e.key];
    if (d) {
      e.preventDefault();
      step(...d);
    }
  });
  async function action() {
    if (busy || !["manual", "demo"].includes(mode)) return;
    start();
    busy = true;
    prompt("");
    const token = generation;
    const grasp = !holding,
      ok = dist() <= (grasp ? 0.075 : 0.12),
      error = dist();
    const go = async (obj, d, n) => {
      if (!(await animate(obj, d, token))) return false;
      record(n);
      return true;
    };
    if (grasp && !ok) {
      misses++;
      if (!(await go({ h: 0.94 }, 300, "Offset detected"))) return;
      if (!(await go({ h: 1.27 }, 260, "Missed grasp"))) return;
      prompt(
        "Missed by " + mm(error) + " mm. Align within 7.5 mm and try again.",
      );
      busy = false;
      return;
    }
    if (!(await go({ h: grasp ? 0.3 : 0.345 }, 590, "Lower"))) return;
    if (!(await go({ grip: grasp ? 1 : 0 }, 310, grasp ? "Close" : "Release")))
      return;
    holding = grasp;
    if (holding) {
      s.px = s.x;
      s.pz = s.z;
      prompt("Part secured. Move to the outlined socket.");
    } else s.py = ok ? 0.045 : 0;
    if (!(await go({ h: 1.27 }, 610, grasp ? "Lift" : "Retract"))) return;
    busy = false;
    if (!grasp) finish(ok, error);
  }
  async function demo() {
    let token = generation;
    await move(...floor(), "Approach");
    if (token !== generation) return;
    await action();
    if (token !== generation) return;
    await move(...floor(), "Transfer");
    if (token !== generation) return;
    await action();
  }
  function finish(ok, error) {
    const result = {
      kind: mode === "demo" ? "Demo" : "Manual",
      history,
      error,
      ok,
      t: now(),
      misses,
      moves,
    };
    runs.push(result);
    shown = runs.length - 1;
    show(result.t, error);
    archive();
    summary();
  }
  function summary() {
    mode = "done";
    busy = false;
    const r = runs[shown];
    canvas.style.cursor = "default";
    $("#replay").disabled = false;
    status(r.kind + " run " + (shown + 1) + " complete");
    intro.innerHTML =
      '<div class="operating"><h2>' +
      (r.ok ? "Part seated." : "Off target.") +
      "</h2><p>Placement error: " +
      mm(r.error) +
      " mm. " +
      (r.ok
        ? "Within the 12 mm tolerance."
        : "Align over the socket before releasing.") +
      '</p><div class="actions"><button class="primary" id="again">Try again</button><button id="back">Overview</button></div></div>';
    $("#again").onclick = () => enter(false);
    $("#back").onclick = $("#reset").onclick;
  }
  function archive() {
    $("#save").disabled = false;
    const recordRow = (e) =>
      `<div class="record"><time>${num(e.t)} s</time><span>${e.name}</span><small>X ${mm(e.x)} / Z ${mm(e.z)} mm</small></div>`;
    $("#runs").innerHTML = runs
      .map((r, i) => {
        const earlier = r.history.slice(0, Math.max(0, r.history.length - 5));
        const recent = r.history.slice(-5);
        const id = "earlier-run-" + i;
        return `<details ${i === runs.length - 1 ? "open" : ""}><summary>${r.kind} run ${i + 1} · ${r.ok ? "Seated" : "Off target"} · ${num(r.t)} s</summary><button data-run="${i}">${icon("play")}Replay run ${i + 1}</button>
        <div id="${id}" hidden>${earlier.map(recordRow).join("")}</div>
        ${recent.map(recordRow).join("")}
        ${earlier.length ? `<button class="history-toggle" aria-expanded="false" aria-controls="${id}">Show all</button>` : ""}
        </details>`;
      })
      .reverse()
      .join("");
    document.querySelectorAll(".history-toggle").forEach((button) => {
      button.onclick = () => {
        const list = document.getElementById(
          button.getAttribute("aria-controls"),
        );
        list.hidden = !list.hidden;
        button.setAttribute("aria-expanded", String(!list.hidden));
        button.textContent = list.hidden ? "Show all" : "Show less";
      };
    });
    document.querySelectorAll("[data-run]").forEach(
      (b) =>
        (b.onclick = () => {
          shown = +b.dataset.run;
          replay();
        }),
    );
  }
  function replay() {
    const r = runs[shown];
    clear();
    mode = "replay";
    let token = generation;
    status("Replaying run " + (shown + 1) + (r.t > 14 ? " · accelerated" : ""));
    $("#replay").disabled = true;
    intro.innerHTML =
      '<div class="operating"><h2>Run ' +
      (shown + 1) +
      '</h2><p id="stage"></p><button id="stop">Stop replay</button></div>';
    $("#stop").onclick = $("#reset").onclick;
    jump($(".hero"));
    let begin = performance.now();
    function frame(n) {
      if (token !== generation) return;
      let elapsed = Math.min(r.t, ((n - begin) / 1000) * Math.max(1, r.t / 14)),
        idx = r.history.findIndex((e) => e.t > elapsed);
      if (idx === -1) {
        s = { ...r.history.at(-1) };
        misses = r.misses;
        moves = r.moves;
        show(r.t, r.error);
        summary();
        return;
      }
      let a = r.history[Math.max(0, idx - 1)],
        b = r.history[idx],
        f = Math.max(0, (elapsed - a.t) / (b.t - a.t || 1));
      f = f * f * (3 - 2 * f);
      for (let k of Object.keys(init())) s[k] = a[k] + (b[k] - a[k]) * f;
      misses = a.misses;
      moves = a.moves;
      $("#stage").textContent = a.name + " · " + num(elapsed) + " s";
      show(elapsed);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  $("#replay").onclick = replay;
  $("#save").onclick = () =>
    dl("robot-runs", [
      [
        "Run",
        "Mode",
        "Time (s)",
        "Action",
        "X mm",
        "Z mm",
        "Height mm",
        "Misses",
        "Moves",
        "Final error mm",
        "Outcome",
      ],
      ...runs.flatMap((r, i) =>
        r.history.map((e) => [
          i + 1,
          r.kind,
          num(e.t),
          e.name,
          mm(e.x),
          mm(e.z),
          mm(e.h),
          e.misses,
          e.moves,
          mm(r.error),
          r.ok ? "Seated" : "Off target",
        ]),
      ),
    ]);
  landing();
  clear();
}
