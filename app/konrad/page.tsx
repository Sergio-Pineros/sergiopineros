import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import "./konrad.css";

const ROLE_URL =
  "https://www.konrad.com/careers/job/8214177003?gh_jid=8214177003";
const EMAIL = "mailto:s.dpineros@gmail.com?subject=Konrad%20Group";

export const metadata: Metadata = {
  title: "For Konrad | Sergio Piñeros",
  description:
    "Sergio Piñeros applies to Konrad Group as Associate UI/UX Designer in New York. Client products from Sergio & Co., including SAVRON and NxtSeat.",
  alternates: { canonical: "/konrad" },
  robots: { index: false, follow: false },
  twitter: {
    card: "summary_large_image",
    title: "For Konrad | Sergio Piñeros",
    description:
      "Associate UI/UX Designer application. Client products from Sergio & Co.",
  },
  openGraph: {
    title: "For Konrad | Sergio Piñeros",
    description:
      "Associate UI/UX Designer application. Client products from Sergio & Co., including SAVRON and NxtSeat.",
    url: "https://www.sergiopineros.com/konrad",
    type: "website",
    locale: "en_US",
    siteName: "Sergio Piñeros",
  },
};

export default function KonradPage() {
  return (
    <main className="kd-page" id="top">
      <a className="kd-skip" href="#work">
        Skip to the work
      </a>

      <header className="kd-nav">
        <div className="kd-nav-lockup">
          <Link href="/" className="kd-name">
            Sergio Piñeros
          </Link>
          <span className="kd-times" aria-hidden="true">
            ×
          </span>
          <a
            className="kd-wordmark"
            href="https://www.konrad.com/"
            target="_blank"
            rel="noreferrer"
          >
            Konrad<span>®</span>
          </a>
        </div>
        <p className="kd-nav-note">Independent application. Not affiliated with Konrad Group.</p>
        <nav aria-label="Page">
          <a href="#work">Work</a>
          <a href="#concept">Concept</a>
          <a className="kd-nav-cta" href={EMAIL}>
            Hello
          </a>
        </nav>
      </header>

      <section className="kd-hero" aria-labelledby="kd-title">
        <div className="kd-hero-copy">
          <p className="kd-kicker">
            Associate UI/UX Designer <i /> New York
          </p>
          <h1 id="kd-title">
            <span>I design</span>
            <span>products</span>
            <span>clients ship.</span>
          </h1>
          <p className="kd-hero-line">Product designer. Sergio &amp; Co.</p>
          <div className="kd-hero-actions">
            <a className="kd-btn" href={EMAIL}>
              Write Sergio
            </a>
            <a className="kd-text-link" href="#work">
              The work
            </a>
          </div>
        </div>
        <div className="kd-hero-art" aria-hidden="true">
          <figure className="kd-device kd-browser">
            <div className="kd-chrome">
              <i />
              <i />
              <i />
              <span>savronmn.com</span>
            </div>
            <div className="kd-screen">
              <Image
                src="/projects/savron.webp"
                alt=""
                width={1360}
                height={907}
                priority
              />
            </div>
          </figure>
        </div>
      </section>

      <section className="kd-work" id="work" aria-label="Client products">
        <article className="kd-project">
          <div className="kd-project-copy">
            <p className="kd-kicker">01 Shipped</p>
            <h2>SAVRON</h2>
            <p>Barbershop web. CRM. Memberships.</p>
            <a href="https://savronmn.com" target="_blank" rel="noreferrer">
              savronmn.com
            </a>
          </div>
          <div className="kd-project-stage kd-savron-stage">
            <figure className="kd-device kd-browser kd-savron-site">
              <div className="kd-chrome" aria-hidden="true">
                <i />
                <i />
                <i />
                <span>savronmn.com</span>
              </div>
              <div className="kd-screen">
                <Image
                  src="/projects/savron.webp"
                  alt="SAVRON Barbershop and Lounge website"
                  width={1360}
                  height={907}
                  priority
                />
              </div>
            </figure>
            <figure className="kd-device kd-browser kd-savron-crm">
              <div className="kd-chrome" aria-hidden="true">
                <i />
                <i />
                <i />
                <span>SAVRON Business OS</span>
              </div>
              <div className="kd-screen">
                <Image
                  src="/projects/savron-crm.webp"
                  alt="SAVRON CRM dashboard with bookings, membership, and walk ins"
                  width={1562}
                  height={976}
                />
              </div>
            </figure>
          </div>
        </article>

        <article className="kd-project kd-project-flip">
          <div className="kd-project-copy">
            <p className="kd-kicker">02 In build</p>
            <h2>NxtSeat</h2>
            <p>Booking software for barbers.</p>
            <a href="https://nxtseat.co" target="_blank" rel="noreferrer">
              nxtseat.co
            </a>
          </div>
          <div className="kd-project-stage kd-nxt-stage">
            <figure className="kd-device kd-browser kd-nxt-board" aria-label="NxtSeat host board">
              <div className="kd-chrome" aria-hidden="true">
                <i />
                <i />
                <i />
                <span>NxtSeat · Host</span>
              </div>
              <div className="kd-screen kd-nxt-ui" aria-hidden="true">
                <header>
                  <strong>Thursday</strong>
                  <span>5 bookings</span>
                </header>
                <ul>
                  {[
                    ["10:00", "Marcus R.", "Skin fade"],
                    ["10:45", "Diego L.", "Cut + beard"],
                    ["11:30", "Andre K.", ""],
                    ["1:15", "Sam T.", "Kids cut"],
                    ["3:30", "Jordan P.", "Skin fade"],
                  ].map(([time, name, service]) => (
                    <li key={time}>
                      <time>{time}</time>
                      <span>
                        <b>{name}</b>
                        {service}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </figure>
            <figure className="kd-device kd-phone kd-nxt-phone" aria-label="NxtSeat shop site">
              <div className="kd-phone-notch" aria-hidden="true" />
              <div className="kd-screen kd-nxt-shop" aria-hidden="true">
                <p>Noir</p>
                <h3>FADE DISTRICT</h3>
                <span>Book a chair</span>
                <div className="kd-nxt-slots">
                  <i>10:00</i>
                  <i className="on">10:45</i>
                  <i>11:30</i>
                </div>
              </div>
            </figure>
            <p className="kd-caption">Product frames from the public NxtSeat site. Sample shop names.</p>
          </div>
        </article>
      </section>

      <section className="kd-concept" id="concept" aria-labelledby="kd-concept-title">
        <div className="kd-concept-intro">
          <p className="kd-kicker">Concept</p>
          <h2 id="kd-concept-title">From brief to interface.</h2>
          <p>A hospitality product, the kind of client work Konrad ships.</p>
        </div>

        <div className="kd-board">
          <input type="radio" name="kd-stage" id="kd-brief" defaultChecked />
          <input type="radio" name="kd-stage" id="kd-journey" />
          <input type="radio" name="kd-stage" id="kd-ui" />

          <div className="kd-board-tabs" aria-label="Concept stages">
            <label htmlFor="kd-brief">
              <span>01</span> Brief
            </label>
            <label htmlFor="kd-journey">
              <span>02</span> Journey
            </label>
            <label htmlFor="kd-ui">
              <span>03</span> Interface
            </label>
          </div>

          <div className="kd-stage kd-stage-brief">
            <p className="kd-stage-label">Strategy note</p>
            <h3>Hearth</h3>
            <p>A neighborhood studio. Guests need a chair, then a reason to return.</p>
            <ul>
              <li>Find a visit</li>
              <li>Hold a place</li>
              <li>Carry the membership</li>
            </ul>
          </div>

          <div className="kd-stage kd-stage-journey">
            <p className="kd-stage-label">User journey</p>
            <ol className="kd-path">
              <li>
                <span>01</span>
                <strong>Arrive</strong>
                <em>See the studio</em>
              </li>
              <li>
                <span>02</span>
                <strong>Book</strong>
                <em>Pick a time</em>
              </li>
              <li>
                <span>03</span>
                <strong>Belong</strong>
                <em>Keep the pass</em>
              </li>
            </ol>
          </div>

          <div className="kd-stage kd-stage-ui">
            <p className="kd-stage-label">Visual interface</p>
            <div className="kd-ui-row">
              <figure className="kd-device kd-phone kd-hearth-phone">
                <div className="kd-phone-notch" aria-hidden="true" />
                <div className="kd-screen kd-hearth" aria-hidden="true">
                  <header>
                    <b>HEARTH</b>
                    <span>Pass</span>
                  </header>
                  <p>Thursday · 7:30</p>
                  <h3>Floor class</h3>
                  <div className="kd-hearth-pass">
                    <span>Member</span>
                    <strong>A. Rios</strong>
                  </div>
                  <div className="kd-hearth-cta">Book again</div>
                </div>
              </figure>
              <ul className="kd-ui-notes">
                <li>
                  <span>01</span> Next visit
                </li>
                <li>
                  <span>02</span> Digital pass
                </li>
                <li>
                  <span>03</span> Book again
                </li>
              </ul>
            </div>
          </div>
        </div>
        <p className="kd-caption">Speculative exercise. Not a Konrad project. Sample names only.</p>
      </section>

      <section className="kd-hello" id="hello" aria-labelledby="kd-hello-title">
        <p className="kd-kicker">Konrad Group · New York</p>
        <h2 id="kd-hello-title">Ready for the studio.</h2>
        <div className="kd-hello-actions">
          <a className="kd-btn" href={EMAIL}>
            s.dpineros@gmail.com
          </a>
          <a
            className="kd-text-link"
            href="https://www.linkedin.com/in/sergio-pineros-c/"
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn
          </a>
        </div>
      </section>

      <footer className="kd-footer">
        <div>
          <Link href="/">Sergio Piñeros</Link>
          <p>Independent application. Not affiliated with Konrad Group.</p>
        </div>
        <div className="kd-footer-links">
          <a href="https://sergioatelier.co/" target="_blank" rel="noreferrer">
            Sergio &amp; Co.
          </a>
          <a href={ROLE_URL} target="_blank" rel="noreferrer">
            The role
          </a>
          <a
            href="https://designjobs.world/jobs/junior-ui-ux-designer-konradgroup-new-york-82862"
            target="_blank"
            rel="noreferrer"
          >
            Listing
          </a>
          <a href="https://www.konrad.com/" target="_blank" rel="noreferrer">
            konrad.com
          </a>
        </div>
      </footer>
    </main>
  );
}
