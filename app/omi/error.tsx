"use client";

import Image from "next/image";
import Link from "next/link";
import "./omi.css";

export default function OmiError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="omi-page omi-recovery">
      <Image src="/omi/logo.svg" alt="Omi" width={98} height={39} />
      <h1>A small pause.</h1>
      <p>The experience couldn’t load this time. Let’s give it another try.</p>
      <div className="omi-recovery-actions">
        <button type="button" className="omi-button omi-button-blue" onClick={reset}>Try again</button>
        <Link href="/">Back to Sergio’s work</Link>
      </div>
    </main>
  );
}
