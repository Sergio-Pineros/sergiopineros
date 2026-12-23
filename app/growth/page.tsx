import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import SavronTour from "./SavronTour";
import { savron } from "./savron";
import Work from "./Work";
import styles from "./growth.module.css";

const title = "Sergio Piñeros | Growth & Product";
const description = "How I helped small businesses sell magazines, bring diners through the door and book haircuts in English and Spanish.";
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/growth" },
  openGraph: { title, description, url: "/growth", images: ["/growth/taste.webp"] },
  twitter: { card: "summary_large_image", title, description, images: ["/growth/taste.webp"] },
};

const linkedin = "https://www.linkedin.com/in/sergio-pineros-c/";

export default function Growth() {
  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <nav className={styles.bar} aria-label="Portfolio">
          <Link href="/me" className={styles.identity}><span aria-hidden="true" />Sergio Piñeros</Link>
          <span className={styles.location}>San Francisco, CA</span>
          <a href={linkedin}>Let’s talk <ArrowUpRight aria-hidden size={18} /></a>
        </nav>
        <h1>I started designing ads at 15. <span>Running a small studio taught me to follow the sale all the way from a TikTok video to a table for two.</span></h1>
        <p>These days I work across growth and product. I’ve launched a magazine issue, built a bilingual booking assistant and led a team of four at <a href="https://sergioatelier.co/">Sergio &amp; Co.</a></p>
      </header>

      <Work />

      <section id="savron" className={styles.featured} aria-labelledby="savron-title">
        <div className={styles.featuredIntro}>
          <h2 id="savron-title"><a href={savron.url}>SAVRON <ArrowUpRight aria-hidden /></a></h2>
          <p>I built four booking pages for a Minneapolis barbershop. Each gives employees a discount through their company’s link and lets the shop track bookings and balances by partner.</p>
        </div>
        <SavronTour />
      </section>

      <footer className={styles.footer}>
        <div className={styles.links}>
          <a href={linkedin}>LinkedIn <ArrowUpRight aria-hidden size={17} /></a>
          <a href="https://www.instagram.com/serg.writes/">Writing &amp; design on Instagram <ArrowUpRight aria-hidden size={17} /></a>
        </div>
        <Link href="/me" className={styles.footerWordmarkLink} aria-label="Sergio’s home page">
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
