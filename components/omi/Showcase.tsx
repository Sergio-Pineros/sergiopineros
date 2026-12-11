import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

const views = [
  { label: "Website", href: "/omi" },
  { label: "iOS", href: "/omi/ios" },
  { label: "Android", href: "/omi/android" },
] as const;

export type Platform = "iOS" | "Android";

export default function Showcase({ active, children }: { active: Platform | "Website"; children: ReactNode }) {
  return (
    <div className="omi">
      <a className="skip" href="#omi-content">Skip to content</a>
      <header className="showcase-head">
        <Link className="brand" href="/omi" aria-label="Omi Health concept home">
          <Image src="/omi/mark.svg" width={58} height={24} alt="" /><span>Health</span>
        </Link>
        <nav className="view-switch" aria-label="Explore the concept">
          {views.map(view => <Link key={view.href} href={view.href} aria-current={active === view.label ? "page" : undefined}>{view.label}</Link>)}
        </nav>
        <Link className="credit" href="/">Sergio Piñeros <ArrowUpRight size={15} /></Link>
      </header>
      <main id="omi-content">{children}</main>
      <footer className="showcase-foot"><span>Independent concept for Omi Health</span><Link href="/">Sergio Piñeros <ArrowUpRight size={15} /></Link></footer>
    </div>
  );
}
