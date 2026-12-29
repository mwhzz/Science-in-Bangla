import Link from "next/link";
import { SubjectCard } from "@/components/SubjectCard";
import { SUBJECTS } from "@/lib/site";
export default function NotFound() {
  return <><div className="card empty" style={{ marginTop: 28 }}><h1>পাতাটা খুঁজে পাওয়া গেল না</h1><p className="mute">ঠিকানা বদলে গেছে, অথবা লিংকে ভুল আছে।</p><Link className="btn" href="/">হোমে ফেরো</Link></div><section className="block"><div className="block-head"><h2>এখান থেকে শুরু করতে পারো</h2></div><div className="grid">{SUBJECTS.map((s) => <SubjectCard key={s.id} subject={s} />)}</div></section></>;
}
