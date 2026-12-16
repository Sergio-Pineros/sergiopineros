import CaseDemo from "@/components/omi/CaseDemo";

export const metadata = { title: "Omi Health · Android demo", alternates: { canonical: "/omi/android" } };

export default function Page() {
  return <main className="omi-study platform-study"><section className="study-section"><a href="/omi">Omi case study</a><h1>Charlie’s journal</h1><p>Android design · Interactive web prototype</p><CaseDemo platform="Android" /><p><a href="https://www.figma.com/design/M0B4pWRou2pR5GUrTxWIFe/Untitled?node-id=58-43">View the Android design in Figma</a></p></section></main>;
}
