import OmiLoader from "@/components/omi/OmiLoader";
import Image from "next/image";
import Link from "next/link";
import CaseDemo from "@/components/omi/CaseDemo";
import StudyPhone from "@/components/omi/StudyPhone";

const figma = "https://www.figma.com/design/M0B4pWRou2pR5GUrTxWIFe/Untitled?node-id=";
const screens = [
  ["results", "Discover", "Compare two dated readings. A first report gives Charlie a baseline."],
  ["ask", "Care", "Explain what changed and help the owner prepare a question for the vet."],
  ["vet", "Progress", "Keep the question with the reports so both are easy to find at the visit."],
] as const;
const roadmap = [
  ["Understand the results", "Help owners explain a result and prepare for a visit.", "Measure comprehension and whether people can find and save a next step."],
  ["Care between tests", "Offer weekly observations and relevant reading for owners who want them.", "Watch voluntary check-in completion, perceived usefulness and opt-outs."],
  ["Build a health history", "Bring annual reports and vet records together as the sample grows.", "Test whether owners can find changes and whether continued use correlates with renewal."],
];
const timing = [
  ["00–05 s", "Open Charlie’s results", "Charlie’s bloodwork is back. What changed since his last test?", "39-324"],
  ["05–15 s", "Compare both years", "Tap each year to see when Charlie was tested, what the lab measured, and what changed.", "39-355"],
  ["15–25 s", "Open Ask Omi and the evidence map", "Ask Omi explains the change in plain language. The map shows which reports the explanation came from.", "39-417"],
  ["25–35 s", "Save the question", "Save a question for the vet with both readings attached. You’ll have them ready when it’s time to ask.", "39-443"],
];

export default function OmiPage() {
  return <main className="omi-study">
    <OmiLoader />
    <header className="study-nav"><Link href="/">Sergio Piñeros</Link><nav aria-label="Case study"><a href="#journey">Journey</a><a href="#roadmap">Roadmap</a><a className="study-nav-cta" href="#demo">Try the demo</a></nav></header>
    <section className="study-hero">
      <div><p className="study-label">Independent product exploration · Omi Health</p><h1>Care beyond the annual test.</h1><p>When Charlie’s bloodwork comes back, his owner can see what changed and bring a specific question to the vet.</p><a className="action" href="#demo">Try Charlie’s report</a></div>
      <figure className="study-device-stage"><StudyPhone screen="home" /></figure>
    </section>
    <section className="study-section business"><div><p className="study-label">The membership</p><h2>One test a year. A year of care.</h2></div><div><p>Omi offers annual bloodwork and a cellular aging test through partner locations, with reviewed results, a care plan and Ask Omi. It’s advertised as $1 a day and billed at $365 a year.</p><p>I explored whether optional check-ins and a record owners can bring to the vet could make the membership useful between visits. That’s a hypothesis to test with owners.</p><a href="https://omihealth.com/">Omi’s membership details</a></div><ol className="lifecycle"><li>Book a test</li><li>Read the results</li><li>Follow the plan</li><li>Compare next year</li></ol></section>
    <section className="study-section" id="journey"><p className="study-label">The product journey</p><h2>From a report to a question.</h2><div className="screen-sequence">{screens.map(([asset, title, copy]) => <figure key={asset}><StudyPhone screen={asset} /><figcaption><h3>{title}</h3><p>{copy}</p></figcaption></figure>)}</div></section>
    <section className="study-section"><p className="study-label">The working demo</p><h2>Try the results journey.</h2><CaseDemo /><div className="study-links"><a href="/omi/ios">iOS demo</a><a href="/omi/android">Android demo</a></div></section>
    <section className="study-section decisions"><div><p className="study-label">Design and engineering</p><h2>Keep the evidence nearby.</h2><dl><dt>Every comparison has a date and unit</dt><dd>Keep both readings visible. The evidence map in Figma connects them to one question.</dd><dt>The interface explains what’s available</dt><dd>The demo includes a first report, partial results, loading, an offline retry and a report awaiting vet review.</dd><dt>Lab values and home observations stay separate</dt><dd>Check-ins are optional. Native controls, visible focus and reduced-motion support keep this web prototype usable at different sizes.</dd></dl></div><figure className="study-evidence"><figcaption>How the reports connect</figcaption><dl><div><dt>December 2025</dt><dd>6.2 mg/L</dd></div><div><dt>December 2026</dt><dd>4.1 mg/L</dd></div></dl><p><strong>2.1 mg/L lower</strong><span>How does this fit with Charlie’s other results?</span></p></figure></section>
    <section className="study-section brand"><div><p className="study-label">Proposed visual direction</p><h2>Warm paper. Clear data.</h2><p>DM Sans, a cream ground and a blue accent carry the journal. Charlie’s photograph establishes whose report it is. The printed dog gives Ask Omi a quieter presence.</p><div className="swatches" aria-label="Cream, ink and blue">{["#FAF7EF","#463730","#1269B0"].map(c=><span key={c}><i style={{backgroundColor:c}}/>{c}</span>)}</div><a href={figma+"48-3"}>See typography, iconography and the mascot studies</a></div><Image src="/omi/v4/spirit.webp" width={300} height={300} alt="Blue printed illustration of a sleeping dog"/></section>
    <section className="study-section"><p className="study-label">Motion and communication</p><h2>A 35-second walkthrough.</h2><ol className="film">{timing.map(([time,scene,voice,id])=><li key={time}><span>{time}</span><div><a href={figma+id}>{scene}</a><p>{voice}</p></div></li>)}</ol><div className="campaign"><Image src="/omi/v4/campaign.webp" width={1080} height={1440} alt="Ask Omi campaign cover with Charlie and the title Bloodwork is back. What do I ask my vet?"/><p>A social cover carries the same question into the campaign. The 3:4 composition keeps the dog and headline readable in a centered crop.</p></div><a href={figma+"55-431"}>Open the Yarn recording script</a></section>
    <section className="study-section" id="roadmap"><p className="study-label">What I’d test next</p><h2>Start with the report.</h2><ol className="roadmap">{roadmap.map(([title, description, measure],i)=><li key={title}><span>V{i+1}</span><h3>{title}</h3><p>{description}</p><p>{measure}</p></li>)}</ol></section>
    <footer className="study-section closing"><h2>I’d love to build this with Omi.</h2><p>I’m excited about making preventive care more useful in the moments when dog owners have questions. I’d start by watching people use their own reports and asking vets what would make those conversations easier.</p><div className="study-links"><a href={figma+"58-2"}>Figma project</a><Link href="/">Portfolio</Link><a href="mailto:s.dpineros@gmail.com">Email me</a></div></footer>
  </main>;
}
