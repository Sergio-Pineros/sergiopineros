import Link from "next/link";
import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Work from "./Work";
import styles from "./growth.module.css";

const title = "Marketing & Growth | Sergio Piñeros";
const description = "Six projects in social media, launches, e-commerce and retention, from Ecuabet in Ecuador to La Estancia in Minnesota.";
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/growth" },
  openGraph: { title, description, url: "/growth", images: ["/growth/taste.webp"] },
  twitter: { card: "summary_large_image", title, description, images: ["/growth/taste.webp"] },
};

export default function Growth() {
  return (
    <main className={styles.page}>
      <nav>
        <Link href="/" className={styles.name}>Sergio Piñeros</Link>
        <a href="#work">Work</a>
        <a href="mailto:s.dpineros@gmail.com">Email me <ArrowUpRight size={17} /></a>
      </nav>
      <header>
        <div>
          <h1>Marketing <em>&amp; growth</em></h1>
          <p>At 15, I started designing posts for Ecuabet and helped grow its Instagram to 215K followers. I later built a four-person creative studio. I’m now based in San Francisco.</p>
        </div>
        <div className={styles.photos}>
          <Image priority src="/story-photos/2025%202.jpg" alt="Taking a selfie by a yellow sports car" width={360} height={344} />
          <Image priority src="/story-photos/2025%20end.jpg" alt="Cars lined up at a rally" width={360} height={270} />
          <Image priority src="/story-photos/2025%201.jpeg" alt="Sergio in the studio" width={400} height={225} />
        </div>
      </header>
      <Work />
      <footer>
        <h2>Let’s talk.</h2>
        <a href="mailto:s.dpineros@gmail.com">s.dpineros@gmail.com <ArrowUpRight size={20} /></a>
        <a href="https://www.linkedin.com/in/sergio-pineros-c/">LinkedIn <ArrowUpRight size={18} /></a>
        <a href="https://sergioatelier.co/work">Sergio &amp; Co. <ArrowUpRight size={18} /></a>
      </footer>
    </main>
  );
}
