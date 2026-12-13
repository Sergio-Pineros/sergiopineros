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
        <p>Sergio Piñeros <span>·</span> San Francisco</p>
        <h1>Marketing <span>&amp; growth</span></h1>
        <p className={styles.intro}>I make campaigns, short-form videos and digital experiences. Here’s some of my work, from early ideas to launch.</p>
        <div className={styles.heroLinks}>
          <a href="https://www.linkedin.com/in/sergio-pineros-c/" className={styles.cta}>Let’s talk</a>
          <a href="https://www.instagram.com/serg.writes/" target="_blank" rel="noopener noreferrer" className={styles.personalLink}>Writing &amp; design on Instagram</a>
        </div>
      </header>
      <Work />
      <footer className={styles.footer}>
        <Link href="/me">Home</Link>
      </footer>
    </main>
  );
}
