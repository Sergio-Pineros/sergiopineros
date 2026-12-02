import type { Metadata } from "next";
import { Fragment } from "react";
import { Inter_Tight } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import AppScreen from "@/components/omi/AppScreen";
import BeforeSick from "@/components/omi/BeforeSick";
import Reveal from "@/components/omi/Reveal";
import "./omi.css";

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-om-inter-tight",
  display: "swap",
});

const title = "For Omi Health: a year two screen by Sergio Piñeros";
const description =
  "An independent concept for Omi Health's Design Engineer role: a year two results screen for the iOS app, built as real React, and a website explainer. By Sergio Piñeros.";
const ogDescription = "An independent concept. Not affiliated with Omi Health.";
const url = "https://www.sergiopineros.com/omi";
const studio = "https://sergioatelier.co/";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: false },
  alternates: { canonical: url },
  openGraph: {
    title,
    description: ogDescription,
    type: "website",
    url,
    siteName: "Sergio Piñeros",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const haloDots = (() => {
  const rand = mulberry32(20261201);
  const dots: { cx: number; cy: number; r: number; o: number }[] = [];
  const cx = 320;
  const cy = 320;
  const maxR = 250;
  let guard = 0;
  while (dots.length < 780 && guard < 9000) {
    guard += 1;
    const angle = rand() * Math.PI * 2;
    const radius = maxR * rand() ** 0.72;
    dots.push({
      cx: cx + Math.cos(angle) * radius,
      cy: cy + Math.sin(angle) * radius,
      r: 0.6 + rand(),
      o: Math.max(0.12, Math.min(0.88, 0.18 + rand() * 0.62 * (1 - radius / maxR))),
    });
  }
  return dots;
})();

const blob = { x: 452, y: 170 };

const heroWords = ["What", "changed", "since", "last", "year?"];

function OmiMark() {
  return (
    <svg
      className="om-logo"
      xmlns="http://www.w3.org/2000/svg"
      width="50.6"
      height="20"
      viewBox="0 0 97.5914 38.565"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M80.9547 16.683C80.9547 8.50235 77.6063 4.5099 71.1659 4.5099C66.9864 4.47905 63.0942 6.73896 61.1197 10.6292C58.9253 3.33462 49.7565 2.80725 45.1875 7.51026C43.7442 8.85908 43.5764 11.7409 41.2201 11.844C39.8732 11.844 38.9293 10.7382 38.9293 9.60146C38.9293 8.46475 39.8549 7.32419 41.2201 7.31069C41.7098 7.30587 42.1514 7.50255 42.5216 7.76769C42.8928 8.03379 43.4077 7.77443 43.4077 7.31744V6.00912C43.4077 5.8269 43.2602 5.67842 43.077 5.67842H38.3277C38.1455 5.67842 37.997 5.82593 37.997 6.00912V37.6113H43.4067V19.1936C43.4067 12.2383 46.2403 8.70193 50.6194 8.70193C54.2252 8.70193 56.8013 10.8915 56.8013 17.1988V37.6113H62.214V17.9093C62.214 11.8527 65.1758 8.70193 69.3601 8.70193C72.9032 8.70193 75.5421 10.8915 75.5421 17.1361V37.6113H75.545V37.6181H80.9508V16.6839L80.9547 16.683ZM94.0813 0.0373078C92.8096 0.23399 91.7857 1.25018 91.5774 2.51994C91.509 2.93837 91.5263 3.3433 91.616 3.72028C91.8763 4.67958 91.0992 5.7006 90.1023 5.67842H86.8445C86.6623 5.67842 86.5138 5.82593 86.5138 6.00912V37.6171H91.9236V7.48038C91.9236 7.06773 92.0875 6.67244 92.3786 6.38031C93.1229 5.56562 94.1372 6.20098 95.0753 6.01394C96.3344 5.80569 97.3497 4.78949 97.5512 3.52938C97.8809 1.47193 96.1358 -0.27989 94.0803 0.0373078H94.0813ZM32.8264 16.0418C30.3919 6.18652 18.7376 1.25018 10.2012 6.75824C4.17441 10.3515 -0.728184 17.8843 0.0893964 24.9484C0.264868 26.4621 0.633165 27.8283 1.13548 29.0537C1.22996 29.2841 1.55776 29.2957 1.66189 29.0701C1.94245 28.4646 2.48815 27.9826 3.21221 27.8129C4.22069 27.5767 5.2793 28.0751 5.74208 29.0016C6.35719 30.2328 5.75751 31.6877 4.50221 32.1505C4.19369 32.2642 3.87553 32.3067 3.56797 32.2855C3.31826 32.2691 3.16786 32.5593 3.32501 32.754C5.11443 34.9763 7.29818 36.4235 9.02783 37.2102C21.2337 43.1975 35.8103 28.1089 32.8254 16.0418H32.8264ZM26.3995 31.9133C19.8029 35.82 11.0168 34.9416 6.71681 28.6931C5.94647 27.7165 4.85412 25.4527 4.51764 24.1627C3.22667 19.747 4.39519 15.2811 6.84215 11.1836C20.6774 2.61539 35.3842 18.3538 26.3995 31.9133Z"
        fill="currentColor"
      />
    </svg>
  );
}

const nxtRows = [
  ["10:00", "Marcus R."],
  ["10:45", "Diego L."],
  ["11:30", "Andre K."],
  ["1:15", "Sam T."],
  ["3:30", "Jordan P."],
];

export default function OmiPage() {
  return (
    <main className={`om-page ${interTight.variable}`}>
      <a className="om-skip" href="#screen">
        Skip to the screen
      </a>

      <header className="om-top">
        <div className="om-wrap om-top-inner">
          <Link href="/" className="om-name">
            Sergio Piñeros
          </Link>
          <a className="om-studio" href={studio} target="_blank" rel="noreferrer">
            Founder of Sergio &amp; Co.
          </a>
          <span className="om-spacer" />
          <span className="om-concept">
            <OmiMark />
            Concept
          </span>
          <p className="om-note om-note-bar">Independent concept. Not affiliated with Omi Health.</p>
        </div>
      </header>

      <section className="om-hero">
        <div className="om-wrap om-hero-grid">
          <div className="om-hero-copy">
            <p className="om-eyebrow">Design Engineer · Omi Health · New York</p>
            <h1 className="om-h1">
              {heroWords.map((word, index) => (
                <Fragment key={word}>
                  <span style={{ animationDelay: `${index * 60}ms` }}>{word}</span>
                  {index < heroWords.length - 1 ? " " : null}
                </Fragment>
              ))}
            </h1>
            <p className="om-lead">A year two results screen for the Omi app, built as real React. Tap through it.</p>
            <p className="om-byline">
              By Sergio Piñeros,{" "}
              <a href={studio} target="_blank" rel="noreferrer">
                founder of Sergio &amp; Co.
              </a>
            </p>
            <p className="om-note om-note-hero">Independent concept. Not affiliated with Omi Health.</p>
            <nav className="om-actions" aria-label="Page">
              <a className="om-btn" href="#screen">
                Try the screen
              </a>
              <a className="om-textlink" href="#proof">
                See what I have shipped
              </a>
            </nav>
            <ul className="om-tags">
              <li>Concept</li>
              <li>Sample data</li>
            </ul>
          </div>
          <div className="om-field" aria-hidden="true">
            <svg className="om-field-svg" viewBox="0 0 640 640">
              <g className="om-rings">
                {[78, 124, 170, 216, 262].map((radius, index) => (
                  <circle
                    key={radius}
                    cx="320"
                    cy="320"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity={0.35 - index * 0.055}
                    strokeWidth="1.25"
                  />
                ))}
              </g>
              {haloDots.map((dot) => (
                <circle key={`${dot.cx.toFixed(2)}-${dot.cy.toFixed(2)}`} cx={dot.cx} cy={dot.cy} r={dot.r} fill="currentColor" opacity={dot.o} />
              ))}
              <circle cx={blob.x} cy={blob.y} r="22" fill="#ff7543" opacity="0.2" />
              <circle cx={blob.x} cy={blob.y} r="8" fill="#ff7543" />
              <g transform={`translate(${blob.x + 18} ${blob.y - 14})`}>
                <rect width="58" height="28" rx="14" fill="#ffffff" stroke="#ebe5dd" />
                <text x="29" y="18" textAnchor="middle" fill="#b3380f" fontSize="13" fontWeight="500">
                  ALT
                </text>
              </g>
            </svg>
          </div>
        </div>
      </section>

      <AppScreen />
      <BeforeSick />

      <Reveal>
        <section className="om-block" id="proof" aria-labelledby="om-proof-title">
          <div className="om-wrap">
            <p className="om-eyebrow">03 · Designed and built</p>
            <h2 id="om-proof-title">Shipped for real businesses.</h2>

            <article className="om-product">
              <div className="om-product-copy">
                <h3>SAVRON</h3>
                <p>Barbershop web app. CRM and memberships. Built for a client.</p>
                <a href="https://savronmn.com" target="_blank" rel="noreferrer">
                  savronmn.com
                </a>
              </div>
              <div className="om-pair">
                <figure className="om-frame">
                  <div className="om-chrome" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <span>savronmn.com</span>
                  </div>
                  <Image
                    src="/projects/savron.webp"
                    alt="SAVRON barbershop website"
                    width={1360}
                    height={907}
                    sizes="(min-width: 1024px) 560px, 90vw"
                  />
                </figure>
                <figure className="om-frame">
                  <div className="om-chrome" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <span>SAVRON CRM</span>
                  </div>
                  <Image
                    src="/projects/savron-crm.webp"
                    alt="SAVRON CRM with bookings and memberships"
                    width={1562}
                    height={976}
                    sizes="(min-width: 1024px) 560px, 90vw"
                  />
                </figure>
              </div>
            </article>

            <div className="om-proof-grid">
              <article className="om-product">
                <div className="om-product-copy">
                  <h3>NxtSeat</h3>
                  <p>Booking software for barbers. My startup.</p>
                  <a href="https://nxtseat.co" target="_blank" rel="noreferrer">
                    nxtseat.co
                  </a>
                </div>
                <div className="om-nxt" aria-hidden="true">
                  <figure className="om-frame om-nxt-board">
                    <div className="om-chrome">
                      <i />
                      <i />
                      <i />
                      <span>nxtseat.co</span>
                    </div>
                    <div className="om-nxt-ui">
                      <header>
                        <strong>Thursday</strong>
                        <span>5 bookings</span>
                      </header>
                      <ul>
                        {nxtRows.map(([time, name]) => (
                          <li key={time}>
                            <time>{time}</time>
                            <span>{name}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </figure>
                  <figure className="om-frame om-nxt-phone">
                    <div className="om-nxt-shop">
                      <p>Book a chair</p>
                      <div className="om-nxt-slots">
                        <span>10:00</span>
                        <span className="is-on">10:45</span>
                        <span>11:30</span>
                      </div>
                    </div>
                  </figure>
                </div>
              </article>

              <article className="om-product">
                <div className="om-product-copy">
                  <h3>Sergio &amp; Co.</h3>
                  <p>Web, brand, strategy and systems.</p>
                  <a href={studio} target="_blank" rel="noreferrer">
                    sergioatelier.co
                  </a>
                </div>
                <div className="om-brand-pair">
                  <figure className="om-frame">
                    <div className="om-chrome" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <span>sergioatelier.co</span>
                    </div>
                    <Image
                      src="/projects/sergio-co.webp"
                      alt="Sergio and Co. studio website"
                      width={945}
                      height={630}
                      sizes="(min-width: 1024px) 480px, 90vw"
                    />
                  </figure>
                  <figure className="om-frame">
                    <div className="om-chrome" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <span>Grafti</span>
                    </div>
                    <Image
                      src="/projects/grafti.webp"
                      alt="Grafti brand and website designed by Sergio &amp; Co."
                      width={1500}
                      height={1000}
                      sizes="(min-width: 1024px) 480px, 90vw"
                    />
                  </figure>
                </div>
              </article>
            </div>

            <p className="om-process">
              I build with React, TypeScript and Tailwind in Cursor, and deploy on Vercel. This page was built the same way.
            </p>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="om-block om-about" aria-labelledby="om-about-title">
          <div className="om-wrap">
            <h2 id="om-about-title" className="om-eyebrow">
              04 · About
            </h2>
            <p>About one year running Sergio &amp; Co., freelancing since 2018. React is where I ship today.</p>
            <p>Based in San Francisco, open to New York. No sponsorship needed.</p>
            <div className="om-week">
              <p>My first week</p>
              <ul>
                <li>Sit in on a user call.</li>
                <li>Use the app end to end.</li>
                <li>Ship one small fix.</li>
              </ul>
            </div>
          </div>
        </section>
      </Reveal>

      <footer className="om-foot">
        <div className="om-wrap">
          <nav className="om-foot-links" aria-label="Contact">
            <a className="om-btn" href="mailto:s.dpineros@gmail.com?subject=Omi%20Health%20Design%20Engineer">
              Say hello
            </a>
            <a className="om-btn om-btn-line" href="https://www.linkedin.com/in/sergio-pineros-c/" target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a className="om-btn om-btn-line" href="https://omihealth.com/careers/design-engineer/" target="_blank" rel="noreferrer">
              The role
            </a>
            <a className="om-btn om-btn-line" href={studio} target="_blank" rel="noreferrer">
              Sergio &amp; Co.
            </a>
          </nav>
          <p className="om-fine">Independent concept by Sergio Piñeros. Not affiliated with Omi Health. Sample data is made up.</p>
        </div>
      </footer>
    </main>
  );
}
