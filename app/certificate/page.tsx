import type { Metadata } from "next";
import { Suspense } from "react";
import { Certificate } from "@/components/Certificate";
import { LITE } from "@/content";
export const metadata: Metadata = { title: "সনদ" };
export default function Page() { return <Suspense fallback={<div style={{ minHeight: "100dvh" }} />}><Certificate courses={LITE} /></Suspense>; }
