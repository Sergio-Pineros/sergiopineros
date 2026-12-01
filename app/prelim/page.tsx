import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import Link from "next/link";
import Builder from "./Builder";
import "./prelim.css";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-pr-roboto",
  display: "swap",
});

export const metadata: Metadata = {
  title: "For Prelim: a product design exploration by Sergio Piñeros",
  description:
    "An independent study of account opening for banks and credit unions. A speculative application by Sergio Piñeros for the Product Designer role at Prelim.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/prelim" },
  twitter: {
    card: "summary_large_image",
    title: "For Prelim: a product design exploration by Sergio Piñeros",
    description: "Customer application, banker desk, and a working application builder by Sergio Piñeros.",
  },
  openGraph: {
    title: "For Prelim: a product design exploration by Sergio Piñeros",
    description:
      "Customer application, banker desk, and a working application builder. Not affiliated with Prelim.",
    type: "article",
    url: "https://www.sergiopineros.com/prelim",
    siteName: "Sergio Piñeros",
    locale: "en_US",
  },
};

function Phone() {
  return (
    <div className="pr-phone" aria-hidden="true">
      <div className="pr-phone-shell">
        <div className="pr-phone-island" />
        <div className="pr-phone-status">
          <span>9:41</span>
          <span>5G</span>
        </div>
        <div className="pr-phone-app">
          <div className="pr-phone-brand">First Harbor</div>
          <h3>Open a checking account</h3>
          <ol className="pr-steps">
            <li className="done">Account</li>
            <li className="done">You</li>
            <li className="now">Identity</li>
            <li>Funding</li>
          </ol>
          <p className="pr-phone-label">Driver license</p>
          <div className="pr-ids">
            <div className="pr-id">
              <i />
              <span>Front</span>
            </div>
            <div className="pr-id back">
              <b />
              <b />
              <span>Back</span>
            </div>
          </div>
          <p className="pr-phone-label">Funding</p>
          <div className="pr-fund">
            <span>Initial deposit</span>
            <strong>$250.00</strong>
          </div>
          <div className="pr-phone-btn">Continue</div>
        </div>
      </div>
    </div>
  );
}

function Desk() {
  return (
    <div className="pr-frame pr-desk" aria-hidden="true">
      <div className="pr-chrome">
        <span className="pr-chrome-mark" />
        <strong>First Harbor</strong>
        <span>Branch operations</span>
        <em>Maya Chen</em>
      </div>
      <div className="pr-desk-grid">
        <aside className="pr-queue">
          <p>Queue</p>
          <article className="selected">
            <strong>Jamie Morgan</strong>
            <span>Checking · Identity</span>
          </article>
          <article>
            <strong>Priya Shah</strong>
            <span>Checking · Signature</span>
          </article>
          <article>
            <strong>North and Co.</strong>
            <span>Business · Funding</span>
          </article>
        </aside>
        <div className="pr-case">
          <header>
            <div>
              <h3>Jamie Morgan</h3>
              <p>Personal checking · IAO 1842</p>
            </div>
            <span className="pr-pill">In review</span>
          </header>
          <ul className="pr-kyc">
            <li className="ok">Identity verified</li>
            <li className="ok">KYC passed</li>
            <li className="ok">Signature collected</li>
            <li className="ok">Funding $250 received</li>
            <li>Core not sent</li>
          </ul>
          <div className="pr-docs">
            <figure>
              <div className="pr-id mini">
                <i />
              </div>
              <figcaption>License</figcaption>
            </figure>
            <figure>
              <svg className="pr-sign" viewBox="0 0 160 48" aria-hidden="true">
                <path d="M8 30c18-22 28 16 46 2 14-10 18-22 28-8 8 12 18 8 34-6 10-9 22-4 36 8" />
              </svg>
              <figcaption>Signature</figcaption>
            </figure>
          </div>
          <div className="pr-actions">
            <span className="ghost">Fund account</span>
            <span className="primary">Send to core</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PrelimPage() {
  return (
    <main className={`pr-page ${roboto.variable}`}>
      <header className="pr-top">
        <Link href="/">Sergio Piñeros</Link>
        <p>How I would design Prelim’s account opening.</p>
        <a className="pr-studio" href="https://sergioatelier.co/" target="_blank" rel="noreferrer">
          Founder of Sergio &amp; Co.
        </a>
      </header>

      <section className="pr-block">
        <h2>Customer application</h2>
        <Phone />
      </section>

      <section className="pr-block">
        <h2>Banker desk</h2>
        <Desk />
      </section>

      <section className="pr-block">
        <h2>Application builder</h2>
        <Builder />
      </section>

      <section className="pr-work">
        <h2>Work</h2>
        <a href="https://savronmn.com" target="_blank" rel="noreferrer">
          SAVRON
        </a>
        <a href="https://nxtseat.co" target="_blank" rel="noreferrer">
          NxtSeat
        </a>
      </section>

      <footer className="pr-foot">
        <a href="https://www.sergiopineros.com">sergiopineros.com</a>
        <a href="https://www.linkedin.com/in/sergio-pineros-c/" target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        <a href="mailto:s.dpineros@gmail.com">s.dpineros@gmail.com</a>
        <span>Independent exploration. Not affiliated with Prelim.</span>
      </footer>
    </main>
  );
}
