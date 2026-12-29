import type { Metadata } from "next";
import { Suspense } from "react";
import { LabsPage } from "@/components/Labs";
export const metadata: Metadata = { title: "ভার্চুয়াল ল্যাব" };
export default function Page() {
  return <><div className="page-head"><h1>ভার্চুয়াল ল্যাব</h1><p>আগে অনুমান করো কী হবে, তারপর করে মিলিয়ে দেখো। সব ল্যাব সবার জন্য খোলা।</p></div><Suspense><LabsPage /></Suspense></>;
}
