import type { Metadata } from "next";
import "./omi.css";
import "./rebuild.css";
import "./editorial.css";

export const metadata: Metadata = {
  title: "Omi Health · A design study by Sergio Piñeros",
  description: "Give me a hand, human. An independent Omi Health campaign, website and interactive iOS study.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/omi" },
  openGraph: { type: "website", title: "Omi Health · A design study", description: "Explore Charlie’s report and save a question for the vet.", url: "/omi" },
  twitter: { card: "summary_large_image", title: "Omi Health · A design study", description: "Campaign, website and iOS prototype by Sergio Piñeros." },
};

export default function OmiLayout({ children }: { children: React.ReactNode }) { return children; }
