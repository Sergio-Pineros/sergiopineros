import type { Metadata } from "next";
import { Bagel_Fat_One } from "next/font/google";
import Nori from "./Nori";

const noriDisplay = Bagel_Fat_One({ subsets: ["latin"], weight: "400", variable: "--font-nori-display", display: "swap" });

export const metadata: Metadata = {
  title: "Hey, Nori. | Sergio Piñeros",
  description: "An interactive expression study for the Nori A3.",
  alternates: { canonical: "/nori" },
  openGraph: { title: "Hey, Nori.", description: "An interactive expression study for the Nori A3.", url: "/nori" },
  twitter: { card: "summary", title: "Hey, Nori.", description: "An interactive expression study for the Nori A3." },
};

export default function Page() {
  return <div className={noriDisplay.variable}><Nori deepgram={Boolean(process.env.NORI_DEEPGRAM_API_KEY)} /></div>;
}
