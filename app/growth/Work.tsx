"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import styles from "./growth.module.css";

const projects = [
  {
    id: "estancia", url: "https://laestanciasteakhouse.com/", name: "La Estancia Steakhouse", category: "Short-form video",
    alt: "La Estancia Steakhouse brand artwork",
    situation: "La Estancia is an Argentine and Uruguayan steakhouse in Minneapolis. Our team started its TikTok account to bring more people through the door.",
    hypothesis: "I thought local creators could introduce the restaurant to new diners, and events could give them a reason to visit.",
    work: "I led video production and worked with local creators and the restaurant team on short-form videos, events and email invitations.",
    outcome: "In month one, we added 1,200+ followers and estimated $15K in additional revenue.",
    next: "Ask diners how they found us when they book.",
    metric: { value: 540, suffix: "K", label: "Approx. TikTok views in month one" },
  },
  {
    id: "ecuabet", url: "https://www.instagram.com/ligaproec/", name: "Ecuabet", category: "Social growth",
    alt: "Ecuabet wordmark",
    situation: "At 15, I joined an Ecuadorian sports betting company as a junior designer.",
    hypothesis: "Consistent graphics across posts and creator videos could make campaigns easier to recognize.",
    work: "I managed Instagram content, designed social graphics and worked with creators on campaigns and motion graphics.",
    next: "Compare follows per post alongside reach.",
    metric: { value: 215, suffix: "K", label: "Instagram followers in under a year" },
  },
  {
    id: "taste", url: "https://www.instagram.com/tastemgzn/", name: "Taste Magazine", category: "Editorial launch",
    alt: "Taste Magazine Issue 02 cover on a laptop",
    situation: "Taste is a Minnesota arts magazine. We were preparing the launch of its second issue.",
    hypothesis: "I thought introducing the cover and contributors would give readers a reason to preorder.",
    work: "I led creative direction, created the preorder email and proposed a launch with preview copies, an in-person event and select stockists.",
    outcome: "Issue 02 shipped with a launch plan the team could reuse.",
    next: "Give contributors trackable links to see which introductions lead to orders.",
    steps: ["Preview copies", "Preorder email", "Retail outreach"], stepLabel: "Launch plan",
  },
  {
    id: "chaga", url: "https://thechagaco.com/", name: "The Chaga Co.", category: "E-commerce",
    alt: "The Chaga Co. founder holding a mushroom on the store homepage",
    situation: "The Chaga Co. sells mushroom products in San Francisco. The team wanted to grow online sales for the holidays.",
    hypothesis: "Clear product pages and subscription options could answer questions shoppers usually ask in person.",
    work: "I worked on content and partnerships. Our proposal to the founder covered the catalog, checkout, gift bundles and follow-up emails.",
    outcome: "We delivered a phased proposal for the online store and social campaigns.",
    next: "Measure checkout completion and repeat purchases before scaling distribution.",
    steps: ["Product catalog", "Checkout", "Creator videos"], stepLabel: "Proposed rollout",
  },
  {
    id: "onyx", url: "https://onyxlifestyle.club/", name: "Onyx Lifestyle Club", category: "Event coverage",
    alt: "Onyx car rally campaign artwork",
    situation: "Onyx brings car enthusiasts together for rallies. I helped cover one of its events.",
    hypothesis: "A preview and recap could give members something to share on either side of the drive.",
    work: "I helped plan and produce event content for the lead-up, the drive and the recap.",
    outcome: "The club had material to publish after the rally ended.",
    next: "Plan the recap before the drive to know which shots to capture.",
    steps: ["Before the rally", "On the drive", "After the event"], stepLabel: "Event coverage",
  },
  {
    id: "savron", url: "https://savronmn.com/", name: "SAVRON", category: "Customer retention",
    alt: "SAVRON Barbershop & Lounge website",
    situation: "SAVRON is a Minneapolis barbershop. Clients needed a way to change appointments around their barber’s availability.",
    hypothesis: "A reschedule link could help clients keep their visit when plans changed.",
    work: "Based on feedback from the shop, I added rescheduling to confirmation emails and member accounts and adjusted availability for individual barbers.",
    outcome: "Clients can pick a new time from either place.",
    next: "Track how many rescheduled bookings become completed visits.",
    steps: ["Confirmation email", "Member account"], stepLabel: "Ways to reschedule",
  },
];

const panels = ["Overview", "Approach", "Outcome"];

function CaseStudy({ project, showDragHint }: { project: typeof projects[number]; showDragHint: boolean }) {
  const card = useRef<HTMLElement>(null);
  const number = useRef<HTMLSpanElement>(null);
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

  useEffect(() => {
    const element = card.current;
    const counter = number.current;
    if (!element || !window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    element.dataset.reveal = "pending";

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.22) return;
      element.dataset.reveal = "visible";
      observer.disconnect();
      if (!metric || !counter) return;

      const start = performance.now();
      const count = (now: number) => {
        const progress = Math.min((now - start) / 850, 1);
        counter.textContent = String(Math.round(metric.value * (1 - (1 - progress) ** 3)));
        if (progress < 1) frame = requestAnimationFrame(count);
      };
      frame = requestAnimationFrame(count);
    }, { threshold: 0.22 });

    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [metric]);

  return (
    <article ref={card} className={styles.caseStudy} aria-labelledby={project.id}>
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
            <h2 id={project.id}><a href={project.url} target="_blank" rel="noopener noreferrer">{project.name}</a></h2>
            {metric && (
              <p className={styles.metric}>
                <strong aria-hidden="true"><span ref={number}>{metric.value}</span>{metric.suffix}</strong>
                <span className={styles.srOnly}>{metric.value}{metric.suffix} </span>
                {metric.label}
              </p>
            )}
          </div>
          <figure className={styles.cover} data-project={project.id}>
            <Image src={`/growth/${project.id}.webp`} alt={project.alt} fill draggable={false}
              sizes="(max-width: 600px) 46vw, (max-width: 1300px) 51vw, 620px" />
          </figure>
        </div>
        <div className={styles.detailPanel}>
          <dl className={styles.facts}>
            <div><dt>Context</dt><dd>{project.situation}</dd></div>
            <div><dt>Hypothesis</dt><dd>{project.hypothesis}</dd></div>
          </dl>
        </div>
        <div className={styles.detailPanel}>
          <dl className={styles.facts}>
            <div><dt>Work</dt><dd>{project.work}</dd></div>
            {project.outcome && <div><dt>Result</dt><dd>{project.outcome}</dd></div>}
            <div><dt>Next</dt><dd>{project.next}</dd></div>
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
        {showDragHint && <span className={styles.dragHint}>Drag or swipe for details</span>}
      </div>
    </article>
  );
}

export default function Work() {
  return (
    <section aria-label="Selected work">
      {[0, 2, 4].map(start => (
        <div key={start} className={styles.pair}>
          {projects.slice(start, start + 2).map((project, index) => (
            <CaseStudy key={project.id} project={project} showDragHint={start + index === 0} />
          ))}
        </div>
      ))}
    </section>
  );
}
