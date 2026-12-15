import type { Metadata } from "next";
import Portfolio from "@/components/Portfolio";

const title = "Sergio Piñeros | Product designer and creative director";
const description = "Colombian designer based in San Francisco. Selected work in product design, brand identity and marketing for independent businesses.";
const images = ["/story-photos/2026.jpeg"];
export const metadata: Metadata = {
  title, description,
  openGraph: { title, description, url: "/", images },
  twitter: { title, description, card: "summary_large_image", images },
};

export default function Home() {
  return <Portfolio />;
}
