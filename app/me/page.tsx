import type { Metadata } from "next";
import Portfolio from "@/components/Portfolio";

const title = "Sergio Piñeros | Design & Technology";
const description = "I’m a Colombian designer and developer in San Francisco. Here’s how I went from photography and music to building software and exploring robotics.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/me" },
  twitter: { card: "summary", title, description },
  openGraph: {
    title,
    description,
    type: "website",
    url: "/me",
    locale: "en_US",
    siteName: "Sergio Piñeros",
  },
};

export default function MePage() {
  return <Portfolio />;
}
