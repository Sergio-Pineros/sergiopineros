import Image from "next/image";
import Workspace from "./workspace";
import "./landing.css";

export default function SubimagePage() {
  return (
    <main className="si">
      <header className="top">
        <Image
          unoptimized
          className="wordmark"
          src="/subimage/wordmark.svg"
          width="256"
          height="54"
          alt="Subimage"
        />
        <nav>
          <a href="#approach">Design approach</a>
          <a href="#demo">Interactive demo</a>
          <a href="/me">About me</a>
        </nav>
      </header>
      <section className="si-intro-section">
        <div className="intro">
          <div className="eyebrow">Product design by Sergio Piñeros</div>
          <h1>
            Follow the signal.
            <br />
            <span>Find the fix.</span>
          </h1>
          <p>
            Trace a security finding through the cloud graph, then review the
            changes that could resolve it.
          </p>
          <a className="start" href="#demo">
            Explore the workspace
          </a>
        </div>
        <Image
          unoptimized
          className="hero-map"
          src="/subimage/issue-map.svg"
          width="560"
          height="330"
          alt="A base image finding connects to the demo-backend workload and its proposed fix."
        />
      </section>
      <Workspace />
      <section id="approach" className="story">
        <div>
          <div className="eyebrow">The design question</div>
          <h2>
            Keep the evidence
            <br />
            in view.
          </h2>
          <p>
            Subimage already connects security evidence to prioritized issues
            and remediation. This exploration focuses on keeping that context
            visible as an engineer moves from a finding to its resolution.
          </p>
          <p>
            I wanted an engineer reviewing a fix to be able to look back at the
            original signal in one click.
          </p>
        </div>
        <div>
          {[
            [
              "Progressive disclosure",
              "Each selection opens the next layer, preserving the path you took.",
            ],
            [
              "A graph that navigates",
              "Select a node to see how the workload connects to a signal, a resource, or a proposed fix.",
            ],
            [
              "Color with a purpose",
              "Pink flags the finding, blue connects its resources, and green marks the next action.",
            ],
          ].map(([title, body]) => (
            <div className="principle" key={title}>
              <span className="swatch" aria-hidden="true" />
              <div>
                <b>{title}</b>
                <p>{body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="contact">
        <div>
          <h2>I’d love to build with you.</h2>
          <p>
            Sergio Piñeros · Product designer & creative technologist · San
            Francisco
          </p>
        </div>
        <div className="contact-links">
          <a href="mailto:s.dpineros@gmail.com">Let’s talk</a>
          <a href="/me">Portfolio</a>
        </div>
      </section>
      <footer>
        <span>Independent design exploration by Sergio Piñeros</span>
        <a href="https://www.subimage.io/" target="_blank" rel="noreferrer">
          Original Subimage product
        </a>
      </footer>
    </main>
  );
}
