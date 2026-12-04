import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import DashboardDemo from "@/components/porter/DashboardDemo";
import DesignSystem from "@/components/porter/DesignSystem";
import { ThemeModeProvider } from "@/components/porter/theme-mode";

const ROLE = "https://www.ycombinator.com/companies/porter/jobs/V5kia33-growth-product-engineer";
const STUDIO = "https://sergioatelier.co/";
const MAIL = "mailto:s.dpineros@gmail.com?subject=Porter%20Product%20Engineer";
const LINKEDIN = "https://www.linkedin.com/in/sergio-pineros-c/";

const MORE_WORK = [
  "The Chaga Co.",
  "Taste Magazine",
  "Zen Concierge Recovery",
  "Onesie King",
  "Detox Bio Path",
  "Evermont Landscape",
  "Grafti",
];

const BUILD_TOOLS = [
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

export const metadata: Metadata = {
  title: "For Porter | Product Engineer application by Sergio Piñeros",
  description:
    "A working dashboard slice and a small design system, built for Porter's Product Engineer role. An independent application by Sergio Piñeros.",
  alternates: { canonical: "/porter" },
  robots: { index: false, follow: false },
  twitter: {
    card: "summary_large_image",
    title: "For Porter | Product Engineer application by Sergio Piñeros",
    description:
      "A working dashboard slice and a small design system, built for Porter's Product Engineer role. An independent application by Sergio Piñeros.",
  },
  openGraph: {
    title: "For Porter | Product Engineer application by Sergio Piñeros",
    description:
      "A working dashboard slice and a small design system, built for Porter's Product Engineer role. An independent application by Sergio Piñeros.",
    url: "https://www.sergiopineros.com/porter",
    type: "website",
    locale: "en_US",
    siteName: "Sergio Piñeros",
  },
};

export default function PorterPage() {
  return (
    <>
      <a className="pt-skip" href="#demo">
        Skip to the demo
      </a>
      <header className="pt-bar">
        <div className="pt-bar-inner">
          <Link href="/" className="pt-name">
            Sergio Piñeros
          </Link>
          <p className="pt-disclaimer">Independent concept. Not affiliated with Porter.</p>
          <nav className="pt-nav" aria-label="Page">
            <a href="#demo">Demo</a>
            <a href="#system">System</a>
            <a href="#notes">Notes</a>
            <a href="#work">Work</a>
          </nav>
        </div>
      </header>
      <main>
        <section className="pt-hero" id="top" aria-labelledby="pt-title">
          <div className="pt-wrap">
            <p className="pt-label">
              <i className="pt-mark" aria-hidden="true" />
              Application for Product Engineer
            </p>
            <h1 id="pt-title">A working slice of the dashboard.</h1>
            <p className="pt-lede">React, TypeScript and styled components, built for this application.</p>
            <p className="pt-studio">
              <a href={STUDIO} target="_blank" rel="noreferrer">
                Founder of Sergio &amp; Co.
              </a>
            </p>
            <div className="pt-actions">
              <a className="pt-btn" href="#demo">
                See the demo
              </a>
              <a className="pt-btn pt-btn-secondary" href={ROLE} target="_blank" rel="noreferrer">
                The role
              </a>
            </div>
            <div className="pt-facts">
              <p className="pt-label">Porter facts, from porter.run and the job post</p>
              <ul>
                <li>PaaS in your own cloud</li>
                <li>AWS, GCP or Azure</li>
                <li>New York City</li>
              </ul>
            </div>
          </div>
        </section>

        <ThemeModeProvider>
          <section className="pt-section pt-demo" id="demo" aria-labelledby="pt-demo-title">
            <div className="pt-wrap pt-wide">
              <h2 id="pt-demo-title">One app. Status, deploys and logs together.</h2>
              <p className="pt-kicker">Concept of an app dashboard. Not Porter&apos;s UI.</p>
              <p className="pt-kicker">Sample data</p>
              <DashboardDemo />
              <p className="pt-caption">Written in styled components, the same stack named in the posting.</p>
            </div>
          </section>

          <section className="pt-section pt-system" id="system" aria-labelledby="pt-system-title">
            <div className="pt-wrap">
              <h2 id="pt-system-title">A small system, used above.</h2>
              <p className="pt-kicker">These are the tokens and components that drive the demo.</p>
              <DesignSystem />
            </div>
          </section>
        </ThemeModeProvider>

        <section className="pt-section" id="notes" aria-labelledby="pt-notes-title">
          <div className="pt-wrap">
            <h2 id="pt-notes-title">How I organized this slice</h2>
            <div className="pt-compare">
              <figure>
                <div className="pt-wire" aria-hidden="true">
                  <div className="pt-wire-tabs">
                    <span>Overview</span>
                    <span>Services</span>
                    <span>Activity</span>
                    <span>Logs</span>
                    <span>Metrics</span>
                    <span>Build</span>
                    <span>Settings</span>
                  </div>
                  <div className="pt-wire-split">
                    <div className="pt-wire-list">
                      <i />
                      <i />
                      <i />
                    </div>
                    <div className="pt-wire-far">Logs on a separate tab</div>
                  </div>
                </div>
                <figcaption>A typical tab split</figcaption>
              </figure>
              <figure>
                <div className="pt-wire pt-wire-after" aria-hidden="true">
                  <div className="pt-wire-head" />
                  <div className="pt-wire-split">
                    <div className="pt-wire-list">
                      <i />
                      <i />
                      <i />
                    </div>
                    <div className="pt-wire-main">
                      <div className="pt-wire-pipe">
                        <b />
                        <b />
                        <b />
                      </div>
                      <div className="pt-wire-logs">
                        <i />
                        <i />
                        <i />
                        <i />
                      </div>
                    </div>
                  </div>
                </div>
                <figcaption>Status, pipeline and logs in one view</figcaption>
              </figure>
            </div>
            <div className="pt-points">
              <article>
                <h3>Together</h3>
                <p>Status, services and the latest deploy sit in one view, so a change can be judged without changing tabs.</p>
              </article>
              <article>
                <h3>A readable pipeline</h3>
                <p>Build, predeploy and deploy are a single timeline, each with a duration and a state.</p>
              </article>
              <article>
                <h3>Rollback in reach</h3>
                <p>A successful deploy carries a confirmable rollback, next to the logs for that version.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="pt-section" id="work" aria-labelledby="pt-work-title">
          <div className="pt-wrap">
            <h2 id="pt-work-title">Studio work</h2>
            <p className="pt-kicker">Built by Sergio &amp; Co. with React, TypeScript and Tailwind</p>
            <div className="pt-work">
              <article className="pt-card">
                <h3>SAVRON</h3>
                <p>Brand, site and a custom business system</p>
                <p className="pt-stat">About 70% less hiring admin</p>
                <a href="https://savronmn.com" target="_blank" rel="noreferrer">
                  savronmn.com
                </a>
                <div className="pt-browsers">
                  <figure className="pt-browser">
                    <div className="pt-browser-bar" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <span>savronmn.com</span>
                    </div>
                    <Image
                      src="/projects/savron.webp"
                      alt="SAVRON barbershop website"
                      width={1360}
                      height={907}
                      sizes="(min-width: 900px) 640px, 100vw"
                      style={{ width: "100%", height: "auto" }}
                    />
                  </figure>
                  <figure className="pt-browser">
                    <div className="pt-browser-bar" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <span>SAVRON system</span>
                    </div>
                    <Image
                      src="/projects/savron-crm.webp"
                      alt="SAVRON business system"
                      width={1562}
                      height={976}
                      sizes="(min-width: 900px) 480px, 100vw"
                      style={{ width: "100%", height: "auto" }}
                    />
                  </figure>
                </div>
              </article>
              <article className="pt-card">
                <h3>NxtSeat</h3>
                <p>Booking software for barbers. Cofounder. Designed and built by Sergio.</p>
                <a href="https://nxtseat.co" target="_blank" rel="noreferrer">
                  nxtseat.co
                </a>
                <div className="pt-phone" aria-hidden="true">
                  <div className="pt-phone-screen">
                    <p>Today</p>
                    <strong>Open chairs</strong>
                    <div className="pt-phone-slots">
                      <span>10:00</span>
                      <span className="pt-on">10:45</span>
                      <span>11:30</span>
                      <span>1:15</span>
                    </div>
                    <em>Sample times</em>
                  </div>
                </div>
              </article>
            </div>
            <div className="pt-chip-block">
              <p className="pt-label">More studio work</p>
              <ul className="pt-chips">
                {MORE_WORK.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
              <a href={STUDIO} target="_blank" rel="noreferrer">
                All work at sergioatelier.co
              </a>
            </div>
            <div className="pt-chip-block">
              <p className="pt-label">How I build</p>
              <ul className="pt-chips">
                {BUILD_TOOLS.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </div>
            <p className="pt-place">Based in San Francisco. Open to New York.</p>
          </div>
        </section>

        <section className="pt-section" id="plan" aria-labelledby="pt-plan-title">
          <div className="pt-wrap">
            <p className="pt-label">Proposal</p>
            <h2 id="pt-plan-title">First 30 days</h2>
            <div className="pt-plan">
              <article>
                <p>Week 1: audit the dashboard&apos;s tabs, states and empty views.</p>
              </article>
              <article>
                <p>Week 2 to 3: ship a design system for the core app view in styled components.</p>
              </article>
              <article>
                <p>Week 4: apply it to deploys, logs and rollback.</p>
              </article>
            </div>
          </div>
        </section>
      </main>
      <footer className="pt-footer">
        <div className="pt-wrap">
          <p>Independent concept. Not affiliated with Porter. Sample data throughout.</p>
          <div className="pt-footer-links">
            <a href={MAIL}>s.dpineros@gmail.com</a>
            <a href={LINKEDIN} target="_blank" rel="noreferrer">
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
    </>
  );
}
