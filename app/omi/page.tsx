import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, Plus } from "lucide-react";
import Showcase from "@/components/omi/Showcase";

export default function OmiPage() {
  return (
    <Showcase active="Website">
      <section className="cover">
        <picture>
          <source media="(max-width: 650px)" srcSet="/omi/together-mobile.webp" />
          <img className="cover-art" src="/omi/together.webp" alt="A golden retriever leans in to lick a woman’s cheek in the afternoon sun." fetchPriority="high" />
        </picture>
        <div className="cover-copy">
          <p className="eyeline"><span className="light"/>Canine health, year by year</p>
          <h1>For all their<br/><em>tomorrows.</em></h1>
          <p>One yearly visit. A clearer picture of what’s changing inside your dog.</p>
          <Link className="button cream" href="/omi/ios">Explore a sample report <ArrowRight size={18}/></Link>
        </div>
        <a className="cover-end" href="#year-two"><ArrowDown size={16}/> The annual report</a>
      </section>
      <section id="year-two" className="report-spread">
        <div className="spread-intro">
          <p className="eyeline"><span className="light"/> Juniper’s field notes</p>
          <h2>A year in<br/><em>her life.</em></h2>
          <p>Juniper is five. Her second lab visit gives her family something new to look at. What changed since last year?</p>
          <div className="app-links"><Link href="/omi/ios">Open iOS demo <ArrowRight size={17}/></Link><Link href="/omi/android">Open Android demo <ArrowRight size={17}/></Link></div>
        </div>
        <figure className="report-photo">
          <Image src="/omi/juniper.webp" width={740} height={983} alt="Juniper, the red-haired dog featured in the sample report, resting in the grass." />
          <figcaption><span>Juniper</span><span>5 years · Sample profile</span></figcaption>
        </figure>
      </section>
      <section className="visit-story">
        <Image src="/omi/quiet-morning.webp" width={920} height={736} alt="A dog and its owner curled up together in bed."/>
        <div><p className="eyeline">How Omi works</p><h2>From one visit<br/>to the <em>next.</em></h2>
          <ol>
            <li><strong>At the visit</strong><p>A vet technician collects a blood sample and cheek swab.</p></li>
            <li><strong>When results arrive</strong><p>Read your dog’s results and care plan in the app.</p></li>
            <li><strong>A year later</strong><p>Compare both reports and save questions for your vet.</p></li>
          </ol>
        </div>
      </section>
      <details className="design-note"><summary>A note on choosing the right photo <Plus size={20}/></summary>
        <p>The middle card labels Luna a Labrador. Her photo makes that pairing look unlikely. I’d confirm the photo and breed with her owner before publishing.</p>
        <Image src="/omi/case-study-review.webp" width={1240} height={706} alt="Omi case study screenshot showing the three dog profiles, with Luna labeled Labrador in the middle."/>
      </details>
    </Showcase>
  );
}
