"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import type { CourseLite } from "@/content";
import { bn } from "@/lib/format";
import { classOf, LEVELS, SUBJECTS, subjectOf, topicOf, type SubjectId } from "@/lib/site";
import { CourseCard } from "./CourseCard";
import { Rest, Suggest } from "./Extra";
import { Icon } from "./Icon";

export function Catalog({ courses }: { courses: CourseLite[] }) {
  const sp = useSearchParams();
  const get = (k: string) => sp.get(k) ?? "";
  const set = (patch: Record<string, string>) => {
    const n = new URLSearchParams(location.search);
    for (const [k, v] of Object.entries(patch)) { if (v) n.set(k, v); else n.delete(k); }
    window.history.replaceState(null, "", `${location.pathname}${n.size ? `?${n}` : ""}`);
  };
  const [q, subject, topic, level, price, sort] = ["q", "subject", "topic", "level", "price", "sort"].map(get);
  // ইনপুটটা রিমাউন্ট বা কন্ট্রোল করি না, নইলে বাংলা কিবোর্ডে টাইপ ভেঙে যায়
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => { if (box.current && document.activeElement !== box.current) box.current.value = q; }, [q]);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = courses.filter((c) => {
    const t = topicOf(c.subject, c.topic), s = subjectOf(c.subject);
    const text = `${c.title} ${c.subtitle} ${s.name} ${s.en} ${t.name} ${t.blurb}`.toLowerCase();
    return (!subject || c.subject === subject) && (!topic || c.topic === topic) && (!level || c.level === level)
      && (!price || (price === "free") === (c.price === 0)) && words.every((w) => text.includes(w));
  });
  if (sort === "low") list.sort((a, b) => a.price - b.price);
  if (sort === "high") list.sort((a, b) => b.price - a.price);
  if (sort === "short") list.sort((a, b) => a.minutes - b.minutes);
  return (
    <>
      <div className="filters">
        <div className="seg" role="group" aria-label="বিষয়">
          <button aria-pressed={!subject} onClick={() => set({ subject: "", topic: "" })}>সব</button>
          {SUBJECTS.map((s) => <button key={s.id} aria-pressed={subject === s.id} onClick={() => set({ subject: s.id, topic: "" })}>{s.name}</button>)}
        </div>
        <label className="find"><Icon name="search" /><span className="sr">কোর্স খোঁজো</span><input ref={box} defaultValue={q} placeholder="কোর্স খোঁজো" onChange={(e) => set({ q: e.target.value })} /></label>
        <div className="picks">
        <select className="select" aria-label="লেভেল" value={level} onChange={(e) => set({ level: e.target.value })}><option value="">সব লেভেল</option>{LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select>
        {subject && <select className="select" aria-label="শাখা" value={topic} onChange={(e) => set({ topic: e.target.value })}><option value="">সব শাখা</option>{subjectOf(subject).topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>}
        <select className="select" aria-label="দাম" value={price} onChange={(e) => set({ price: e.target.value })}><option value="">যেকোনো দাম</option><option value="free">ফ্রি</option><option value="paid">পেইড</option></select>
        <select className="select" aria-label="সাজাও" value={sort} onChange={(e) => set({ sort: e.target.value })}><option value="">লেভেল অনুযায়ী</option><option value="low">কম দাম আগে</option><option value="high">বেশি দাম আগে</option><option value="short">ছোট কোর্স আগে</option></select>
        <p className="mute" aria-live="polite">{bn(list.length)}টি কোর্স</p>
        </div>
      </div>
      {list.length ? <div className="courses">{list.map((c) => <CourseCard key={c.slug} c={c} />)}<Rest key={subject} scene={(subject || "physics") as SubjectId} title="নিজের ক্লাস ধরে বাছো" text="কোনটা দিয়ে শুরু করবে বুঝতে না পারলে ক্লাসটা চেপে দাও।"><div className="choices">{LEVELS.map((l) => <button key={l.id} aria-pressed={level === l.id} onClick={() => { set({ q: "", subject: "", topic: "", price: "", level: level === l.id ? "" : l.id }); scrollTo({ top: 0 }); }}>{classOf(l.id)}</button>)}</div></Rest></div>
        : <><div className="card empty"><h2>এমন কোর্স এখনো নেই</h2><p className="mute">অন্য শব্দ দিয়ে খোঁজো, অথবা বাছাইগুলো তুলে দাও।</p><button className="btn" onClick={() => window.history.replaceState(null, "", location.pathname)}>সব কোর্স দেখাও</button></div><Suggest courses={courses} title="এগুলো দেখতে পারো" /></>}
    </>
  );
}
