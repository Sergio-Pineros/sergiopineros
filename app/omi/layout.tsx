import type { Metadata } from "next";
import "./omi.css";

export const metadata: Metadata = {
  title: "Omi Health · A design study by Sergio Piñeros",
  description: "A dog’s annual health report, explored through a website and interactive iOS and Android prototypes.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/omi" },
  openGraph: { type: "website", title: "Omi Health · A design study", description: "Explore Charlie’s report and save a question for the vet.", url: "/omi" },
  twitter: { card: "summary_large_image", title: "Omi Health · A design study", description: "Website, iOS and Android prototypes by Sergio Piñeros." },
};

export default function OmiLayout({ children }: { children: React.ReactNode }) { return children; }
