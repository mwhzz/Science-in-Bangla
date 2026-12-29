import type { Metadata } from "next";
import { Checkout } from "@/components/Cart";
import { LITE } from "@/content";
export const metadata: Metadata = { title: "চেকআউট" };
export default function Page() { return <><div className="page-head"><h1>চেকআউট</h1></div><Checkout courses={LITE} /></>; }
