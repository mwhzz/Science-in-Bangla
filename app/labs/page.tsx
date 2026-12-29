import type { Metadata } from "next";
import { LabGallery } from "@/components/LabGallery";
export const metadata: Metadata = { title: "ভার্চুয়াল ল্যাব" };
export default function Page() {
  return <><div className="page-head labs-head"><h1>ভার্চুয়াল ল্যাব</h1><p>আগে অনুমান করো কী হবে, তারপর চালিয়ে মিলিয়ে দেখো। সব ল্যাব ফ্রি।</p></div><LabGallery /></>;
}
