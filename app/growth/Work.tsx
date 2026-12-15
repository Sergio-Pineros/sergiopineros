"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { projects } from "./projects";
import styles from "./growth.module.css";

const panels = ["Overview", "Approach", "Results"];

function CaseStudy({ project }: { project: typeof projects[number] }) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startX: number; startPage: number; active: boolean } | null>(null);
  const [activePanel, setActivePanel] = useState(0);
  const metric = project.metric;

  function openPanel(index: number) {
    const element = track.current;
    if (!element) return;
    const page = Math.max(0, Math.min(index, panels.length - 1));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({ left: page * element.clientWidth, behavior: reducedMotion ? "instant" : "smooth" });
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0 || (event.target as Element).closest("a, button")) return;
    const element = event.currentTarget;
    drag.current = {
      startX: event.clientX,
      startPage: Math.round(element.scrollLeft / element.clientWidth),
      active: false,
    };
    element.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture) return;
    const delta = event.clientX - gesture.startX;
    if (!gesture.active && Math.abs(delta) < 6) return;
    gesture.active = true;
    const element = event.currentTarget;
    element.dataset.dragging = "true";
    element.scrollLeft = gesture.startPage * element.clientWidth - delta;
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture) return;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
    if (!gesture.active) return;
    const delta = event.clientX - gesture.startX;
    const advance = event.type === "pointerup" && Math.abs(delta) >= 36;
    openPanel(gesture.startPage + (advance ? -Math.sign(delta) : 0));
  }

  return (
    <article className={styles.caseStudy} id={project.id} aria-labelledby={project.id+"-heading"}>
      <div
        ref={track}
        className={styles.track}
        id={`${project.id}-panels`}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
        onScroll={event => {
          const element = event.currentTarget;
          setActivePanel(Math.round(element.scrollLeft / element.clientWidth));
        }}
      >
        <div className={styles.overview}>
          <div className={styles.projectIntro}>
            <p className={styles.category}>{project.category}</p>
            <h2 id={project.id+"-heading"}><a href={project.url} target="_blank" rel="noopener noreferrer">{project.name}</a></h2>
            {metric && (
              <p className={styles.metric}>
                <strong aria-hidden="true">{metric.prefix}{metric.value}{metric.suffix}</strong>
                <span className={styles.srOnly}>{metric.prefix}{metric.value}{metric.suffix} </span>
                {metric.label}
              </p>
            )}
          </div>
          <figure className={styles.cover} data-project={project.id}>
            <Image src={`/growth/${project.id}.webp`} alt={project.alt} fill draggable={false}
              sizes="(max-width: 600px) 46vw, (max-width: 1300px) 51vw, 620px" />
          </figure>
        </div>
        <div className={`${styles.detailPanel} ${styles.approachPanel}`}>
          <dl className={styles.facts}>
            <div><dt>Context</dt><dd>{project.situation}</dd></div>
            <div><dt>Approach</dt><dd>{project.hypothesis}</dd></div>
          </dl>
        </div>
        <div className={styles.detailPanel}>
          <dl className={styles.facts}>
            <div><dt>Work</dt><dd>{project.work}</dd></div>
            <div><dt>Result</dt><dd>{project.outcome}</dd></div>
          </dl>
          {project.steps && (
            <ol className={styles.steps} aria-label={project.stepLabel}>
              {project.steps.map(step => <li key={step}>{step}</li>)}
            </ol>
          )}
        </div>
      </div>
      <div className={styles.panelControls} role="group" aria-label={`${project.name} case study panels`}>
        {panels.map((panel, index) => (
          <button key={panel} type="button" aria-current={index === activePanel ? "true" : undefined}
            aria-controls={`${project.id}-panels`} onClick={() => openPanel(index)}>{panel}</button>
        ))}
      </div>
    </article>
  );
}

export default function Work() {
  return (
    <section aria-label="Selected work">
      {[0, 2, 4].map(start => (
        <div key={start} className={styles.pair}>
          {projects.slice(start, start + 2).map(project => (
            <CaseStudy key={project.id} project={project} />
          ))}
        </div>
      ))}
    </section>
  );
}
