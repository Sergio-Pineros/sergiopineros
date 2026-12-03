import type { Metadata } from "next";
import { DM_Mono } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import HeroField from "@/components/method/HeroField";
import JsonLab from "@/components/method/JsonLab";
import Rise from "@/components/method/Rise";
import TokenLab from "@/components/method/TokenLab";
import "./method.css";

const mono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mt-mono",
  display: "swap",
});

const ROLE = "https://jobs.ashbyhq.com/method/0b5464a7-7b95-4adb-a9d1-bd7479224ae1";
const EMAIL = "mailto:s.dpineros@gmail.com?subject=Method%20Design%20Engineer";
const STUDIO = "https://sergioatelier.co/";

export const metadata: Metadata = {
  title: "For Method | Design Engineer application by Sergio Piñeros",
  description:
    "A live shader, a token engine and JSON driven UI, built for Method's Design Engineer role. An independent application by Sergio Piñeros.",
  alternates: { canonical: "/method" },
  robots: { index: false, follow: false },
  twitter: {
    card: "summary_large_image",
    title: "For Method | Design Engineer application by Sergio Piñeros",
    description:
      "A live shader, a token engine and JSON driven UI, built for Method's Design Engineer role. An independent application by Sergio Piñeros.",
  },
  openGraph: {
    title: "For Method | Design Engineer application by Sergio Piñeros",
    description:
      "A live shader, a token engine and JSON driven UI, built for Method's Design Engineer role. An independent application by Sergio Piñeros.",
    url: "https://www.sergiopineros.com/method",
    type: "website",
    locale: "en_US",
    siteName: "Sergio Piñeros",
  },
};

const MORE = [
  "The Chaga Co.",
  "Taste Magazine",
  "Zen Concierge Recovery",
  "Onesie King",
  "Detox Bio Path",
  "Evermont Landscape",
  "Grafti",
];

const TOOLS = [
  "Cursor",
  "Codex",
  "Claude",
  "OpenAI",
  "React",
  "TypeScript",
  "Tailwind",
  "shadcn",
  "Vercel",
  "Supabase",
  "Figma",
  "Framer",
];

const CALLS = [
  ["Bespoke", "The hero field", "Custom GLSL for the look, three and R3F for the plumbing."],
  ["Bespoke", "The token engine", "OKLCH in TypeScript. One source feeds CSS and shader uniforms."],
  ["Existing tooling", "Charts", "Plain SVG. No chart library, so every state and transition is mine."],
  ["Existing tooling", "Motion", "CSS first. Chart draws use a short CSS transition."],
];

export default function MethodPage() {
  return (
    <div className={`mt-page ${mono.variable}`}>
      <a className="mt-skip" href="#tokens">
        Skip to the token engine
      </a>
      <header className="mt-top">
        <div className="mt-top-id">
          <Link href="/">Sergio Piñeros</Link>
          <p>Independent concept. Not affiliated with Method Financial.</p>
        </div>
        <nav className="mt-nav" aria-label="Page">
          <a href="#top">Field</a>
          <a href="#tokens">Tokens</a>
          <a href="#json">JSON</a>
          <a href="#work">Work</a>
        </nav>
      </header>
      <main>
        <HeroField />
        <div className="mt-facts">
          <div className="mt-wrap">
            <ul>
              <li>100+ fintechs</li>
              <li>20,000+ institutions</li>
              <li>60M+ Americans</li>
              <li>$10B+ processed</li>
            </ul>
            <p>Method facts, from methodfi.com and the job post</p>
          </div>
        </div>
        <TokenLab />
        <JsonLab />
        <Rise>
          <section className="mt-section" id="notes" aria-labelledby="mt-notes-title">
            <div className="mt-wrap">
              <h2 id="mt-notes-title">Calls I made on this page</h2>
              <div className="mt-calls">
                {CALLS.map(([tag, title, line]) => (
                  <article key={title} className="mt-call">
                    <p className="mt-kicker">{tag}</p>
                    <h3>{title}</h3>
                    <p>{line}</p>
                  </article>
                ))}
              </div>
              <p className="mt-note">Why it matters: the posting asks for these tradeoffs to be explained clearly.</p>
            </div>
          </section>
        </Rise>
        <Rise>
          <section className="mt-section mt-section-mist" id="work" aria-labelledby="mt-work-title">
            <div className="mt-wrap">
              <h2 id="mt-work-title">Studio work</h2>
              <p className="mt-kicker">Built by Sergio &amp; Co. with React, TypeScript and Tailwind</p>
              <div className="mt-work">
                <article className="mt-project">
                  <div className="mt-project-copy">
                    <h3>SAVRON</h3>
                    <p>Brand, site and a custom business system</p>
                    <p className="mt-statline">About 70% less hiring admin</p>
                    <a href="https://savronmn.com" target="_blank" rel="noreferrer">
                      savronmn.com
                    </a>
                  </div>
                  <div className="mt-frames">
                    <figure className="mt-browser">
                      <div className="mt-browser-bar" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                        <span>savronmn.com</span>
                      </div>
                      <Image
                        src="/projects/savron.webp"
                        alt="SAVRON website"
                        width={1360}
                        height={907}
                        className="mt-shot"
                        sizes="(min-width: 900px) 520px, 100vw"
                      />
                    </figure>
                    <figure className="mt-browser">
                      <div className="mt-browser-bar" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                        <span>Business system</span>
                      </div>
                      <Image
                        src="/projects/savron-crm.webp"
                        alt="SAVRON business system. Sample data."
                        width={1562}
                        height={976}
                        className="mt-shot"
                        sizes="(min-width: 900px) 520px, 100vw"
                      />
                    </figure>
                  </div>
                </article>
                <article className="mt-project">
                  <div className="mt-project-copy">
                    <h3>NxtSeat</h3>
                    <p>Booking software for barbers. Cofounder.</p>
                    <a href="https://nxtseat.co" target="_blank" rel="noreferrer">
                      nxtseat.co
                    </a>
                  </div>
                  <div className="mt-nxt" aria-hidden="true">
                    <div className="mt-nxt-phone">
                      <p>Today</p>
                      <strong>Chair 2</strong>
                      <span>Book a time</span>
                      <div className="mt-nxt-slots">
                        <span>10:00</span>
                        <span className="is-on">10:45</span>
                        <span>11:30</span>
                        <span>1:15</span>
                      </div>
                    </div>
                  </div>
                </article>
              </div>
              <p className="mt-kicker">More studio work</p>
              <ul className="mt-chips">
                {MORE.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
              <p>
                <a href={STUDIO} target="_blank" rel="noreferrer">
                  All work at sergioatelier.co
                </a>
              </p>
              <p className="mt-kicker">How I build</p>
              <ul className="mt-chips">
                {TOOLS.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
              <p className="mt-note">Based in San Francisco. Open to New York.</p>
            </div>
          </section>
        </Rise>
        <Rise>
          <section className="mt-section" id="plan" aria-labelledby="mt-plan-title">
            <div className="mt-wrap">
              <p className="mt-kicker">Proposal</p>
              <h2 id="mt-plan-title">First 30 days</h2>
              <div className="mt-plan">
                <article>
                  <h3>Week 1</h3>
                  <p>Audit tokens, states and the embedded flow.</p>
                </article>
                <article>
                  <h3>Week 2 to 3</h3>
                  <p>Ship one shader moment on the site.</p>
                </article>
                <article>
                  <h3>Week 4</h3>
                  <p>Open source the token engine as a small package.</p>
                </article>
              </div>
            </div>
          </section>
        </Rise>
      </main>
      <footer className="mt-footer">
        <div className="mt-wrap">
          <p>Independent concept. Not affiliated with Method Financial. Sample data throughout.</p>
          <div className="mt-footer-links">
            <a href={EMAIL}>s.dpineros@gmail.com</a>
            <a href="https://www.linkedin.com/in/sergio-pineros-c/" target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a href={STUDIO} target="_blank" rel="noreferrer">
              Sergio &amp; Co.
            </a>
            <a href={ROLE} target="_blank" rel="noreferrer">
              The role
            </a>
            <a href="#top">Back to top</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
