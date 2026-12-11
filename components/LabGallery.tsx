"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { LAB_STUDIES } from "@/lib/lab";
import "./lab-gallery.css";

export default function LabGallery() {
  const [selected, setSelected] = useState<number | null>(null);
  const previewRef = useRef<HTMLButtonElement>(null);
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const study = selected === null ? null : LAB_STUDIES[selected];
  const closePreview = () => {
    const index = selected;
    setSelected(null);
    requestAnimationFrame(() => { if (index !== null) tileRefs.current[index]?.focus(); });
  };
  useEffect(() => {
    if (selected === null) return;
    previewRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopImmediatePropagation();
        event.preventDefault();
        setSelected(null);
        requestAnimationFrame(() => tileRefs.current[selected]?.focus());
      }
      if (event.key === "ArrowRight") { event.preventDefault(); setSelected(Math.min(LAB_STUDIES.length - 1, selected + 1)); }
      if (event.key === "ArrowLeft") { event.preventDefault(); setSelected(Math.max(0, selected - 1)); }
    };
    window.addEventListener("keydown", handleKey, true);
    return () => window.removeEventListener("keydown", handleKey, true);
  }, [selected]);

  return <div className="lab-gallery">
    {study ? <div className="lab-preview">
      <div className="lab-gallery__toolbar">
        <button type="button" ref={previewRef} onClick={closePreview}>Back to all studies</button>
        <div className="lab-preview__browse">
          <button type="button" aria-label="Previous study" disabled={selected === 0} onClick={() => setSelected(selected! - 1)}>‹</button>
          <span>{selected! + 1} / {LAB_STUDIES.length}</span>
          <button type="button" aria-label="Next study" disabled={selected === LAB_STUDIES.length - 1} onClick={() => setSelected(selected! + 1)}>›</button>
        </div>
      </div>
      <Image className="lab-preview__image" src={study.image} width={960} height={600} alt={`Sergio × ${study.name}`} priority />
      <div className="lab-preview__caption">
        <h2>{study.name}</h2>
        <p>{study.description}</p>
        <a href={study.href} target="_blank" rel="noopener noreferrer">Open {study.name} study</a>
      </div>
    </div> : <>
      <div className="lab-gallery__toolbar"><span>{LAB_STUDIES.length} studies</span><span>Newest first</span></div>
      <div className="lab-gallery__grid">
        {LAB_STUDIES.map((item, index) => <button key={item.slug} ref={(node) => { tileRefs.current[index] = node; }} type="button" className="lab-gallery__file" onClick={() => setSelected(index)} aria-label={`Preview ${item.name}`}>
          <Image src={item.image} width={480} height={300} alt={`Sergio × ${item.name}`} />
          <span>{item.name}</span>
        </button>)}
      </div>
    </>}
  </div>;
}
