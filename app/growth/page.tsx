import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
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
          <h1>Marketing <span>&amp; growth</span></h1>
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
        <div className={styles.featuredBody}>
          <figure className={styles.featuredImage}>
            <Image src="/growth/savron-partnerships.webp" width={1320} height={790}
              sizes="(max-width: 760px) 90vw, (max-width: 1440px) 56vw, 760px"
              alt="SAVRON partner dashboard showing a company booking link, employee bookings, and the balance due" />
            <figcaption>Partner dashboard shown with sample data.</figcaption>
          </figure>
          <div className={styles.featuredDetails}>
            <dl>
              <div>
                <dt>Give each company a booking link</dt>
                <dd>Employees book through a private link with their company’s offer.</dd>
              </div>
              <div>
                <dt>Decide who pays for the perk</dt>
                <dd>Set the discount, choose eligible services and split the cost with the employer.</dd>
              </div>
              <div>
                <dt>Track bookings and balances</dt>
                <dd>The shop can see bookings by company and what each partner owes.</dd>
              </div>
            </dl>
            <a href="https://sergioatelier.co/sergio#savron">See the full product tour</a>
          </div>
        </div>
      </section>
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
