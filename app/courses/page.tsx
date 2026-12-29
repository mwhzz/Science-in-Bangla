import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalog } from "@/components/Catalog";
import { LITE } from "@/content";
export const metadata: Metadata = { title: "সব কোর্স" };
export default function Page() {
  return <><div className="page-head"><h1>সব কোর্স</h1></div><Suspense><Catalog courses={LITE} /></Suspense></>;
}
