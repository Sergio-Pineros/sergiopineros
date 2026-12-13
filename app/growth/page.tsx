import Link from "next/link";
import type { Metadata } from "next";
import SavronTour from "./SavronTour";
import Work from "./Work";
import styles from "./growth.module.css";

const title = "Marketing & Growth | Sergio Piñeros";
const description = "Six projects in social media, launches, e-commerce and partnerships, including a B2B program for a Minneapolis barbershop.";
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/growth" },
  openGraph: { title, description, url: "/growth", images: ["/growth/taste.webp"] },
  twitter: { card: "summary_large_image", title, description, images: ["/growth/taste.webp"] },
};

export default function Growth() {
  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroBar}>
          <p>Sergio Piñeros <span>·</span> San Francisco</p>
          <a href="https://www.linkedin.com/in/sergio-pineros-c/">Let’s talk</a>
        </div>
        <div className="growth-hero-intro">
          <div className="growth-hero-personal">
            <p>I’ve seen how much every sale matters to a small business. I’m excited to bring what I’ve learned helping businesses grow to the pace and possibility of a startup.</p>
            <a className={styles.personalLink} href="https://www.instagram.com/serg.writes/" target="_blank" rel="noopener noreferrer">Writing &amp; design on Instagram</a>
          </div>
          <h1>Marketing <span>&amp; Growth</span></h1>
        </div>
        <style>{`
          .growth-hero-intro { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: end; gap: clamp(28px, 6vw, 90px); padding-block: clamp(24px, 5vw, 70px) clamp(12px, 2vw, 28px); }
          .growth-hero-personal { max-width: 35rem; }
          .growth-hero-personal p { margin: 0 0 22px; font-family: var(--font-dm-sans), system-ui, sans-serif; font-weight: 300; font-size: clamp(22px, 2.55vw, 36px); line-height: 1.18; letter-spacing: -.035em; text-wrap: pretty; }
          .growth-hero-intro h1 { max-width: 7.5em; font-size: clamp(48px, 7.3vw, 106px); }
          .growth-hero-intro h1 span { display: block; }
          @media (max-width: 700px) { .growth-hero-intro { grid-template-columns: minmax(0, 1fr); gap: 32px; padding-block: 24px 12px; } .growth-hero-intro h1 { grid-row: 1; font-size: clamp(48px, 12vw, 82px); } .growth-hero-personal p { font-size: clamp(22px, 5.5vw, 30px); } }
        `}</style>
      </header>
      <Work />
      <section id="savron" className={styles.featured} aria-labelledby="savron-title">
        <div className={styles.featuredIntro}>
          <p className={styles.category}>Featured product</p>
          <h2 id="savron-title"><a href="https://savronmn.com/">SAVRON</a></h2>
          <p className={styles.featuredHeadline}>A barbershop perk for local teams.</p>
          <p className={styles.featuredSummary}>
            I designed a B2B partnerships program so Minneapolis employers could offer SAVRON haircuts as an employee benefit.
          </p>
        </div>
        <SavronTour />
      </section>
      <footer className={styles.footer}>
        <Link href="/me" className={styles.footerWordmarkLink} aria-label="Sergio — home">
          <span className={styles.footerWordmark} aria-hidden="true">
            <span className={styles.wordmarkFar} />
            <span className={styles.wordmarkNear} />
            <span className={styles.wordmarkFront} />
          </span>
        </Link>
      </footer>
    </main>
  );
}
