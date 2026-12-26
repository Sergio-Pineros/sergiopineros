"use client";

import { useRef, useState, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, BookOpenText } from "lucide-react";
import { InstagramIcon, LinkedInIcon } from "@/components/SocialIcons";
import { ThemeProvider } from "next-themes";
import ScreenLoader from "@/components/ScreenLoader";
import dynamic from "next/dynamic";
import PortfolioTimeline from "@/components/PortfolioTimeline";
import { CREATIVE_LINKS } from "@/lib/projects";
import { PowerKey } from "@/components/ui/power-key";

// The interactive desktop (including its wallpaper and galleries) is optional.
// Do not ship its JavaScript with the initial homepage.
const StudioDesktop = dynamic(() => import("@/components/StudioDesktop"), {
  ssr: false,
  loading: () => null,
});

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Portfolio() {
  const rootRef = useRef<HTMLDivElement>(null);
  const desktopEntryRef = useRef<HTMLSpanElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [desktopOrigin, setDesktopOrigin] = useState<DOMRect | null>(null);
  const handleLoaderComplete = useCallback(() => setLoaded(true), []);
  const closeDesktop = useCallback(() => setDesktopOpen(false), []);

  useGSAP(() => {
    if (!loaded || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.from(".hero-headline", { y: 24, opacity: 0, duration: 1.1, ease: "power3.out" });
    gsap.from(".site-nav", { y: -12, opacity: 0, duration: 0.7, ease: "power2.out" });
    gsap.from(".footer__logotype", {
      y: 28, opacity: 0, duration: 0.9, ease: "power3.out",
      scrollTrigger: { trigger: ".footer", start: "top 88%" },
    });
  }, { scope: rootRef, dependencies: [loaded] });

  return (
    <>
      <ScreenLoader onComplete={handleLoaderComplete} />
      <div id="top" ref={rootRef} className={loaded ? "site-visible" : "site-hidden"} inert={desktopOpen}>
        <a href="#story" className="skip-link">Skip to my story</a>
        <header className="site-nav">
          <div className="site-nav__bar">
            <a href="#hero" className="nav-logo" aria-label="Sergio Piñeros home">
              <Image src="/icon.svg" alt="" width={44} height={44} className="nav-logo__mark" priority />
            </a>
            <nav className="site-nav__destinations" aria-label="Portfolio links">
              <a href="https://sergioatelier.co/" className="footer__pill" aria-label="Sergio & Co. creative studio" target="_blank" rel="noopener noreferrer" style={{ background: "var(--color-ink)", borderColor: "var(--color-ink)", color: "#fff" }}>
                <Image src="/linq/sergio-co.svg" alt="Sergio & Co." width={118} height={26} style={{ width: 118, height: "auto", filter: "brightness(0) invert(1)" }} />
              </a>
              <a href="https://sergioatelier.co/sergio" className="footer__pill" target="_blank" rel="noopener noreferrer">Work</a>
            </nav>
            <span ref={desktopEntryRef}>
              <PowerKey onPowerStart={() => { void import("@/components/StudioDesktop"); }} onPowerOn={() => {
                setDesktopOrigin(desktopEntryRef.current?.getBoundingClientRect() ?? null);
                setDesktopOpen(true);
              }} />
            </span>
          </div>
        </header>
        <main>
          <section id="hero" className="hero" aria-label="Sergio Piñeros">
            <h1 className="hero-headline">
              <span className="hero-line hero-line--opening">I’m Sergio Piñeros.</span>{" "}
              <em className="hero-line hero-line--emphasis">I find my way</em>{" "}
              <span className="hero-line hero-line--ending">through design &amp; technology.</span>
            </h1>
            <a href="#story" className="story-arrow" aria-label="Scroll to my story">
              <ArrowDown aria-hidden="true" strokeWidth={1.4} size={28} />
            </a>
          </section>
          <PortfolioTimeline />
          <footer id="contact" className="footer">
            <div className="footer-question">
              <p>A work in <em>progress.</em></p>
              <button type="button" className="footer__pill" onClick={(event) => {
                setDesktopOrigin(event.currentTarget.getBoundingClientRect());
                setDesktopOpen(true);
              }}>
                Explore my desktop <ArrowUpRight size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="footer__logo-wrap">
              <div className="footer__logotype" role="img" aria-label="Sergio Piñeros" />
            </div>
            <nav className="footer__actions" aria-label="Contact and social links">
              <a href="https://www.linkedin.com/in/sergio-pineros-c/" className="footer__pill footer__pill--icon" aria-label="LinkedIn" title="LinkedIn" target="_blank" rel="noopener noreferrer">
                <LinkedInIcon size={21} />
              </a>
              {CREATIVE_LINKS.slice(0, 2).map((link, i) => (
                <a key={link.href} href={link.href} className="footer__pill footer__pill--icon" aria-label={link.label} title={link.label} target="_blank" rel="noopener noreferrer">
                  {i === 0 ? <BookOpenText size={21} aria-hidden="true" /> : <InstagramIcon size={21} />}
                </a>
              ))}
            </nav>
          </footer>
        </main>
      </div>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
        {desktopOpen && <StudioDesktop open={desktopOpen} onClose={closeDesktop} origin={desktopOrigin} />}
      </ThemeProvider>
    </>
  );
}
