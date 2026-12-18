import Link from "next/link";
import OmiExperience from "@/components/omi/OmiExperience";

export const metadata = { title: "Omi Health · Interactive iOS prototype" };

export default function Page() {
  return (
    <main className="omi-rebuild standalone-demo" aria-label="Charlie’s interactive journal">
      <Link href="/omi#ios">Back to the case study</Link>
      <OmiExperience />
    </main>
  );
}
