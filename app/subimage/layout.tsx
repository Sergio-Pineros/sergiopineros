import type { Metadata } from "next";

const title = "SubImage product design demo | Sergio Piñeros";
const description =
  "An interactive prototype for investigating a security finding and reviewing a proposed fix.";
const url = "https://www.sergiopineros.com/subimage";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, type: "website" },
  twitter: { card: "summary", title, description },
};

export default function SubimageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
