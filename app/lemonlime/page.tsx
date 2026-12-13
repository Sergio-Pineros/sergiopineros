import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { projects } from "../growth/projects";
import styles from "./lemonlime.module.css";

export const metadata: Metadata = {
  title: "Sergio Piñeros for LemonLime",
  description: "Growth work for small businesses and a first experiment I’d run with LemonLime.",
  alternates: { canonical: "/lemonlime" },
  openGraph: { images: ["/growth/savron.webp"] },
};

const cases = [
  {
    id: "savron",
    name: "SAVRON",
    category: "B2B partnerships",
    alt: "Inside SAVRON Barbershop in Minneapolis",
    metric: { value: 4, label: "Company booking pages" },
  },
  ...projects,
];

export default function LemonLimePage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/me" className={styles.name}>Sergio Piñeros</Link>
        <nav aria-label="On this page">
          <a href="#case-studies">Case studies</a>
          <a href="mailto:s.dpineros@gmail.com">Let’s talk</a>
        </nav>
      </header>

      <section className={styles.hero} aria-labelledby="lemonlime-title">
        <div className={styles.heroCopy}>
          <p className={styles.label}>For the LemonLime team</p>
          <h1 id="lemonlime-title">I used to wish <br className={styles.desktopBreak} />this existed.</h1>
          <p>I worked with restaurant owners, barbers and shopkeepers who spent their days running the business. Finding the next customer had to fit around everything else.</p>
          <p>I wanted a tool that could find opportunities and give the owner something ready to act on. That’s what made me want to work on LemonLime.</p>
          <a className={styles.primary} href="#experiment">See what I’d try first</a>
        </div>
        <figure className={styles.heroImage}>
          <Image src="/growth/savron.webp" alt="SAVRON Barbershop and Lounge" fill priority
            sizes="(max-width: 820px) 92vw, 48vw" />
          <figcaption>SAVRON · Minneapolis</figcaption>
        </figure>
      </section>

      <section id="experiment" className={styles.experiment} aria-labelledby="experiment-title">
        <div>
          <p className={styles.label}>A first experiment in San Francisco</p>
          <h2 id="experiment-title">Fill the quiet hours.</h2>
          <p className={styles.experimentIntro}>I’d test whether a weekday haircut perk can bring in new clients for independent barbershops.</p>
        </div>
        <div className={styles.experimentSteps}>
          <ol>
            <li><strong>Start with 3 shops.</strong> Ask each owner which hours they’d like to fill and what offer they can afford.</li>
            <li><strong>Find 5 nearby employers per shop.</strong> Draft an intro for each team. Give interested employers a booking link they can share with staff.</li>
            <li><strong>Check who actually books.</strong> Track replies and first-time bookings by employer. Ask the shop whether the new appointments were worth the offer.</li>
          </ol>
          <details className={styles.example}>
            <summary>Read a sample outreach message</summary>
            <p>Hey! I’m working with a barbershop near your office. They have some room on weekday afternoons and can set up a private booking link with a discount for your team. Would you be open to sharing it with your staff?</p>
          </details>
        </div>
      </section>

      <section id="case-studies" className={styles.work} aria-labelledby="work-title">
        <h2 id="work-title">Case studies</h2>
        <div className={styles.cases}>
          {cases.map(({ id, name, category, alt, metric }) => (
            <article key={id} className={styles.case}>
              <Link href={`/growth#${id}`} className={styles.caseLink}>
                <div className={styles.caseImage} data-project={id}>
                  <Image src={`/growth/${id}.webp`} alt={alt} fill sizes="(max-width: 600px) 92vw, (max-width: 860px) 45vw, 33vw" />
                </div>
                <div className={styles.caseCopy}>
                  <p className={styles.label}>{category}</p>
                  <h3>{name}</h3>
                  <p className={styles.metric}><strong>{("prefix" in metric ? metric.prefix : "")}{metric.value}{("suffix" in metric ? metric.suffix : "")}</strong> {metric.label}</p>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <footer className={styles.footer}>
        <div>
          <h2>Let’s talk.</h2>
          <p>I’m in San Francisco and would love to hear what your customers are trying to grow.</p>
        </div>
        <a className={styles.primary} href="mailto:s.dpineros@gmail.com">Email Sergio</a>
      </footer>
    </main>
  );
}
