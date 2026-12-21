import { lab } from "./lab";
import { robotLab } from "./robot";
const robot = location.pathname.split("/").includes("infi");
document.body.classList.toggle("robot", robot);
const shapes = {
  play: '<path fill="currentColor" stroke="none" d="M6 3L21 12L6 21Z"/>',
  pause: '<path stroke-width="5" d="M7 4V20M17 4V20"/>',
  rotate: '<path d="M3 9C7 3 20 5 21 11S10 20 4 15M3 20V14H9"/>',
  reset: '<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v2"/>',
  close: '<path d="M5 5l14 14M5 19L19 5"/>',
  target:
    '<circle cx="12" cy="12" r="7"/><path d="M12 1v7m0 8v7M1 12h7m8 0h7"/>',
  log: '<path d="M8 6h13M8 12h13M8 18h13M3 6h1m-1 6h1m-1 6h1"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
};
const icon = (n) =>
  '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">' +
  shapes[n] +
  "</svg>";
const $ = (s) => document.querySelector(s);
const dl = (file, rows) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [
        rows
          .map((x) =>
            x.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(","),
          )
          .join("\n"),
      ],
      { type: "text/csv" },
    ),
  );
  a.download = file + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
const copy = robot
  ? {
      title: "Robotic<br><em>assembly</em>",
      desc: "A simulated assembly task with manual control, motion replay and placement measurements.",
      primary: "Operate arm",
      secondary: "Watch demo",
      name: "Infi Robotics",
      role: "Robot Operator",
      why: "I’m interested in robotics and how operators teach machines to perform precise, repeatable tasks.",
      quote: "Millimeters of error would lead to task failure.",
      link: "https://tonyzhaozh.github.io/aloha/aloha.pdf",
      cite: "Zhao et al. (2023), Learning Fine-Grained Bimanual Manipulation with Low-Cost Hardware, §I",
      method:
        "The arm uses two-link inverse kinematics and a vertical gripper. A placement succeeds within 12 mm of the socket center. Contact forces are outside the scope of this simulation.",
      more: "RoboMIND also records failed demonstrations. The run history records actions and timestamps for review.",
      ref: "https://arxiv.org/abs/2412.13877",
      paper: "Wu et al., RoboMIND",
    }
  : {
      title: "Recording<br><em>biosignals</em>",
      desc: "Review synchronized EEG, eye movement and grip force in a simulated recording. Log interruptions for follow-up.",
      primary: "Play session",
      secondary: "Review events",
      name: "Constellation",
      role: "Data Collection Technician",
      why: "My interests include neuroscience and the relationship between physiological signals, attention and movement. Photography taught me to keep people comfortable while checking equipment.",
      quote:
        "Successful multimodal recording demands adequate temporal resolution and precise synchronization of concurrently recorded data streams.",
      link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12434378/",
      cite: "Kothe et al. (2025), The lab streaming layer for synchronized multimodal recording, Introduction",
      method:
        "All three synthetic signals share a clock. The brain geometry comes from the MNI ICBM 152 2009a atlas. Its animation follows elapsed time without mapping neural activity.",
      more: "A visuomotor study informed the choice of channels. All traces and events are synthetic.",
      ref: "https://www.nature.com/articles/s41597-024-04227-7",
      paper:
        "Simultaneous Dataset of Brain, Eye and Hand during Visuomotor Tasks",
    };
$("main").innerHTML = `
<header><a class="author" href="https://www.sergiopineros.com/" target="_blank" rel="noopener"><svg width="33" height="32" viewBox="0 0 36 32" aria-hidden="true">${[0, 1, 2, 3, 4].map((i) => '<ellipse cx="18" cy="16" rx="6" ry="15" fill="none" stroke="currentColor" stroke-width="1.6" transform="rotate(' + i * 36 + ' 18 16)"/>').join("")}</svg>Sergio Piñeros</a>
<nav><a href="/constellation" ${robot ? "" : 'aria-current="page"'}>Constellation</a><a href="/infi" ${robot ? 'aria-current="page"' : ""}>Infi Robotics</a></nav><button id="info">${icon("info")} Study notes</button></header>
<section class="hero">
<div class="intro"><h1>${copy.title}</h1><p>${copy.desc}</p><div class="actions"><button class="primary" id="start">${icon(robot ? "target" : "play")}${copy.primary}</button><button id="review">${icon(robot ? "play" : "log")}${copy.secondary}</button></div></div>
<div id="scene"><canvas id="model" aria-label="${robot ? "Simulated tabletop robot arm and orange part" : "Rotatable point cloud of a reference brain"}"></canvas><div id="caption"></div></div>
</section>
<section id="instrument"></section>
<section id="details"></section>
<section id="notes"><div><h2>Study notes</h2><p>By Sergio Piñeros for ${copy.name}<br>${copy.role}</p></div>
<div><p>${copy.why}</p><blockquote>“${copy.quote}”</blockquote><a href="${copy.link}" target="_blank" rel="noopener">${copy.cite}</a><p>${copy.method}</p><p>${copy.more}</p><a href="${copy.ref}" target="_blank" rel="noopener">${copy.paper}</a></div></section>
<footer><a href="mailto:s.dpineros@gmail.com">s.dpineros@gmail.com</a><a href="/fieldwork/licenses.txt">Credits</a></footer>`;
const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
function jump(el) {
  el.scrollIntoView({
    behavior: reduced ? "instant" : "smooth",
    block: "start",
  });
}
$("#info").onclick = () => jump($("#notes"));
(robot ? robotLab : lab)({ $, icon, dl, jump, reduced });
