import type { Metadata } from "next";
import { Suspense } from "react";
import { Certificate } from "@/components/Certificate";
import { LITE } from "@/content";
export const metadata: Metadata = { title: "সনদ" };
export default function Page() { return <Suspense><Certificate courses={LITE} /></Suspense>; }
