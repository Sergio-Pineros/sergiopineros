import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import OmiExperience from "@/components/omi/OmiExperience";
import OmiWork from "@/components/omi/OmiWork";
import "./omi.css";

const title = "Sergio × Omi Health | Design, with care";
const description = "An Omi Health design exploration by Sergio Piñeros. A working pet health experience, from understanding results to taking the next small step.";
const roleUrl = "https://speedrun-talent-network.com/jobs/design-engineer-omi-health-b321f635";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: false },
  alternates: { canonical: "https://www.sergiopineros.com/omi" },
  openGraph: { title, description, type: "website", url: "https://www.sergiopineros.com/omi", siteName: "Sergio Piñeros", locale: "en_US" },
  twitter: { card: "summary_large_image", title, description },
};

export default function OmiPage() {
  return (
    <main className="omi-page">
      <a className="omi-skip" href="#experience">Skip to the experience</a>
      <header className="omi-header">
        <a className="omi-brand" href="#top" aria-label="Omi Health design exploration, back to top">
          <Image src="/omi/logo.svg" alt="Omi" width={98} height={39} priority /><span>Health</span>
        </a>
        <nav className="omi-nav" aria-label="Explore this page"><a href="#experience">The experience</a><a href="#work">Selected work</a></nav>
        <a className="omi-header-contact" href="#sergio">Meet Sergio</a>
      </header>

      <section className="omi-hero" id="top" aria-labelledby="omi-title">
        <picture className="omi-hero-photo">
          <source media="(max-width: 650px)" srcSet="/omi/hero-portrait.webp" />
          <img src="/omi/hero-wide.webp" alt="A golden retriever leaning into a hug with their person" width={2000} height={935} fetchPriority="high" />
        </picture>
        <div className="omi-hero-shade" />
        <div className="omi-hero-copy">
          <p className="omi-eyebrow">Sergio Piñeros for Omi Health</p>
          <h1 id="omi-title">For all the<br />years ahead.</h1>
          <p className="omi-hero-description">A clearer picture of their health.<br />More room for the good stuff.</p>
          <a className="omi-button omi-button-blue" href="#experience">Explore the experience</a>
        </div>
        <div className="omi-hero-signoff">
          <span className="omi-sun" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="9" stroke="currentColor" strokeWidth="1.5" /><path d="M24 2v8m0 28v8M2 24h8m28 0h8M8.4 8.4l5.7 5.7m19.8 19.8 5.7 5.7M8.4 39.6l5.7-5.7m19.8-19.8 5.7-5.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg></span>
          <span>Made for a life<br />shared together.</span>
        </div>
        <div className="omi-hero-credit">A design &amp; code exploration</div>
      </section>

      <div className="omi-intro omi-container">
        <p>Less wondering.<br /><span>More understanding.</span></p>
        <p>I wanted to make the space between a lab result and a next step feel a little more human. Here’s what that could look like.</p>
      </div>

      <OmiExperience />

      <section className="omi-moments" aria-labelledby="omi-moments-title">
        <div className="omi-moments-photo">
          <Image src="/omi/closing.webp" alt="A dog getting a bath at home" fill sizes="(max-width: 760px) 100vw, 60vw" />
          <span className="omi-photo-caption">Even bath time.</span>
        </div>
        <div className="omi-moments-copy">
          <p className="omi-eyebrow">The feeling behind the interface</p>
          <h2 id="omi-moments-title">It all comes<br />back to them.</h2>
          <p>Behind every number is someone’s favorite walking buddy, couch thief, and reason to come home.</p>
          <p>The experience should feel that personal.</p>
          <svg className="omi-moment-sun" viewBox="0 0 80 80" fill="none" aria-hidden="true"><circle cx="40" cy="40" r="17" stroke="currentColor" strokeWidth="2" /><path d="M40 3v12m0 50v12M3 40h12m50 0h12M14 14l8 8m36 36 8 8M14 66l8-8m36-36 8-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </div>
      </section>

      <OmiWork />

      <section className="omi-about" id="sergio" aria-labelledby="omi-about-title">
        <div className="omi-about-person">
          <div className="omi-portrait"><Image src="/subimage/application/at-the-shop.webp" alt="Sergio working at SAVRON" fill sizes="(max-width: 650px) 140px, 230px" /></div>
          <p>Sergio Piñeros</p><span>Designer. Builder. Curious person.</span>
        </div>
        <div className="omi-about-copy">
          <p className="omi-eyebrow">A little about me</p>
          <h2 id="omi-about-title">I care about<br />how things feel.<br />And how they work.</h2>
          <p>I run Sergio &amp; Co., designing brands, websites, and products for real businesses. I stay with the work from the first idea to the details people actually use.</p>
          <p>Based in San Francisco. Open to New York.</p>
          <div className="omi-about-actions">
            <a className="omi-button omi-button-cream" href="https://www.linkedin.com/in/sergio-pineros-c/" target="_blank" rel="noreferrer">Let’s talk</a>
            <a className="omi-about-portfolio" href="https://sergioatelier.co/" target="_blank" rel="noreferrer">Visit Sergio &amp; Co.</a>
          </div>
        </div>
      </section>

      <footer className="omi-footer omi-container">
        <Link href="/">Sergio Piñeros</Link><p>An independent exploration for Omi Health.</p><a href={roleUrl} target="_blank" rel="noreferrer">Design Engineer role</a>
      </footer>
    </main>
  );
}
