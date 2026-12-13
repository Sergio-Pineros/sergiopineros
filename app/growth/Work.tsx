"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import styles from "./growth.module.css";

const projects = [
  {
    id: "estancia", name: "La Estancia Steakhouse",
    alt: "La Estancia Steakhouse brand artwork",
    situation: "A Minnesota steakhouse had a new TikTok account and tables to fill.",
    hypothesis: "Local creators could get diners interested. An event gave them a reason to book.",
    work: "I led video production and worked with creators and the restaurant team on posts, events and email invitations.",
    outcome: "In month one, we added 1,200+ followers and estimated $15K in additional revenue.",
    next: "Ask diners how they found us when they book.",
    metric: { value: 540, suffix: "K", label: "Approx. TikTok views in month one" },
  },
  {
    id: "ecuabet", name: "Ecuabet",
    alt: "Ecuabet wordmark",
    situation: "At 15, I joined an Ecuadorian sports betting company as a junior designer.",
    hypothesis: "Consistent graphics across posts and creator videos could make campaigns easier to recognize.",
    work: "I moved into Instagram strategy, designed campaign graphics and coordinated motion work and creator collaborations.",
    next: "Compare follows per post alongside reach.",
    metric: { value: 215, suffix: "K", label: "Instagram followers in under a year" },
  },
  {
    id: "taste", name: "Taste Magazine",
    alt: "Taste Magazine Issue 02 cover on a laptop",
    situation: "A Minnesota arts magazine needed readers to buy Issue 02 before they could flip through it.",
    hypothesis: "Seeing the cover and contributors could make a preorder feel more tangible.",
    work: "I led creative direction, built the preorder email and proposed preview copies, an in-person launch and select stockists.",
    outcome: "Issue 02 shipped with a launch plan the team could reuse.",
    next: "Give contributors trackable links to see which introductions lead to orders.",
    steps: ["Preview copies", "Preorder email", "Retail outreach"], stepLabel: "Launch plan",
  },
  {
    id: "chaga", name: "The Chaga Co.",
    alt: "The Chaga Co. founder holding a mushroom on the store homepage",
    situation: "A San Francisco mushroom business wanted more online orders before the holidays. Some products were missing from the store.",
    hypothesis: "Clear product pages and subscription options could answer questions shoppers usually ask in person.",
    work: "I worked on content and partnerships. Our proposal to the founder covered the catalog, checkout, gift bundles and follow-up emails.",
    outcome: "We delivered a phased proposal for the online store and social campaigns.",
    next: "Measure checkout completion and repeat purchases before scaling distribution.",
    steps: ["Product catalog", "Checkout", "Creator videos"], stepLabel: "Proposed rollout",
  },
  {
    id: "onyx", name: "Onyx Lifestyle Club",
    alt: "Onyx car rally campaign artwork",
    situation: "Onyx needed content from a car rally. The drivers and cars were together for a short window.",
    hypothesis: "A preview and recap could give members something to share on either side of the drive.",
    work: "I helped the team plan and produce coverage around the lead-up, the drive and the recap.",
    outcome: "The club had material to publish after the rally ended.",
    next: "Plan the recap before the drive to know which shots to capture.",
    steps: ["Before the rally", "On the drive", "After the event"], stepLabel: "Event coverage",
  },
  {
    id: "savron", name: "SAVRON",
    alt: "SAVRON Barbershop & Lounge website",
    situation: "Clients needed to move appointments within each barber’s availability.",
    hypothesis: "A reschedule link could help clients keep their visit when plans changed.",
    work: "Based on feedback from the shop, I added rescheduling to confirmation emails and member accounts and adjusted availability for individual barbers.",
    outcome: "Clients can pick a new time from either place.",
    next: "Track how many rescheduled bookings become completed visits.",
    steps: ["Confirmation email", "Member account"], stepLabel: "Ways to reschedule",
  },
];

function CaseStudy({ project }: { project: typeof projects[number] }) {
  const card = useRef<HTMLElement>(null);
  const number = useRef<HTMLSpanElement>(null);
  const metric = project.metric;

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
      <figure className={styles.cover} data-project={project.id}>
        <Image src={`/growth/${project.id}.webp`} alt={project.alt} fill
          sizes="(max-width: 760px) 92vw, (max-width: 1250px) 45vw, 550px" />
        {metric && (
          <figcaption className={styles.metric}>
            <strong aria-hidden="true"><span ref={number}>{metric.value}</span>{metric.suffix}</strong>
            <span className={styles.srOnly}>{metric.value}{metric.suffix} </span>
            {metric.label}
          </figcaption>
        )}
      </figure>
      <h2 id={project.id}>{project.name}</h2>
      {project.steps && (
        <ol className={styles.steps} aria-label={project.stepLabel}>
          {project.steps.map((step, index) => (
            <li key={step} style={{ animationDelay: `${index * 140}ms` }}>{step}</li>
          ))}
        </ol>
      )}
      <dl className={styles.facts}>
        {[
          ["Context", project.situation],
          ["Hypothesis", project.hypothesis],
          ["Work", project.work],
          ...(project.outcome ? [["Result", project.outcome]] : []),
          ["Next", project.next],
        ].map(([label, body]) => (
          <div key={label}><dt>{label}</dt><dd>{body}</dd></div>
        ))}
      </dl>
    </article>
  );
}

export default function Work() {
  return (
    <section aria-label="Selected work">
      {[0, 2, 4].map(start => (
        <div key={start} className={styles.pair}>
          {projects.slice(start, start + 2).map(project => <CaseStudy key={project.id} project={project} />)}
        </div>
      ))}
    </section>
  );
}
