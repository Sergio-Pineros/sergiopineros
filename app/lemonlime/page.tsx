import type { Metadata } from "next";
import Link from "next/link";
import CaseStudies from "./CaseStudies";
import Hero from "./Hero";
import QuietHours from "./QuietHours";
import styles from "./lemonlime.module.css";

export const metadata: Metadata = {
  title: "Sergio Piñeros for LemonLime",
  description: "Sergio Piñeros’s growth work for small businesses and a barbershop pilot for LemonLime.",
  alternates: { canonical: "/lemonlime" },
  openGraph: { images: ["/growth/savron.webp"] },
};

export default function LemonLimePage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/me" className={styles.name}>Sergio Piñeros</Link>
        <nav aria-label="On this page">
          <a href="#case-studies">Case studies</a>
          <a href="#contact">Let’s talk</a>
        </nav>
      </header>

      <Hero>
        <div className={styles.heroCopy}>
          <h1 id="lemonlime-title">I wish I’d had LemonLime.</h1>
          <p>I’ve helped restaurants and barbershops bring in customers. My first test with LemonLime would be a weekday haircut perk for employees at nearby businesses.</p>
          <a className={styles.primary} href="#experiment">See the pilot plan</a>
        </div>
        <QuietHours />
      </Hero>

      <section id="experiment" className={styles.experiment} aria-labelledby="experiment-title">
        <h2 id="experiment-title">How I’d run the pilot</h2>
        <div className={styles.experimentSteps}>
          <ol>
            <li><strong>Start with 3 San Francisco barbershops.</strong> Pick quiet hours and agree on a discount with each owner.</li>
            <li><strong>Contact 5 nearby employers per shop.</strong> Give interested teams a booking link they can share with staff.</li>
            <li><strong>Track first-time bookings by employer.</strong> Ask each owner if the new appointments were worth the discount.</li>
          </ol>
        </div>
      </section>

      <section id="case-studies" className={styles.work} aria-labelledby="work-title">
        <h2 id="work-title">Case studies</h2>
        <CaseStudies />
      </section>

      <footer id="contact" className={styles.footer}>
        <div>
          <h2>Let’s talk.</h2>
          <p>I’m based in San Francisco.</p>
        </div>
        <a className={styles.primary} href="https://www.linkedin.com/in/sergio-pineros-c/">LinkedIn</a>
      </footer>
    </main>
  );
}
