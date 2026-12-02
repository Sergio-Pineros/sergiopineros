// Cardboard Orbit, an interactive storyboard study for OpenArt.
const imageRoot = "/openart/images/";
const scenes = [
  { name: "The build", file: "scene-kitchen.webp", alt: "Linn tapes a fin onto a cardboard rocket at the kitchen table.", note: "Stay on Linn’s hands as she tapes the last fin in place." },
  { name: "The wait", file: "scene-backyard.webp", alt: "In the backyard, Linn waits beside the rocket while her neighbor looks over his newspaper.", note: "Hold on the neighbor as he lowers his newspaper." },
  { name: "Liftoff", file: "scene-launch.webp", alt: "Linn throws up her arms as the rocket leaves the ground.", note: "Let the rocket leave the frame before cutting away." }
];
const looks = {
  sun: { name: "Sunprint", filter: "sepia(.13) saturate(1.19) contrast(1.04)" },
  dusk: { name: "Blue hour", filter: "url(#blue-hour)" },
  silver: { name: "Silver", filter: "grayscale(1) contrast(1.2)" }
};
const cast = {
  linn: { name: "Linn", file: "cast-girl-face.webp" },
  neighbor: { name: "Neighbor", file: "cast-neighbor.webp" }
};
const decisions = {
  first: ["Why start with the image?", "A model name tells me very little about the picture I’ll get. I’d let creators compare a look on their own frame before asking them to learn the settings.", "What I’d test", "Can a first-time creator pick a look they like and carry it into the next shot without opening a settings panel?"],
  frame: ["Why review the cut first?", "Another second of silence can change the whole joke. I’d let the creator hear that beat in their head, preview it, and see the cost before approving the plan.", "What I’d test", "Can someone shorten the wait, predict the new estimate, and tell when their approval needs to be renewed?"],
  cast: ["Why lock a reference?", "A creator might want a new camera angle and the exact same Linn. The reference belongs on the shot list, where its scope is visible and reversible.", "What I’d test", "Ask someone to feature the neighbor in one shot. Can they predict which other shots will change before they touch the lock?"]
};
const tabs = [...document.querySelectorAll("[data-tab]")];
const viewer = document.querySelector("#viewer");
const transport = document.querySelector("#transport");
const inspector = document.querySelector("#inspector");
const strip = document.querySelector("#strip");
const notes = document.querySelector("#notes");
const announce = message => { document.querySelector("#announcement").textContent = message; };
const fromHash = () => tabs.find(tab => "#" + tab.dataset.tab === location.hash)?.dataset.tab || "first";
const state = {
  tab: fromHash(), scene: 0, look: "sun", cut: 30,
  notes: scenes.map(scene => scene.note), seconds: [3, 4, 3],
  cast: ["linn", "linn", "linn"], locked: true, approved: false, playing: false
};
let timer;
const duration = () => state.seconds.reduce((a, b) => a + b, 0);
const clock = seconds => "0:" + String(seconds).padStart(2, "0");
const el = (tag, props = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else if (key === "className") node.className = value;
    else node.setAttribute(key, String(value));
  }
  node.append(...children);
  return node;
};
const photo = (file, alt, cls = "") => el("img", { src: imageRoot + file, alt, className: cls, draggable: false });
const button = (label, cls, action, props = {}) => el("button", { type: "button", className: cls, onclick: action, ...props }, label);
const field = (label, control) => el("div", { className: "group" },
  el("label", { className: "field-label", for: control.id }, label), control);
const choices = (title, children) => el("fieldset", { className: "group" },
  el("legend", {}, title), el("div", { className: "choices" }, ...children));
const focusControl = id => document.getElementById(id)?.focus({ preventScroll: true });
const newFrame = () => {
  const scene = scenes[state.scene];
  return photo(scene.file, scene.alt, "picture");
};

// Horizontal before/after composition adapted from Dice UI’s MIT Compare Slider
// on 21st.dev: https://docs.21st.dev/@diceui/components/compare-slider
// The native range supplies touch and keyboard handling. See diceui-license.txt.
function drawViewer() {
  const image = newFrame();
  const graded = newFrame();
  graded.style.filter = looks[state.look].filter;
  if (state.tab === "first" && !state.playing) {
    image.style.filter = "saturate(.44) contrast(.92)";
    graded.alt = "";
    graded.classList.add("compare-cut");
    const slider = el("input", { className: "compare-input", type: "range", min: 0, max: 100,
      value: state.cut, "aria-label": "Compare workprint and " + looks[state.look].name });
    const update = () => {
      state.cut = Number(slider.value);
      viewer.style.setProperty("--cut", state.cut + "%");
      slider.setAttribute("aria-valuetext", state.cut + "% workprint");
    };
    slider.addEventListener("input", update);
    update();
    viewer.replaceChildren(image, graded, el("span", { className: "compare-line", "aria-hidden": true }),
      el("span", { className: "stamp" }, "Workprint"), el("span", { className: "stamp right" }, looks[state.look].name), slider);
  } else {
    viewer.replaceChildren(graded);
    if (state.playing && state.notes[state.scene].trim()) {
      viewer.append(el("div", { className: "direction-caption" }, state.notes[state.scene]));
    }
    if (state.tab === "cast" && !state.playing) {
      const character = cast[state.cast[state.scene]];
      viewer.append(el("div", { className: "picture-credit" }, photo(character.file, ""), "Reference · " + character.name));
    }
  }
}
function stopPlayback() {
  clearTimeout(timer);
  state.playing = false;
}
function playStep() {
  draw();
  timer = setTimeout(() => {
    if (state.scene < scenes.length - 1) { state.scene++; playStep(); }
    else { stopPlayback(); draw(); announce("End of rough cut."); }
  }, state.seconds[state.scene] * 1000);
}
function togglePlay() {
  if (state.playing) { stopPlayback(); draw(); }
  else { state.playing = true; state.scene = 0; playStep(); }
  focusControl("screen-cut");
}
function drawTransport() {
  const play = button(state.playing ? "Stop rough cut" : "Play rough cut", "play", togglePlay, { id: "screen-cut" });
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 20 20");
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = state.playing ? '<path d="M5 5h10v10H5z"/>' : '<path d="m5 3 11 7-11 7z"/>';
  play.prepend(icon);
  transport.replaceChildren(play, el("span", { className: "readout" }, scenes[state.scene].name + " · " + clock(duration()) + " cut"));
}
function drawStrip() {
  strip.replaceChildren(...scenes.map((scene, index) => {
    const detail = state.tab === "cast" ? cast[state.cast[index]].name : state.seconds[index] + " sec";
    const clip = button("", "shot", () => {
      stopPlayback(); state.scene = index; draw(); focusControl("shot-" + index);
    }, { id: "shot-" + index, "aria-pressed": index === state.scene, "aria-label": scene.name + ", " + detail });
    clip.append(photo(scene.file, ""), el("span", {}, el("strong", {}, scene.name), el("small", {}, detail)));
    return clip;
  }));
}
function changeTab(id, moveFocus = false, scroll = false) {
  stopPlayback();
  state.tab = id;
  history.replaceState(null, "", "#" + id);
  draw();
  if (moveFocus) focusControl("tab-" + id);
  if (scroll) document.querySelector("#studies").scrollIntoView({ block: "start" });
}
function firstPanel() {
  const buttons = Object.entries(looks).map(([id, look]) => {
    const next = button(look.name, "choice", () => {
      stopPlayback(); state.look = id; state.approved = false; draw(); focusControl("look-" + id);
    }, { id: "look-" + id, "aria-pressed": state.look === id });
    next.prepend(el("span", { className: "swatch " + id, "aria-hidden": true }));
    return next;
  });
  return [
    el("h2", {}, "Find the look."), el("p", { className: "help" }, "Drag across the frame to compare the workprint with your grade."),
    choices("Film look", buttons),
    el("p", { className: "footnote" }, "The grade carries across all three scenes."),
    button("Take this look to the shot plan", "primary", () => changeTab("frame", true, true))
  ];
}
function planPanel() {
  const edit = el("textarea", { id: "direction", className: "control", rows: 2, maxlength: 220 });
  edit.value = state.notes[state.scene];
  edit.addEventListener("input", () => {
    state.notes[state.scene] = edit.value; state.approved = false; updateApproval();
  });
  const length = el("select", { id: "shot-length", className: "control" },
    ...[1, 2, 3, 4, 5, 6, 7, 8].map(sec => el("option", { value: sec }, sec + (sec === 1 ? " second" : " seconds"))));
  length.value = state.seconds[state.scene];
  length.addEventListener("change", () => {
    stopPlayback(); state.seconds[state.scene] = Number(length.value); state.approved = false; draw(); focusControl("shot-length");
    announce("Cut updated to " + duration() + " seconds.");
  });
  return [
    el("h2", {}, "Shape the cut."), el("p", { className: "help" }, "Review the proposed storyboard. Pick a scene to change its direction or timing."),
    field("Direction · " + scenes[state.scene].name, edit), field("Shot duration", length),
    el("div", { className: "summary" }, el("span", {}, "Example estimate"), el("strong", {}, duration() * 2 + " credits")),
    button("", "primary", () => {
      state.approved = true; updateApproval(); announce("Shot plan approved. No credits spent.");
    }, { id: "approve" }),
    button("Open cast lock", "aux", () => changeTab("cast", true, true))
  ];
}
function updateApproval() {
  const approve = document.querySelector("#approve");
  if (!approve) return;
  approve.textContent = state.approved ? "Plan approved" : "Approve shot plan";
  approve.disabled = state.approved;
}
function castPanel() {
  const buttons = Object.entries(cast).map(([id, character]) => {
    const pick = button(character.name, "choice", () => {
      stopPlayback();
      if (state.locked) state.cast.fill(id); else state.cast[state.scene] = id;
      state.approved = false; draw(); focusControl("cast-" + id);
      announce(character.name + (state.locked ? " assigned across all scenes." : " assigned to " + scenes[state.scene].name));
    }, { id: "cast-" + id, "aria-pressed": state.cast[state.scene] === id });
    pick.prepend(photo(character.file, "", "reference"));
    return pick;
  });
  const lock = button("Link all scenes", "switch", () => {
    stopPlayback(); state.locked = !state.locked;
    if (state.locked) state.cast.fill(state.cast[state.scene]);
    state.approved = false; draw(); focusControl("link-cast");
    announce(state.locked ? "All scenes now share the selected reference." : "Each scene can have its own reference.");
  }, { role: "switch", "aria-checked": state.locked, id: "link-cast", "aria-describedby": "scope" });
  lock.append(el("span", { className: "knob", "aria-hidden": true }));
  return [el("h2", {}, "Keep the cast."), el("p", { className: "help" }, "Choose the character reference the next render should follow."),
    lock, el("p", { className: "footnote", id: "scope" }, state.locked ? "One reference applies to all three scenes." : "Your choice applies only to " + scenes[state.scene].name + ". Linking again copies this reference to every scene."),
    choices("Character reference", buttons),
    button("Review the shot plan", "primary", () => changeTab("frame", true, true))];
}
function draw() {
  for (const tab of tabs) {
    const active = tab.dataset.tab === state.tab;
    tab.setAttribute("aria-selected", active);
    tab.tabIndex = active ? 0 : -1;
  }
  document.getElementById("panel").setAttribute("aria-labelledby", "tab-" + state.tab);
  drawViewer(); drawTransport(); drawStrip();
  inspector.replaceChildren(...({ first: firstPanel, frame: planPanel, cast: castPanel }[state.tab]()));
  updateApproval();
  const [heading, decision, test, question] = decisions[state.tab];
  notes.replaceChildren(el("div", {}, el("h3", {}, heading), el("p", {}, decision)),
    el("div", {}, el("h3", {}, test), el("p", {}, question)));
}
tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => changeTab(tab.dataset.tab));
  tab.addEventListener("keydown", event => {
    const to = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault(); changeTab(tabs[to].dataset.tab, true);
  });
});
window.addEventListener("hashchange", () => { stopPlayback(); state.tab = fromHash(); draw(); });
document.addEventListener("visibilitychange", () => { if (document.hidden && state.playing) { stopPlayback(); draw(); } });
inspector.addEventListener("focusin", () => {
  if (state.playing) { stopPlayback(); drawViewer(); drawTransport(); }
});
draw();
if (tabs.some(tab => "#" + tab.dataset.tab === location.hash)) document.getElementById("studies").scrollIntoView();
