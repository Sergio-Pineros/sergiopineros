import type { Metadata } from "next";
import Portfolio from "@/components/Portfolio";

export const metadata: Metadata = {
  alternates: { canonical: "/me" },
  openGraph: {
    title: "Sergio Piñeros — artist, writer & maker",
    description: "Words, sounds, images, and questions. Step into the creative world of Colombian artist, writer, and maker Sergio Piñeros.",
    type: "website",
    url: "/me",
    locale: "en_US",
    siteName: "Sergio Piñeros",
  },
};

export default function MePage() {
  return <Portfolio />;
}
