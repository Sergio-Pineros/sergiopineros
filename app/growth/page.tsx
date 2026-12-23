import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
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
        <div className={styles.intro}>
          <svg className={styles.contours} viewBox="0 0 600 400" fill="none" aria-hidden="true">
            {Array.from({length: 32}, (_, i) => (
              <path key={i} d={`M-40 ${396+i*4} C220 ${410-i*7} 220 ${20+i*10} 385 ${120+i*6} S580 ${190-i*7} 700 -40`}
                stroke="currentColor" strokeWidth="1" pathLength="1" style={{animationDelay: i*24+"ms"}} />
            ))}
          </svg>
          <h1>I learned how to grow a business by working with small teams.</h1>
          <p>I started designing ads at 15. Later, I led a team of four at <a href="https://sergioatelier.co/">Sergio &amp; Co.</a> We worked with owners to bring diners through the door, sell magazines and fill empty barber chairs.</p>
        </div>
      </header>

      <Work />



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
