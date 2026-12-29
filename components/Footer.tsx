import Link from "next/link";
import { SUBJECTS } from "@/lib/site";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer>
      <div>
        <Link href="/" className="logo"><Logo size={36} /></Link>
        <p>প্লে থেকে অ্যাডভান্সড পর্যন্ত বাংলায় বিজ্ঞান ও গণিত। তোমার অগ্রগতি শুধু এই ব্রাউজারেই সেভ থাকে।</p>
      </div>
      <div><h2>বিষয়</h2><ul>{SUBJECTS.map((s) => <li key={s.id}><Link href={`/subjects/${s.id}/`}>{s.name}</Link></li>)}</ul></div>
      <div><h2>শেখা</h2><ul><li><Link href="/courses/">সব কোর্স</Link></li><li><Link href="/courses/?price=free">ফ্রি কোর্স</Link></li><li><Link href="/labs/">ভার্চুয়াল ল্যাব</Link></li><li><Link href="/my/">আমার শেখা</Link></li></ul></div>
    </footer>
  );
}
