import type { Metadata } from "next";
import { CartView } from "@/components/Cart";
import { LITE } from "@/content";
export const metadata: Metadata = { title: "কার্ট" };
export default function Page() { return <><div className="page-head"><h1>কার্ট</h1></div><CartView courses={LITE} /></>; }
