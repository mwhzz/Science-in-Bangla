import Link from "next/link";
import { COURSES } from "@/content";
import { bn } from "@/lib/format";
import type { Subject } from "@/lib/site";
import { Art } from "./Art";
import { Icon } from "./Icon";

export const COVER: Record<string, string> = { math: "curve", physics: "quantum", chemistry: "flask", biology: "dna" };

export function SubjectCard({ subject }: { subject: Subject }) {
  const n = COURSES.filter((c) => c.subject === subject.id).length;
  return (
    <article className={`card subject c3 s-${subject.id}`}>
      <Link href={`/subjects/${subject.id}/`} className="glow">
        <span className="on-color"><Art name={COVER[subject.id]} /></span>
        <h3>{subject.name}</h3><span>{subject.en}</span>
      </Link>
      <ul className="topics">{subject.topics.map((t) => <li key={t.id}><Link href={`/subjects/${subject.id}/#${t.id}`}>{t.name}</Link></li>)}</ul>
      <Link className="link more" href={`/subjects/${subject.id}/`}>{bn(n)}টি কোর্স দেখো<Icon name="arrow" /></Link>
    </article>
  );
}
