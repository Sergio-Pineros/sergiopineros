import type { Metadata } from "next";
import Confidence from "./Confidence";
import Surfaces from "./Surfaces";
import "./typesafe.css";

const title = "Confidence Tool | Sergio Piñeros for TypeSafe AI";
const description =
  "An unofficial Jev identity by Sergio Piñeros, founder of Sergio & Co.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/typesafe" },
  robots: { index: false, follow: false },
  openGraph: { title, description, url: "/typesafe", type: "website" },
  twitter: {
    title,
    description,
    card: "summary_large_image",
    images: ["/typesafe/opengraph-image"],
  },
};
export default function TypeSafePage() {
  return (
    <main className="ts" id="top">
      <a className="ts-skip" href="#instrument">
        Skip to the instrument
      </a>
      <header className="ts-nav ts-wrap">
        <a className="ts-brand" href="https://typesafe.ai/">
          <img src="/typesafe/typesafe.svg" alt="" />
          TypeSafe AI
        </a>
        <nav aria-label="Page">
          <a href="#identity">Identity</a>
          <a href="#work">Work</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>
      <section className="ts-hero ts-wrap" aria-labelledby="ts-title">
        <div className="ts-spread">
          <div className="ts-headline">
            <span className="ts-meta ts-concept">
              <i /> Unofficial concept
            </span>
            <h1 id="ts-title">
              Sure enough
              <br />
              for prod<span>.</span>
            </h1>
            <p>
              Jev returns a decision with a probability.
              <br />
              You set the threshold.
            </p>
            <div className="ts-byline">
              <b>Sergio Piñeros</b>
              <a href="https://sergioatelier.co/">
                Founder of Sergio &amp; Co.
              </a>
            </div>
          </div>
          <figure className="ts-figure">
            <div className="ts-figure-bar">
              <b>Jev</b>
              <span className="ts-meta">System One</span>
            </div>
            <div className="ts-sculpture">
              <img
                src="/typesafe/calibration.webp"
                alt="A loop of machined silver fins with a single pink calibration blade"
                width="1300"
                height="867"
                fetchPriority="high"
              />
            </div>
            <figcaption>
              <span>Confidence Tool</span>
              <span>p = 0.93</span>
            </figcaption>
          </figure>
        </div>
        <Confidence />
      </section>
      <Surfaces />
      <section id="work" className="ts-work ts-wrap">
        <div className="ts-section-title">
          <span className="ts-meta">Sergio Piñeros / Selected work</span>
          <h2>
            Three signatures<span>.</span>
          </h2>
        </div>
        <a className="ts-row" href="https://sergioatelier.co/">
          <div className="ts-studio">
            <img src="/sergio-co-mark.svg" alt="" />
          </div>
          <h3>Sergio &amp; Co.</h3>
          <p>
            Brand, websites and campaigns across wellness, barbering, beauty and
            editorial.
          </p>
          <span className="ts-external" aria-hidden="true" />
        </a>
        <a className="ts-row" href="https://17bitsrecords.vercel.app/">
          <div className="ts-record">
            <img
              loading="lazy"
              src="/story-photos/2021%2017%20bits.png"
              alt=""
            />
          </div>
          <h3>17 Bits Records</h3>
          <p>
            A record label I cofounded. I worked on creative direction and live
            shows.
          </p>
          <span className="ts-external" aria-hidden="true" />
        </a>
        <a className="ts-row" href="https://www.instagram.com/serg.writes/">
          <div className="ts-writing" aria-hidden="true">
            serg.
            <br />
            writes
          </div>
          <h3>@serg.writes</h3>
          <p>Carousels about AI, business, creativity and the inner game.</p>
          <span className="ts-external" aria-hidden="true" />
        </a>
      </section>
      <section className="ts-products ts-wrap" id="products">
        <h2>Products I’ve shipped</h2>
        <a href="https://savronmn.com/">
          <b>SAVRON</b>
          <span>Barbershop CRM and memberships</span>
        </a>
        <a href="https://nxtseat.co/">
          <b>NxtSeat</b>
          <span>Booking software for barbers</span>
        </a>
      </section>
      <footer id="contact" className="ts-wrap">
        <div>
          <span className="ts-meta">Contact / Sergio Piñeros</span>
          <h2>
            Let’s talk<span>.</span>
          </h2>
        </div>
        <div>
          <p>
            I’m early in my studio career. I’ve freelanced since 2018 and run
            Sergio &amp; Co. for about a year.
          </p>
          <a href="mailto:s.dpineros@gmail.com">s.dpineros@gmail.com</a>
          <a href="https://www.linkedin.com/in/sergio-pineros-c/">LinkedIn</a>
        </div>
      </footer>
    </main>
  );
}
