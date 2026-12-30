"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { CourseLite } from "@/content";
import { bn } from "@/lib/format";
import { classOf, LEVELS, SUBJECTS } from "@/lib/site";
import { actions, useProgress, useReady, useStore } from "@/lib/store";
import { Cover } from "./Cover";
import { CourseCard } from "./CourseCard";
import { Bar, Grow, Rest } from "./Extra";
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
      <div className="t"><h3>{c.title}</h3><Bar id={`my/${c.slug}`} pct={pct} first /><span className="mute small">{bn(n)}/{bn(c.lessons)} পাঠ শেষ</span></div>
      {pct === 100 ? <Link className="btn soft" href={`/certificate/?c=${c.slug}`}><Icon name="award" />সনদ</Link> : <Link className="btn" href={`/learn/${c.slug}/${next}/`}>{n ? "চালিয়ে যাও" : "শুরু করো"}</Link>}
    </div>
  );
}

/** সেভ হলে বোতামটাই জানায়, দুই সেকেন্ড পরে আগের লেখায় ফেরে */
function Profile({ name, level }: { name: string; level: string }) {
  const [saved, setSaved] = useState(0);
  useEffect(() => { if (!saved) return; const id = setTimeout(() => setSaved(0), 2200); return () => clearTimeout(id); }, [saved]);
  return (
    <form className="stack" onChange={() => setSaved(0)} onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); actions.profile(String(f.get("name")), String(f.get("level"))); setSaved((n) => n + 1); }}>
      <label className="field">নাম<input name="name" defaultValue={name} maxLength={60} required autoComplete="name" /></label>
      <label className="field">লেভেল<select name="level" defaultValue={level}><option value="">বেছে নাও</option>{LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
      <button className="btn" data-new={saved || undefined}>{saved ? <><Icon name="check" /><span>সেভ হয়েছে</span></> : <span>সেভ করো</span>}</button>
      <span className="sr" role="status">{saved ? "সেভ হয়েছে" : ""}</span>
    </form>
  );
}

export function My({ courses }: { courses: CourseLite[] }) {
  const s = useStore(), ready = useReady();
  if (!ready) return <div style={{ minHeight: "100dvh" }} />;
  const mine = courses.filter((c) => s.enrolled[c.slug]).sort((a, b) => s.enrolled[b.slug] - s.enrolled[a.slug]);
  const saved = courses.filter((c) => s.saved.includes(c.slug));
  const suggest = courses.filter((c) => c.level === s.level && !s.enrolled[c.slug]);
  const stamps = Object.values(s.done);
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return { d, n: stamps.filter((t) => new Date(t).toDateString() === d.toDateString()).length }; });
  const most = Math.max(...week.map((w) => w.n));
  const bySubject = SUBJECTS.map((x) => { const own = mine.filter((c) => c.subject === x.id); return { x, total: own.reduce((a, c) => a + c.lessons, 0), n: Object.keys(s.done).filter((k) => own.some((c) => k.startsWith(c.slug + "/"))).length }; });
  const busy = most > 0, free = courses.filter((c) => c.price === 0);
  return (
    <>
      <div className="page-head"><h1>{s.name ? `স্বাগতম, ${s.name}` : "আমার শেখা"}</h1></div>
      {mine.length ? <section className="running"><div className="block-head"><h2>চলছে</h2></div><div className="stack">{mine.map((c) => <Going key={c.slug} c={c} />)}</div></section>
        : <section className="running"><div className="block-head"><h2>এখান থেকে শুরু করো</h2><p className="mute">এই {bn(free.length)}টি কোর্স একদম ফ্রি।</p></div>
          <div className="stack">{free.map((c) => <div key={c.slug} className={`card go s-${c.subject}`}><Cover c={c} /><div className="t"><h3><Link href={`/courses/${c.slug}/`}>{c.title}</Link></h3><span className="mute small">{classOf(c.level)}, {bn(c.lessons)}টি পাঠ</span></div><Link className="btn" href={`/learn/${c.slug}/1/`}>প্রথম পাঠ খোলো</Link></div>)}</div></section>}
      <div className="grid stats">
        <section className={`card ${busy ? "c4" : "c8"}`}><div className="card-head"><h3>শেষ করা পাঠ</h3></div>
          <div className="read" style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 10 }}><span className="big">{bn(stamps.length)}</span><span className="mute">{busy ? `গত সাত দিনে ${bn(week.reduce((a, w) => a + w.n, 0))}` : stamps.length ? "গত সাত দিনে নতুন কিছু শেষ হয়নি" : "একটা পাঠ শেষ করলেই এখানে হিসাব শুরু হবে"}</span></div>
          <div className={busy ? undefined : "pairs"}>{bySubject.map(({ x, n, total }) => <div key={x.id} className={`stat s-${x.id}`}><div><span className="mute">{x.name}</span><span>{total ? `${bn(n)}/${bn(total)}` : "শুরু হয়নি"}</span></div><Bar id={`my/${x.id}`} pct={total ? Math.round((n / total) * 100) : 0} first /></div>)}</div>
        </section>
        {busy && <section className="card c4 s-math weekcard"><h3>গত সাত দিন</h3><p className="mute small">কোন দিন কয়টা পাঠ শেষ করেছ</p>
          <div className="week">{week.map(({ d, n }, i) => <div key={i} className={i === 6 ? "today" : ""}><span>{n ? bn(n) : ""}</span><Grow id={`week/${i}`} v={n ? Math.round(14 + (n / most) * 190) : 6} first up style={{ height: `${n ? Math.round(14 + (n / most) * 190) : 6}px` }} className={n ? "" : "off"} /><span>{i === 6 ? "আজ" : DAYS[d.getDay()]}</span></div>)}</div>
        </section>}
        <section className="card c4"><h3>তোমার পরিচয়</h3><p className="mute small" style={{ marginBottom: 14 }}>নামটা সনদে বসবে। সব তথ্য শুধু এই ব্রাউজারে থাকে।</p>
          <Profile name={s.name} level={s.level} />
        </section>
      </div>
      {saved.length > 0 && <section className="block"><div className="block-head"><h2>পছন্দের তালিকা</h2></div><div className="courses">{saved.map((c) => <CourseCard key={c.slug} c={c} />)}<Rest scene="math" title="আরও জমিয়ে রাখো" text="কোর্সের কার্ডে হৃদয় চিহ্নে চাপ দিলে সেটা এখানে এসে জমা হয়।" href="/courses/" cta="কোর্স খোঁজো" /></div></section>}
      {suggest.length > 0 && <section className="block"><div className="block-head"><h2>তোমার লেভেলের কোর্স</h2></div><div className="courses">{suggest.map((c) => <CourseCard key={c.slug} c={c} />)}<Rest scene="physics" title="সহজ বা কঠিন লাগছে?" text="ওপরে তোমার লেভেল বদলালে এই তালিকাও বদলে যাবে। অথবা সব লেভেলের কোর্স একসঙ্গে দেখো।" href="/courses/" cta="সব কোর্স" /></div></section>}
    </>
  );
}
