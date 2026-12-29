"use client";
import Link from "next/link";
import type { CourseLite } from "@/content";
import { bn } from "@/lib/format";
import { LEVELS, SUBJECTS } from "@/lib/site";
import { actions, useProgress, useReady, useStore } from "@/lib/store";
import { Cover } from "./Cover";
import { CourseCard } from "./CourseCard";
import { Rest } from "./Extra";
import { Icon } from "./Icon";

const DAYS = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র", "শনি"];

function Going({ c }: { c: CourseLite }) {
  const { done } = useStore();
  const { n, pct } = useProgress(c.slug, c.lessons);
  let next = 1;
  while (next < c.lessons && done[`${c.slug}/${next}`]) next++;
  return (
    <div className={`card go s-${c.subject}`}>
      <Cover c={c} />
      <div className="t"><h3>{c.title}</h3><div className="bar"><i style={{ width: `${pct}%` }} /></div><span className="mute small">{bn(n)}/{bn(c.lessons)} পাঠ শেষ</span></div>
      {pct === 100 ? <Link className="btn soft" href={`/certificate/?c=${c.slug}`}><Icon name="award" />সনদ</Link> : <Link className="btn" href={`/learn/${c.slug}/${next}/`}>{n ? "চালিয়ে যাও" : "শুরু করো"}</Link>}
    </div>
  );
}

export function My({ courses }: { courses: CourseLite[] }) {
  const s = useStore(), ready = useReady();
  if (!ready) return <div style={{ minHeight: 600 }} />;
  const mine = courses.filter((c) => s.enrolled[c.slug]).sort((a, b) => s.enrolled[b.slug] - s.enrolled[a.slug]);
  const saved = courses.filter((c) => s.saved.includes(c.slug));
  const suggest = courses.filter((c) => c.level === s.level && !s.enrolled[c.slug]);
  const stamps = Object.values(s.done);
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return { d, n: stamps.filter((t) => new Date(t).toDateString() === d.toDateString()).length }; });
  const bySubject = SUBJECTS.map((x) => { const own = mine.filter((c) => c.subject === x.id); return { x, total: own.reduce((a, c) => a + c.lessons, 0), n: Object.keys(s.done).filter((k) => own.some((c) => k.startsWith(c.slug + "/"))).length }; });
  return (
    <>
      <div className="page-head"><h1>{s.name ? `স্বাগতম, ${s.name}` : "আমার শেখা"}</h1></div>
      <div className="grid">
        <section className="card c4"><div className="card-head"><h3>শেষ করা পাঠ</h3></div>
          <div className="read" style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 10 }}><span className="big">{bn(stamps.length)}</span><span className="mute">এ সপ্তাহে {bn(week.reduce((a, w) => a + w.n, 0))}</span></div>
          {bySubject.map(({ x, n, total }) => <div key={x.id} className={`stat s-${x.id}`}><div><span className="mute">{x.name}</span><span>{total ? `${bn(n)}/${bn(total)}` : "শুরু হয়নি"}</span></div><div className="bar"><i style={{ width: `${total ? (n / total) * 100 : 0}%` }} /></div></div>)}
        </section>
        <section className="card c4 s-math weekcard"><h3>গত সাত দিন</h3><p className="mute small">{week.some((w) => w.n) ? "কোন দিন কয়টা পাঠ শেষ করেছ" : "একটা পাঠ শেষ করলেই এখানে দেখা যাবে"}</p>
          <div className="week">{week.map(({ d, n }, i) => <div key={i} className={i === 6 ? "today" : ""}><span>{n ? bn(n) : ""}</span><i style={{ height: `${n ? 14 + (n / Math.max(...week.map((w) => w.n))) * 190 : 6}px` }} className={n ? "" : "off"} /><span>{i === 6 ? "আজ" : DAYS[d.getDay()]}</span></div>)}</div>
        </section>
        <section className="card c4"><h3>তোমার পরিচয়</h3><p className="mute small" style={{ marginBottom: 14 }}>নামটা সনদে বসবে। সব তথ্য শুধু এই ব্রাউজারে থাকে।</p>
          <form className="stack" key={s.name + s.level} onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); actions.profile(String(f.get("name")), String(f.get("level"))); }}>
            <label className="field">নাম<input name="name" defaultValue={s.name} maxLength={60} required autoComplete="name" /></label>
            <label className="field">লেভেল<select name="level" defaultValue={s.level}><option value="">বেছে নাও</option>{LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
            <button className="btn">সেভ করো</button>
          </form>
        </section>
      </div>
      <section className="block" style={{ marginTop: 44 }}><div className="block-head"><h2>চলছে</h2></div>
        {mine.length ? <div className="stack">{mine.map((c) => <Going key={c.slug} c={c} />)}</div> : <div className="card empty"><h3>এখনো কোনো কোর্স নাওনি</h3><p className="mute">দুটি কোর্স একদম ফ্রি, সেখান থেকে শুরু করতে পারো।</p><Link className="btn" href="/courses/?price=free">ফ্রি কোর্স দেখো</Link></div>}
      </section>
      {saved.length > 0 && <section className="block"><div className="block-head"><h2>পছন্দের তালিকা</h2></div><div className="courses">{saved.map((c) => <CourseCard key={c.slug} c={c} />)}<Rest scene="math" title="আরও জমিয়ে রাখো" text="কোর্সের কার্ডে হৃদয় চিহ্নে চাপ দিলে সেটা এখানে এসে জমা হয়।" href="/courses/" cta="কোর্স খোঁজো" /></div></section>}
      {suggest.length > 0 && <section className="block"><div className="block-head"><h2>তোমার লেভেলের কোর্স</h2></div><div className="courses">{suggest.map((c) => <CourseCard key={c.slug} c={c} />)}<Rest scene="physics" title="সহজ বা কঠিন লাগছে?" text="ওপরে তোমার লেভেল বদলালে এই তালিকাও বদলে যাবে। অথবা সব লেভেলের কোর্স একসঙ্গে দেখো।" href="/courses/" cta="সব কোর্স" /></div></section>}
    </>
  );
}
