import type { Metadata } from "next";
import { SubjectCard } from "@/components/SubjectCard";
import { SUBJECTS } from "@/lib/site";
export const metadata: Metadata = { title: "বিষয়" };
export default function Page() {
  return (
    <>
      <div className="page-head"><h1>চারটি বিষয়, অনেকগুলো শাখা</h1><p>একটা বিষয় বেছে নাও, তারপর যে শাখাটা জানতে ইচ্ছে করছে সেখান থেকে শুরু করো।</p></div>
      <div className="grid">{SUBJECTS.map((s) => <SubjectCard key={s.id} subject={s} />)}</div>
    </>
  );
}
