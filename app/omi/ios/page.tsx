import Link from "next/link";
import OmiExperience from "@/components/omi/OmiExperience";
export const metadata={title:"Omi Health · Interactive iOS prototype"};
export default function Page(){return <main className="omi-rebuild standalone-demo"><Link href="/omi#product">Back to the case study</Link><h1>Charlie’s journal.</h1><OmiExperience/></main>}
