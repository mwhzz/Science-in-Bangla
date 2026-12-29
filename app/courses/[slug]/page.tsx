import type { Metadata } from "next";
import Link from "next/link";
import { Art } from "@/components/Art";
import { Buy } from "@/components/Buy";
import { CourseCard } from "@/components/CourseCard";
import { Icon } from "@/components/Icon";
import { COURSES, courseOf, lessonsOf, lite, LITE } from "@/content";
import { bn, minutes } from "@/lib/format";
import { levelOf, subjectOf, topicOf } from "@/lib/site";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => COURSES.map((c) => ({ slug: c.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = courseOf((await params).slug)!;
  return { title: c.title, description: c.about };
}

export default async function Page({ params }: P) {
  const c = courseOf((await params).slug)!;
  const l = lite(c), s = subjectOf(c.subject), t = topicOf(c.subject, c.topic), lv = levelOf(c.level);
  const flat = lessonsOf(c);
  const more = LITE.filter((x) => x.slug !== c.slug && (x.subject === c.subject || x.level === c.level))
    .sort((a, b) => Number(b.subject === c.subject) - Number(a.subject === c.subject)).slice(0, 4);
  return (
    <div className={`s-${c.subject}`}>
      <div className="detail">
        <div>
          <div className="topics"><Link href={`/subjects/${s.id}/`}>{s.name}</Link><Link href={`/subjects/${s.id}/#${t.id}`}>{t.name}</Link></div>
          <h1>{c.title}</h1><p className="lead">{c.subtitle}</p>
          <ul className="facts"><li><Icon name="user" />{lv.name}, {lv.age}</li><li><Icon name="book" />{bn(l.lessons)}টি পাঠ</li><li><Icon name="clock" />{minutes(l.minutes)}</li>{l.hasLab && <li><Icon name="lab" />ভার্চুয়াল ল্যাব</li>}</ul>
          <section><h2>কোর্সটা নিয়ে</h2><p style={{ fontSize: "1.1rem", maxWidth: "64ch" }}>{c.about}</p></section>
          <section><h2>শেষে যা পারবে</h2><ul className="card ticks">{c.outcomes.map((o) => <li key={o}><Icon name="check" />{o}</li>)}</ul></section>
          <section><h2>পাঠের তালিকা</h2>
            {c.sections.map((sec) => (
              <details className="card cur" key={sec.title} open><summary>{sec.title}<Icon name="down" /></summary>
                {flat.filter((x) => x.section === sec.title).map((x) => {
                  const inner = <><Icon name={x.quiz ? "quiz" : x.lab ? "lab" : x.video ? "play" : "book"} /><span className="t">{x.title}</span>{x.preview && <span className="tag">ফ্রি দেখো</span>}<span className="mute small">{minutes(x.minutes)}</span></>;
                  return x.preview ? <Link className="row" key={x.id} href={`/learn/${c.slug}/${x.no}/`}>{inner}</Link> : <div className="row" key={x.id}>{inner}</div>;
                })}
              </details>))}
          </section>
          <section><h2>শুরুর আগে যা লাগবে</h2><p>{c.needs}</p></section>
        </div>
        <aside className="card buy"><div className="thumb"><Art name={c.art} /></div><div className="in"><Buy c={l} ids={flat.map((x) => x.id)} /></div></aside>
      </div>
      <section className="block"><div className="block-head"><h2>এর সঙ্গে দেখতে পারো</h2></div><div className="courses">{more.map((x) => <CourseCard key={x.slug} c={x} />)}</div></section>
    </div>
  );
}
