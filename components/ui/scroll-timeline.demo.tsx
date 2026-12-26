import Image from "next/image";
import ScrollTimeline from "@/components/ui/scroll-timeline";

const sampleMilestones = [
  {
    id: "1",
    date: "Q1 2026",
    title: "The Inception",
    media: (
      <Image
        src="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&q=85"
        alt="A garden trowel and soil"
        width={800}
        height={533}
        unoptimized
      />
    ),
    description: "The core team formed and the initial architecture was drafted on a napkin in a coffee shop.",
  },
  {
    id: "2",
    date: "Q2 2026",
    title: "Seed Funding",
    description: "Secured $2M in seed funding to expand the engineering team and begin rapid prototyping.",
  },
  {
    id: "3",
    date: "Q3 2026",
    title: "Alpha Release",
    description: "Launched the first closed-alpha to 100 select developers, gathering critical feedback.",
  },
  {
    id: "4",
    date: "Q4 2026",
    title: "Public Beta",
    description: "Opened the platform to the public. Experienced a 500% week-over-week user growth.",
  },
  {
    id: "5",
    date: "Q1 2027",
    title: "Global Expansion",
    description: "Closed a Series A and opened our first international office in London.",
  },
];

export default function Demo() {
  return (
    <div className="w-full bg-page text-ink">
      <div className="h-[60vh] flex flex-col items-center justify-center border-b border-neutral-100">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6">Our Journey</h1>
        <p className="text-neutral-500 motion-safe:animate-pulse text-sm font-mono uppercase tracking-widest">
          Scroll down to explore ↓
        </p>
      </div>
      <div className="py-24">
        <ScrollTimeline milestones={sampleMilestones} />
      </div>
      <div className="h-[40vh] flex items-center justify-center border-t border-neutral-100">
        <p className="text-neutral-500 font-mono text-sm uppercase tracking-widest">
          To be continued...
        </p>
      </div>
    </div>
  );
}
