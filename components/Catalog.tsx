"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import type { CourseLite } from "@/content";
import { bn } from "@/lib/format";
import { findLabs, labOf } from "@/lib/labs/list";
import { classOf, LEVELS, SUBJECTS, subjectOf, topicOf, type SubjectId } from "@/lib/site";
import { CourseCard } from "./CourseCard";
import { Rest, Suggest, Turn } from "./Extra";
import { Icon } from "./Icon";
import { play, useGlide } from "@/lib/motion";

const LAB_ROW = 4;
/** কোন শব্দ কত কাছে মিলল: নামে ০, বর্ণনায় ১, বাকি কোথাও ২, না মিললে ৯। ইংরেজি নাম মেলে শব্দের শুরু থেকে, তিন অক্ষর হলে; নইলে "pH" খুঁজলে Physics চলে আসে */
const near = (w: string, name: string, more: string, rest: string, en: string) => {
  const has = (t: string) => t.toLowerCase().includes(w);
  return has(name) ? 0 : has(more) ? 1 : has(rest) || (w.length > 2 && ` ${en.toLowerCase()}`.includes(` ${w}`)) ? 2 : 9;
};
const rank = (words: string[], ...t: [string, string, string, string]) => Math.max(0, ...words.map((w) => near(w, ...t)));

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
  const list = courses.filter((c) => (!subject || c.subject === subject) && (!topic || c.topic === topic) && (!level || c.level === level) && (!price || (price === "free") === (c.price === 0)))
    .map((c) => { const t = topicOf(c.subject, c.topic), s = subjectOf(c.subject); return { c, r: rank(words, c.title, c.subtitle, `${s.name} ${t.name} ${t.blurb}`, s.en) }; })
    .filter((x) => x.r < 9).sort((a, b) => a.r - b.r).map((x) => x.c);
  const labs = words.length ? findLabs(q, subject).flatMap((g) => g.ids.map((id) => { const l = labOf(id)!, s = subjectOf(l.subject); return { l, r: rank(words, l.name, `${l.blurb} ${l.branch}`, `${g.name} ${s.name}`, `${s.en} ${id}`) }; }))
    .filter((x) => x.r < 9 || words.join() === x.l.id).sort((a, b) => a.r - b.r).map((x) => x.l) : [];
  if (sort === "low") list.sort((a, b) => a.price - b.price);
  if (sort === "high") list.sort((a, b) => b.price - a.price);
  if (sort === "short") list.sort((a, b) => a.minutes - b.minutes);
  const seg = useRef<HTMLDivElement>(null), grid = useRef<HTMLDivElement>(null), spots = useRef<{ wide: number; at: Map<Element, [number, number]> }>(null);
  useGlide(seg, "[aria-pressed=true]", subject);
  // বাছাই বদলালে যে কার্ডের জায়গা বদলায় সে আগের দিক থেকে একটুখানি এগিয়ে এসে বসে, যে নড়েনি সে স্থির থাকে
  const keys = list.map((c) => c.slug).join();
  useLayoutEffect(() => {
    const now = [...(grid.current?.children ?? [])] as HTMLElement[], old = spots.current, wide = grid.current?.offsetWidth ?? old?.wide ?? 0;
    const at = new Map<Element, [number, number]>(now.map((x) => [x, [x.offsetLeft, x.offsetTop - grid.current!.offsetTop]])), short = (v: number) => Math.max(-18, Math.min(18, v));
    spots.current = { wide, at };
    if (!old || old.wide !== wide) return;
    const seen = now.filter((x) => { const b = x.getBoundingClientRect(); return b.height && b.top < innerHeight && b.bottom > 0; });
    for (const x of seen) {
      const a = old.at.get(x), [l, t] = at.get(x)!;
      if (a && a[0] === l && a[1] === t) continue;
      play(x, [{ opacity: a ? 0.3 : 0, translate: a ? `${short(a[0] - l)}px ${short(a[1] - t)}px` : "0 12px" }, { opacity: 1, translate: "0 0" }], { duration: 300 });
    }
  }, [keys]);
  // চাপা বোতামটা যখন নিজেই চলে যায়, কার্সর বিষয়ের বাছাইয়ে ফেরে
  const home = () => seg.current?.querySelector("button")?.focus({ preventScroll: true });
  return (
    <>
      <div className="filters">
        <div className="seg" ref={seg} role="group" aria-label="বিষয়">
          <button aria-pressed={!subject} onClick={() => set({ subject: "", topic: "" })}>সব</button>
          {SUBJECTS.map((s) => <button key={s.id} aria-pressed={subject === s.id} onClick={() => set({ subject: s.id, topic: "" })}>{s.name}</button>)}
        </div>
        <label className="find"><Icon name="search" /><span className="sr">কোর্স খোঁজো</span><input ref={box} defaultValue={q} placeholder="কোর্স খোঁজো" onChange={(e) => set({ q: e.target.value })} /></label>
        <div className="picks">
        <select className="select" aria-label="লেভেল" data-on={!!level || undefined} value={level} onChange={(e) => set({ level: e.target.value })}><option value="">সব লেভেল</option>{LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select>
        <select className="select" aria-label="দাম" data-on={!!price || undefined} value={price} onChange={(e) => set({ price: e.target.value })}><option value="">যেকোনো দাম</option><option value="free">ফ্রি</option><option value="paid">পেইড</option></select>
        <select className="select" aria-label="সাজাও" data-on={!!sort || undefined} value={sort} onChange={(e) => set({ sort: e.target.value })}><option value="">লেভেল অনুযায়ী</option><option value="low">কম দাম আগে</option><option value="high">বেশি দাম আগে</option><option value="short">ছোট কোর্স আগে</option></select>
        {subject && <select className="select late" aria-label="শাখা" data-on={!!topic || undefined} value={topic} onChange={(e) => set({ topic: e.target.value })}><option value="">সব শাখা</option>{subjectOf(subject).topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>}
        <p className="mute count" aria-live="polite"><Turn n={list.length}><b>{bn(list.length)}</b></Turn>টি কোর্স{labs.length > 0 && <>, <Turn n={labs.length}><b>{bn(labs.length)}</b></Turn>টি ল্যাব</>}</p>
        </div>
      </div>
      {/* খোঁজার সময় এই সারি সব সময় একই উঁচু, তাই টাইপ করতে করতে নিচের কোর্স ওঠানামা করে না */}
      {words.length > 0 && <section className="labhits" aria-label="মিলে যাওয়া ল্যাব">
        {labs.slice(0, LAB_ROW).map((l) => <Link key={l.id} className={`s-${l.subject}`} href={`/labs/${l.id}/`}><i><Icon name="lab" size={20} /></i><span><b>{l.name}</b><small>ফ্রি ল্যাব, {l.branch}</small></span></Link>)}
        {labs.length > LAB_ROW ? <Link className="more" href="/labs/">সব ল্যাব<Icon name="arrow" /></Link> : !labs.length && <p className="mute">এই শব্দে কোনো ল্যাব নেই। <Link href="/labs/">সব ল্যাব দেখো</Link></p>}
      </section>}
      {list.length ? <div className="courses" ref={grid}>{list.map((c) => <CourseCard key={c.slug} c={c} />)}<Rest key={subject} scene={(subject || "physics") as SubjectId} title="নিজের ক্লাস ধরে বাছো" text="কোনটা দিয়ে শুরু করবে বুঝতে না পারলে ক্লাসটা চেপে দাও।"><div className="choices">{LEVELS.map((l) => <button key={l.id} aria-pressed={level === l.id} onClick={() => { set({ q: "", subject: "", topic: "", price: "", level: level === l.id ? "" : l.id }); home(); scrollTo({ top: 0 }); }}>{classOf(l.id)}</button>)}</div></Rest></div>
        : <><div className="card empty" data-new={spots.current ? true : undefined}><h2>{labs.length ? "এ নিয়ে কোর্স এখনো নেই, ল্যাব আছে" : q.trim() ? `‘${q.trim()}’ খুঁজে কোনো কোর্স পেলাম না` : "এই বাছাইয়ে কোনো কোর্স নেই"}</h2><p className="mute">{labs.length ? "ওপরের ল্যাবটা ফ্রি, এখনই চালিয়ে দেখতে পারো।" : q.trim() ? "বানানটা একবার দেখো, অথবা ছোট একটা শব্দ লেখো।" : "একটা বাছাই বদলে দেখো, অথবা সব কোর্সে ফিরে যাও।"}</p><button className="btn" onClick={() => { home(); window.history.replaceState(null, "", location.pathname); }}>সব কোর্স দেখাও</button></div><Suggest courses={courses} title="এগুলো দেখতে পারো" /></>}
    </>
  );
}
