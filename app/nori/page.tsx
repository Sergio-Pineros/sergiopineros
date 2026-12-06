import type { Metadata } from "next";
import Nori from "./Nori";

export const metadata: Metadata = {
  title: "Hey, Nori. | Sergio Piñeros",
  description: "An interactive expression study for the Nori A3.",
  alternates: { canonical: "/nori" },
  openGraph: { title: "Hey, Nori.", description: "An interactive expression study for the Nori A3.", url: "/nori" },
  twitter: { card: "summary", title: "Hey, Nori.", description: "An interactive expression study for the Nori A3." },
};

export default function Page() {
  return <Nori deepgram={Boolean(process.env.NORI_DEEPGRAM_API_KEY)} />;
}
