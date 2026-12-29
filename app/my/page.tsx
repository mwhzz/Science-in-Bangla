import type { Metadata } from "next";
import { My } from "@/components/My";
import { LITE } from "@/content";
export const metadata: Metadata = { title: "আমার শেখা" };
export default function Page() { return <My courses={LITE} />; }
