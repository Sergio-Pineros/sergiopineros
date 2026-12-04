import type { ReactNode } from "react";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { pageVars } from "@/lib/porter/theme";
import StyledComponentsRegistry from "./registry";
import "./porter.css";

const sans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-pt-sans",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-pt-mono",
  display: "swap",
});

export default function PorterLayout({ children }: { children: ReactNode }) {
  return (
    <StyledComponentsRegistry>
      <div className={`pt-page ${sans.variable} ${mono.variable}`} style={pageVars}>
        {children}
      </div>
    </StyledComponentsRegistry>
  );
}
