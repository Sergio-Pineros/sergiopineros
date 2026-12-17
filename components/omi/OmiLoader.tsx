"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./OmiLoader.module.css";

const cell = 4;
const coverage = 0.96;
const density = 0.99;
const edgeEmphasis = 0.4;
const chromatic = 0.4;
const bloom = 0.6;
const flicker = 0.6;
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function sample(image: HTMLImageElement, width: number, height: number) {
  const source = document.createElement("canvas");
  source.width = width;
  source.height = height;
  const ctx = source.getContext("2d");
  if (!ctx) return;
  ctx.drawImage(image, 0, 0, width, height);
  const pixels = ctx.getImageData(0, 0, width, height).data;
  const columns = width / cell;
  const tones = new Float32Array(columns * height / cell);
  for (let y = 0; y < height; y += cell) {
    for (let x = 0; x < width; x += cell) {
      let sum = 0;
      for (let row = y; row < y + cell; row++) {
        for (let col = x; col < x + cell; col++) {
          const i = 4 * (row * width + col);
          sum += pixels[i] * .2126 + pixels[i + 1] * .7152 + pixels[i + 2] * .0722;
        }
      }
      // Normalize to the cream paper and the darkest ink of the portrait.
      const light = Math.max(0, Math.min(1, (sum / (cell * cell) - 95) / 151));
      const curve = light < .5 ? light * 1.12 : .56 + (light - .5) * .88;
      tones[(y / cell) * columns + x / cell] = 1 - curve;
    }
  }
  return tones;
}

function renderPortrait(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const { width, height } = canvas;
  const ctx = canvas.getContext("2d");
  const tones = sample(image, width, height);
  if (!ctx || !tones) return;
  const plate = document.createElement("canvas");
  plate.width = width;
  plate.height = height;
  const ink = plate.getContext("2d");
  if (!ink) return;
  const mask = document.createElement("canvas");
  mask.width = width;
  mask.height = height;
  const stencil = mask.getContext("2d");
  if (!stencil) return;
  const columns = width / cell;
  const dots: { x: number; y: number; weight: number; threshold: number; reveal: number }[] = [];
  for (let i = 0; i < tones.length; i++) {
    if (Math.random() > coverage || tones[i] < .012) continue;
    const x = i % columns;
    const y = Math.floor(i / columns);
    const edge = Math.abs(tones[i] - (tones[i - columns] ?? tones[i])) +
      Math.abs(tones[i] - (x ? tones[i - 1] : tones[i]));
    const weight = Math.min(1, (tones[i] + edge * edgeEmphasis) * density);
    const threshold = (bayer[(y % 4) * 4 + x % 4] + .5) / 16;
    dots.push({ x: x * cell, y: y * cell, weight, threshold, reveal: Math.random() });
  }

  return (elapsed: number) => {
    ink.clearRect(0, 0, width, height);
    ink.fillStyle = "#1269b0";
    const progress = Math.min(1, .18 + elapsed / 520);
    for (const dot of dots) {
      if (progress < dot.reveal) continue;
      const noise = (Math.random() - .5) * flicker;
      const level = dot.weight + noise * .17;
      const size = level > dot.threshold ? cell : Math.sqrt(dot.weight) * 2.5;
      ink.globalAlpha = Math.min(1, .68 + dot.weight * .32 + noise * .25);
      ink.fillRect(dot.x, dot.y, size, size);
    }
    stencil.clearRect(0, 0, width, height);
    stencil.drawImage(plate, 0, 0);
    ink.clearRect(0, 0, width, height);
    ink.filter = "brightness(100%) contrast(115%) saturate(60%) grayscale(12%)";
    ink.drawImage(mask, 0, 0);
    ink.filter = "none";
    ink.globalAlpha = .8;
    ink.globalCompositeOperation = "overlay";
    ink.fillStyle = "#00bbff";
    // Clip the overlay to the ink, preserving the paper between dots.
    ink.fillRect(0, 0, width, height);
    ink.globalCompositeOperation = "destination-in";
    ink.globalAlpha = 1;
    ink.drawImage(mask, 0, 0);
    ink.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = .77;
    ctx.fillStyle = "#faf7ef";
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1;
    ctx.drawImage(plate, 0, 0);
    ctx.globalAlpha = chromatic * .38;
    ctx.filter = "hue-rotate(28deg)";
    ctx.drawImage(plate, 2, 0);
    ctx.filter = "hue-rotate(-28deg)";
    ctx.drawImage(plate, -2, 0);
    ctx.globalAlpha = bloom * .46;
    ctx.globalCompositeOperation = "screen";
    ctx.filter = "blur(5px)";
    ctx.drawImage(plate, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.filter = "none";
  };
}

export default function OmiLoader() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    const target = canvas.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (!target || motion.matches || location.hash || window.scrollY > 0) {
      setFinished(true);
      return;
    }
    let frame = 0;
    const image = new Image();
    function dismiss() {
      setFinished(true);
    }
    const timeout = window.setTimeout(dismiss, 2800);
    motion.addEventListener("change", dismiss);
    window.addEventListener("keydown", dismiss);
    window.addEventListener("wheel", dismiss);
    image.onerror = dismiss;
    image.onload = () => {
      const paint = renderPortrait(target, image);
      if (!paint) return dismiss();
      const start = performance.now();
      let last = -100;
      function tick(now: number) {
        const elapsed = now - start;
        if (elapsed >= 1650) return dismiss();
        if (elapsed - last >= 50) {
          paint?.(elapsed);
          last = elapsed;
        }
        frame = requestAnimationFrame(tick);
      }
      target.parentElement?.animate([{opacity: 1}, {opacity: 0}], {delay: 1290, duration: 360, fill: "forwards"});
      tick(start);
    };
    image.src = "/omi/loader.webp";
    return () => {
      image.onload = image.onerror = null;
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      motion.removeEventListener("change", dismiss);
      window.removeEventListener("keydown", dismiss);
      window.removeEventListener("wheel", dismiss);
    };
  }, [finished]);

  if (finished) return null;
  return (
    <div className={styles.loader} aria-hidden="true" onPointerDown={() => setFinished(true)}>
      <canvas ref={canvas} width={1152} height={768} />
    </div>
  );
}
