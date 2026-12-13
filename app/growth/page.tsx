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
        <div className={styles.heroTitle}>
          <h1>Marketing <span>&amp; Growth</span></h1>
          <a className={styles.personalLink} href="https://www.instagram.com/serg.writes/" target="_blank" rel="noopener noreferrer">Writing &amp; design on Instagram</a>
        </div>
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
