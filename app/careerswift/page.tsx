import type { Metadata } from "next";
import Link from "next/link";
import RoleFit from "@/components/careerswift/RoleFit";
import "./careerswift.css";

const title = "Role Fit, a Careerswift concept by Sergio Piñeros";
const description =
  "Independent product design concept for Careerswift. Sergio Piñeros, product designer.";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: false },
  alternates: { canonical: "https://www.sergiopineros.com/careerswift" },
  openGraph: {
    title,
    description,
    type: "website",
    url: "https://www.sergiopineros.com/careerswift",
    siteName: "Sergio Piñeros",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function CareerswiftPage() {
  return (
    <main className="cs-page">
      <a className="cs-skip" href="#concept">Skip to concept</a>

      <header className="cs-top">
        <Link href="/">Sergio Piñeros</Link>
        <span>Product designer</span>
        <span className="cs-grow" />
        <span>Independent concept</span>
        <span>Not affiliated with Careerswift</span>
      </header>

      <section className="cs-glance" aria-label="At a glance">
        <div>
          <span>Who</span>
          <strong>Sergio Piñeros</strong>
          <p>Product designer, about 1 year</p>
        </div>
        <div>
          <span>What</span>
          <strong>Role Fit</strong>
          <p>A Careerswift workspace concept</p>
        </div>
        <div>
          <span>Why</span>
          <strong>SAVRON and NxtSeat</strong>
          <p>Shipped operator SaaS</p>
        </div>
      </section>

      <RoleFit />

      <footer className="cs-end">
        <div className="cs-why">
          <a href="https://savronmn.com" target="_blank" rel="noreferrer">
            <b>SAVRON</b>
            <span>Barbershop web app. CRM and memberships.</span>
          </a>
          <a href="https://nxtseat.co" target="_blank" rel="noreferrer">
            <b>NxtSeat</b>
            <span>Booking SaaS for barbers.</span>
          </a>
        </div>
        <nav className="cs-cta" aria-label="Contact">
          <a href="mailto:s.dpineros@gmail.com?subject=Careerswift%20%7C%20Sergio%20Pi%C3%B1eros">Email</a>
          <a className="cs-quiet" href="https://www.linkedin.com/in/sergio-pineros-c/" target="_blank" rel="noreferrer">LinkedIn</a>
          <a className="cs-quiet" href="https://jobs.ashbyhq.com/careerswift.ai/48766185-a27a-4bac-8116-db060aaea5bb" target="_blank" rel="noreferrer">The role</a>
        </nav>
        <p className="cs-fine">Not affiliated with Careerswift. Independent concept by Sergio Piñeros.</p>
      </footer>
    </main>
  );
}
