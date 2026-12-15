import type { Metadata } from "next";
import Campaign from "./Campaign";
import "./eragon.css";

const title = "Before you ask. | Eragon × Sergio Piñeros";
const description =
  "An independent launch concept for Eragon’s proactive agents. Explore the campaign book, the illustrations and the editable social editions.";
const images = ["/eragon/cover.jpg"];
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/eragon" },
  openGraph: { title, description, images, url: "/eragon", type: "website" },
  twitter: { title, description, images, card: "summary_large_image" },
  icons: { icon: "/eragon/mark.png", apple: "/eragon/avatar.jpg" },
};
export default function Page() {
  return <Campaign />;
}
