"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { projects } from "../growth/projects";
import { savron, savronTourStops } from "../growth/savron";
import styles from "./lemonlime.module.css";

const cases = [savron, ...projects];
type CaseStudy = (typeof cases)[number];
type Metric = { value: number; label: string; prefix?: string; suffix?: string };

function CaseMetric({ metric, className }: { metric: Metric; className: string }) {
  return (
    <p className={className}>
      <strong>{metric.prefix}{metric.value}{metric.suffix}</strong> {metric.label}
    </p>
  );
}

function ReceiptDetails({ project }: { project: CaseStudy }) {
  if ("situation" in project) {
    return (
      <>
        <dl className={styles.receiptFacts}>
          <div><dt>Context</dt><dd>{project.situation}</dd></div>
          <div><dt>Hypothesis</dt><dd>{project.hypothesis}</dd></div>
          <div><dt>Work</dt><dd>{project.work}</dd></div>
          <div><dt>Result</dt><dd>{project.outcome}</dd></div>
        </dl>
        {project.steps && (
          <section className={styles.receiptSection}>
            <h3>{project.stepLabel}</h3>
            <ol>
              {project.steps.map(step => <li key={step}>{step}</li>)}
            </ol>
          </section>
        )}
      </>
    );
  }

  return (
    <>
      <section className={styles.receiptSection}>
        <h3>{project.headline}</h3>
        <p>{project.summary}</p>
      </section>
      {savronTourStops.map(stop => (
        <section className={styles.receiptSection} key={stop.image}>
          <h3>{stop.label}</h3>
          <figure className={styles.receiptFigure}>
            <Image
              src={`/growth/savron-${stop.image}.webp`}
              width={stop.width}
              height={stop.height}
              sizes="(max-width: 600px) 82vw, 500px"
              alt={stop.alt}
            />
            <figcaption>Product screen shown with sample data.</figcaption>
          </figure>
          <dl className={styles.receiptFeatures}>
            {stop.details.map(([title, description]) => (
              <div key={title}><dt>{title}</dt><dd>{description}</dd></div>
            ))}
          </dl>
        </section>
      ))}
    </>
  );
}

export default function CaseStudies() {
  const [selected, setSelected] = useState<CaseStudy | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const scrollArea = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (selected && dialog.current && !dialog.current.open) {
      dialog.current.showModal();
      if (scrollArea.current) scrollArea.current.scrollTop = 0;
    }
  }, [selected]);

  return (
    <>
      <div className={styles.cases}>
        {cases.map(project => (
          <article key={project.id} className={styles.case}>
            <div className={styles.caseImage} data-project={project.id}>
              <Image
                src={`/growth/${project.id}.webp`}
                alt={project.alt}
                fill
                sizes="(max-width: 600px) 92vw, (max-width: 860px) 45vw, 33vw"
              />
            </div>
            <div className={styles.caseCopy}>
              <p className={styles.label}>{project.category}</p>
              <h3>
                <button type="button" className={styles.caseButton} aria-haspopup="dialog" onClick={event => {
                  opener.current = event.currentTarget;
                  setSelected(project);
                }}>
                  {project.name}
                </button>
              </h3>
              <CaseMetric metric={project.metric} className={styles.metric} />
            </div>
          </article>
        ))}
      </div>

      <dialog
        ref={dialog}
        className={styles.receipt}
        aria-labelledby="receipt-title"
        onClick={event => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onClose={() => {
          setSelected(null);
          opener.current?.focus({ preventScroll: true });
        }}
      >
        {selected && (
          <div className={styles.receiptPaper}>
            <div className={styles.receiptScroll} ref={scrollArea}>
              <div className={styles.receiptBar}>
                <p className={styles.receiptCategory}>{selected.category}</p>
                <button type="button" className={styles.receiptClose} aria-label="Close case study" onClick={() => dialog.current?.close()}>
                  <span aria-hidden="true">×</span>
                </button>
              </div>
              <div className={styles.receiptBody}>
                <h2 id="receipt-title"><a href={selected.url} target="_blank" rel="noopener noreferrer">{selected.name}</a></h2>
                <ReceiptDetails project={selected} />
                <CaseMetric metric={selected.metric} className={styles.receiptTotal} />
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
