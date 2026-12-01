import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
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
    description:
      "An independent look at the applicant path, the banker workspace, and a working application builder.",
  },
  openGraph: {
    title: "For Prelim: a product design exploration by Sergio Piñeros",
    description:
      "An independent look at the applicant path, the banker workspace, and a working application builder. Not affiliated with Prelim.",
    type: "article",
    url: "https://www.sergiopineros.com/prelim",
    siteName: "Sergio Piñeros",
    locale: "en_US",
  },
};

const JOB_URL = "https://jobs.ashbyhq.com/prelim/86e1b82b-4cd3-47dd-93d8-c1cd6e1e0f07";

const offerings = [
  {
    number: "01",
    name: "Let customers open accounts online.",
    description:
      "A clear path for consumer, business and commercial applications. Identity, documents and funding sit inside the same flow.",
    kind: "online",
  },
  {
    number: "02",
    name: "Give bankers a complete onboarding workspace.",
    description:
      "Branch staff can sit with a customer, finish the application together, and keep review in one place.",
    kind: "branch",
  },
  {
    number: "03",
    name: "Support customers throughout their relationship.",
    description:
      "Address updates, beneficiary changes and product conversions use the same system, connected to the core.",
    kind: "maintenance",
  },
];

const engineCells = Array.from({ length: 35 }, (_, i) => {
  if (i === 10) return "cell-a";
  if (i === 16) return "cell-b";
  if (i === 18) return "cell-c";
  if (i === 24) return "cell-d";
  if (i % 7 === 3 || (i > 13 && i < 21)) return "on";
  return "";
});

function BrandChip({ compact = false }: { compact?: boolean }) {
  return (
    <a
      className={`pr-chip${compact ? " pr-chip-compact" : ""}`}
      href="https://prelim.com/"
      target="_blank"
      rel="noreferrer"
    >
      <Image src="/prelim/favicon.png" alt="" width={22} height={22} />
      {compact ? (
        <span>
          <strong>Visual reference</strong>
        </span>
      ) : (
        <span>
          <strong>Visual reference</strong>
          <em>Prelim mark, cited only</em>
        </span>
      )}
    </a>
  );
}

function MiniProduct({ kind }: { kind: string }) {
  const title = kind === "online" ? "Your application" : kind === "branch" ? "Banker workspace" : "Account services";
  return (
    <div className="pr-mini pr-product" aria-hidden="true">
      <div className="pr-mini-top">
        <span className="pr-bank-mark">
          <i />
        </span>
        <span>{title}</span>
        <span className="pr-mini-dots">•••</span>
      </div>
      {kind === "online" ? (
        <div className="pr-mini-body">
          <div className="pr-progress">
            <i />
            <i />
            <i />
          </div>
          <h4>Choose your account</h4>
          <div className="pr-option">
            <span className="pr-radio selected" />
            <span>Personal checking</span>
          </div>
          <div className="pr-option">
            <span className="pr-radio" />
            <span>Personal savings</span>
          </div>
          <div className="pr-mini-button">Continue</div>
        </div>
      ) : kind === "branch" ? (
        <div className="pr-mini-body">
          <h4>Applications</h4>
          <div className="pr-table-row pr-table-head">
            <span>Customer</span>
            <span>Status</span>
          </div>
          <div className="pr-table-row">
            <span>Jamie Morgan</span>
            <span className="pr-status">In review</span>
          </div>
          <div className="pr-table-row">
            <span>North and Co.</span>
            <span>In progress</span>
          </div>
          <div className="pr-table-row">
            <span>Alex Rivera</span>
            <span>Completed</span>
          </div>
        </div>
      ) : (
        <div className="pr-mini-body">
          <h4>How can we help?</h4>
          {["Update contact information", "Change a beneficiary", "Request a debit card"].map((item) => (
            <div className="pr-option" key={item}>
              <span className="pr-square" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PrelimPage() {
  return (
    <main className={`pr-page ${roboto.variable}`}>
      <a className="pr-skip" href="#builder">
        Skip to the prototype
      </a>
      <div className="pr-notice">
        <Link href="/">Sergio Piñeros · Portfolio</Link>
        <span className="pr-notice-note">Independent application. Not affiliated with Prelim.</span>
        <a href="mailto:s.dpineros@gmail.com">Contact me</a>
      </div>
      <header className="pr-nav">
        <a className="pr-study" href="#top">
          <strong>Account opening study</strong>
          <span>A speculative design by Sergio Piñeros</span>
        </a>
        <nav aria-label="Page navigation">
          <a href="#solutions">Journeys</a>
          <a href="#platform">System</a>
          <a href="#builder">Prototype</a>
        </nav>
        <a className="pr-outline" href="https://prelim.com/" target="_blank" rel="noreferrer">
          Prelim.com
        </a>
      </header>
      <section className="pr-hero pr-wrap" id="top">
        <div className="pr-hero-meta">
          <span>Independent exploration for Prelim</span>
          <span>Product Designer role</span>
        </div>
        <h1>
          <span className="pr-headline-line">
            <span>A study of</span>
          </span>{" "}
          <span className="pr-headline-line">
            <span>account</span>
          </span>{" "}
          <span className="pr-headline-line">
            <span>opening.</span>
          </span>
        </h1>
        <div className="pr-hero-bottom">
          <p>
            I wanted to design the path a person takes to open an account, the workspace a banker uses beside them, and
            the builder that lets a bank shape both. This is my independent application for the Product Designer role.
          </p>
          <a className="pr-button" href="#builder">
            Try the prototype
          </a>
        </div>
      </section>
      <section className="pr-hero-art" aria-label="Illustration of connected banking applications">
        <div className="pr-art-grid" aria-hidden="true" />
        <div className="pr-art-inner">
          <svg className="pr-flow-paths" viewBox="0 0 1000 360" preserveAspectRatio="none" aria-hidden="true">
            <path d="M 180 105 H 315 Q 340 105 340 130 V 158 Q 340 180 365 180 H 500" />
            <path d="M 180 255 H 315 Q 340 255 340 230 V 202 Q 340 180 365 180 H 500" />
            <path d="M 500 180 H 635 Q 660 180 660 158 V 130 Q 660 105 685 105 H 820" />
            <path d="M 500 180 H 635 Q 660 180 660 202 V 230 Q 660 255 685 255 H 820" />
            <g className="pr-flow-draw">
              <path pathLength="1" d="M 180 105 H 315 Q 340 105 340 130 V 158 Q 340 180 365 180 H 500" />
              <path pathLength="1" d="M 180 255 H 315 Q 340 255 340 230 V 202 Q 340 180 365 180 H 500" />
              <path pathLength="1" d="M 500 180 H 635 Q 660 180 660 158 V 130 Q 660 105 685 105 H 820" />
              <path pathLength="1" d="M 500 180 H 635 Q 660 180 660 202 V 230 Q 660 255 685 255 H 820" />
            </g>
          </svg>
          <div className="pr-art-side">
            <div className="pr-art-caption">The customer journey</div>
            <div className="pr-art-card tone-a">
              <span>01</span>
              <strong>Choose an account</strong>
              <div className="pr-art-lines">
                <i />
                <i />
              </div>
            </div>
            <div className="pr-art-card tone-b">
              <span>02</span>
              <strong>Complete application</strong>
              <div className="pr-art-lines">
                <i />
                <i />
              </div>
            </div>
          </div>
          <div className="pr-art-center">
            <div className="pr-art-caption">The configurable layer</div>
            <div className="pr-engine">
              <div className="pr-engine-label">Forms, rules, integrations</div>
              <div className="pr-engine-grid">
                {engineCells.map((name, i) => (
                  <i key={i} className={name} />
                ))}
              </div>
              <div className="pr-engine-caption">What a bank can shape</div>
            </div>
          </div>
          <div className="pr-art-side">
            <div className="pr-art-caption">The bank’s workflow</div>
            <div className="pr-art-card tone-c">
              <span>03</span>
              <strong>Verify and review</strong>
              <div className="pr-art-lines">
                <i />
                <i />
              </div>
            </div>
            <div className="pr-art-card tone-d">
              <span>04</span>
              <strong>Connect to the core</strong>
              <div className="pr-art-lines">
                <i />
                <i />
              </div>
            </div>
          </div>
        </div>
        <div className="pr-art-foot">
          <span>Illustrative product architecture</span>
          <span>Account opening across channels</span>
        </div>
      </section>
      <section className="pr-wrap pr-section" id="solutions">
        <div className="pr-section-intro">
          <span className="pr-kicker">The journeys I would design</span>
          <h2>One path from first interest to everyday account work.</h2>
        </div>
        <div className="pr-offerings">
          {offerings.map((item) => (
            <article className="pr-offer" key={item.number}>
              <div className="pr-offer-copy">
                <h3>{item.name}</h3>
                <p>{item.description}</p>
              </div>
              <MiniProduct kind={item.kind} />
            </article>
          ))}
        </div>
      </section>
      <section className="pr-dark" id="platform">
        <div className="pr-wrap pr-section">
          <div className="pr-section-intro">
            <span className="pr-kicker">How I would structure it</span>
            <h2>A builder, a rules layer, a staff workspace, and the systems the bank already uses.</h2>
          </div>
          <div className="pr-capabilities">
            <article>
              <span>UX Builder</span>
              <h3>Design the application flows.</h3>
              <p>Assemble forms with drag and drop tools, then adapt them to the products the institution actually offers.</p>
            </article>
            <article>
              <span>Rules engine</span>
              <h3>Automate decisions and approvals.</h3>
              <p>Set application logic, approval chains and document generation around the bank’s own process.</p>
            </article>
            <article>
              <span>Enterprise workspace</span>
              <h3>Give employees a place to manage applications.</h3>
              <p>Authorized staff can review submissions, complete tasks and help customers inside a role based workspace.</p>
            </article>
            <article>
              <span>Core integrations</span>
              <h3>Connect the systems the bank already relies on.</h3>
              <p>Exchange application data with core banking systems and services for verification, electronic signatures and funding.</p>
            </article>
          </div>
        </div>
      </section>
      <section className="pr-wrap pr-section" id="builder">
        <div className="pr-section-intro">
          <span className="pr-kicker">A working prototype</span>
          <h2>Change a few rules. Watch the application change with them.</h2>
        </div>
        <p className="pr-demo-lead">
          Choose an account type and a verification rule to see how those settings affect the applicant’s experience.
        </p>
        <div className="pr-builder">
          <div className="pr-builder-head">
            <strong>Application builder</strong>
            <BrandChip compact />
          </div>
          <div className="pr-builder-body">
            <div className="pr-controls">
              <h3>Configure the application</h3>
              <fieldset>
                <legend>Choose an account type</legend>
                <label>
                  <input type="radio" name="pr-account" id="pr-personal" defaultChecked /> Personal checking
                </label>
                <label>
                  <input type="radio" name="pr-account" id="pr-business" /> Business checking
                </label>
              </fieldset>
              <fieldset>
                <legend>Set application requirements</legend>
                <label>
                  <input type="checkbox" id="pr-verify" defaultChecked /> Request identity verification
                </label>
                <label>
                  <input type="checkbox" id="pr-review" /> Send application for manual review
                </label>
              </fieldset>
              <div className="pr-rule-summary">
                <span>Submission workflow</span>
                <strong className="pr-auto">Continue to configured decisioning</strong>
                <strong className="pr-manual">Route to an employee for review</strong>
              </div>
            </div>
            <div className="pr-preview">
              <div className="pr-preview-label">
                Applicant preview <span>Sample data only</span>
              </div>
              <div className="pr-form pr-product">
                <div className="pr-progress">
                  <i />
                  <i />
                  <i />
                </div>
                <h3 className="pr-personal">Open a personal checking account</h3>
                <h3 className="pr-business">Open a business checking account</h3>
                <p>Tell us about yourself to start your application.</p>
                <div className="pr-field">
                  <span>Full name</span>
                  <div>Jamie Morgan</div>
                </div>
                <div className="pr-field">
                  <span>Email address</span>
                  <div>jamie@example.com</div>
                </div>
                <div className="pr-field pr-business">
                  <span>Legal business name</span>
                  <div>Example Company LLC</div>
                </div>
                <div className="pr-field pr-business">
                  <span>Business structure</span>
                  <div>Limited liability company</div>
                </div>
                <div className="pr-verification">
                  <strong>Identity verification</strong>
                  <span>Have your identification document ready.</span>
                </div>
                <div className="pr-review-note">Your application will be reviewed by a bank employee after submission.</div>
                <div className="pr-preview-button" aria-hidden="true">
                  Continue application
                </div>
              </div>
            </div>
          </div>
        </div>
        <p className="pr-disclaimer">
          This prototype illustrates configurable forms and rules described in{" "}
          <a href="https://docs.prelim.com/docs/what-is-prelim" target="_blank" rel="noreferrer">
            Prelim’s documentation
          </a>
          . It is not connected to banking systems and does not collect personal information.
        </p>
      </section>
      <section className="pr-final">
        <div className="pr-wrap">
          <h2>I would like to design this kind of product with the Prelim team.</h2>
          <div className="pr-final-actions">
            <a className="pr-button" href="mailto:s.dpineros@gmail.com">
              Email Sergio
            </a>
            <a className="pr-outline" href={JOB_URL} target="_blank" rel="noreferrer">
              Read the role
            </a>
          </div>
        </div>
      </section>
      <footer className="pr-footer pr-wrap">
        <div className="pr-footer-brand">
          <div className="pr-footer-name">Sergio Piñeros</div>
          <BrandChip />
          <p>
            An independent design concept by Sergio Piñeros.
            <br />
            Created as a portfolio exploration. Not affiliated with Prelim.
          </p>
        </div>
        <div className="pr-footer-links">
          <a href="https://prelim.com/" target="_blank" rel="noreferrer">
            Official website
          </a>
          <a href="https://docs.prelim.com/docs/what-is-prelim" target="_blank" rel="noreferrer">
            Product documentation
          </a>
          <a href={JOB_URL} target="_blank" rel="noreferrer">
            Product Designer role
          </a>
          <a href="mailto:s.dpineros@gmail.com">Get in touch with the designer</a>
        </div>
      </footer>
    </main>
  );
}
