import Link from "next/link";
import type { Metadata } from "next";
import Work from "./Work";
import styles from "./growth.module.css";

const title = "Marketing & Growth | Sergio Piñeros";
const description = "Six projects in social media, launches, e-commerce and retention, from Ecuabet in Ecuador to La Estancia in Minnesota.";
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
          <h1>Marketing <span>&amp; growth</span></h1>
          <a className={styles.personalLink} href="https://www.instagram.com/serg.writes/" target="_blank" rel="noopener noreferrer">Writing &amp; design on Instagram</a>
        </div>
      </header>
      <Work />
      <footer className={styles.footer}>
        <Link href="/me">Home</Link>
        <div className={styles.footerWordmark} role="img" aria-label="Sergio">
          <span className={styles.wordmarkTop} aria-hidden="true" />
          <span className={styles.wordmarkMiddle} aria-hidden="true" />
          <span className={styles.wordmarkBottom} aria-hidden="true" />
        </div>
      </footer>
    </main>
  );
}
