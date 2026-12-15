import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sergio Piñeros",
  description: "Personal and studio portfolios.",
  alternates: { canonical: "/me" },
};

export default function MePage() {
  return (
    <main className="me-portal">
      <style>{`
        .me-portal{min-height:100svh;display:grid;place-items:center;background:var(--color-page);padding:24px}
        .me-logos{display:flex;align-items:center;justify-content:center;gap:clamp(12px,6vw,100px)}
        .me-logos a{width:clamp(120px,35vw,275px);min-height:12rem;flex-direction:column;gap:22px;font-size:clamp(16px,2vw,21px);letter-spacing:-.03em;text-align:center;display:flex;align-items:center;justify-content:center;border-radius:12px;transition:transform .22s ease}
        .me-logos img{width:65%;height:auto;aspect-ratio:1;object-fit:contain}
        .me-logos a:hover{transform:translateY(-4px)}
        .me-logos a:focus-visible{outline:2px solid #008cff;outline-offset:10px}
        @media(prefers-reduced-motion:reduce){.me-logos a{transition:none;transform:none}}
      `}</style>
      <h1 className="sr-only">Sergio Piñeros and Sergio &amp; Co.</h1>
      <div className="me-logos">
        <Link href="/" aria-label="Sergio Piñeros personal portfolio">
          <Image src="/icon.svg" alt="Sergio Piñeros" width={180} height={180} priority unoptimized />
        <span>Personal work →</span>
        </Link>
        <a href="https://sergioatelier.co/" aria-label="Sergio & Co. studio portfolio">
          <Image src="/sergio-co-icon-green.svg" alt="Sergio & Co." width={180} height={180} priority unoptimized />
        <span>Design studio ↗</span>
        </a>
      </div>
    </main>
  );
}
