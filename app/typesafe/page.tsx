import type { Metadata } from "next";
import Confidence from "./Confidence";
import "./typesafe.css";

const title = "Confidence Tool | Sergio Piñeros for TypeSafe AI";
const description =
  "An interactive motion study for TypeSafe AI by Sergio Piñeros.";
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
    <main className="ts">
      <header className="ts-nav">
        <a className="ts-brand" href="https://typesafe.ai/">
          <img src="/typesafe/typesafe.svg" alt="" width="20" height="28" />
          TypeSafe AI
        </a>
        <span>Unofficial motion study</span>
      </header>
      <section className="ts-hero" aria-labelledby="ts-title">
        <div className="ts-headline">
          <h1 id="ts-title">Sure enough<br />for prod<span>.</span></h1>
          <p>Jev returns a decision with a probability. Move the threshold to see where it goes.</p>
        </div>
        <Confidence />
      </section>
      <footer className="ts-contact">
        <div>
          <strong>Sergio Piñeros</strong>
          <a href="https://sergioatelier.co/">Founder of Sergio &amp; Co.</a>
        </div>
        <a className="ts-cta" href="https://www.linkedin.com/in/sergio-pineros-c/">Let’s talk on LinkedIn</a>
      </footer>
    </main>
  );
}
