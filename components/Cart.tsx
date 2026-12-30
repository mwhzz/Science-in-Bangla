"use client";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CourseLite } from "@/content";
import { bn, taka } from "@/lib/format";
import { levelOf, subjectOf } from "@/lib/site";
import { actions, useReady, useStore } from "@/lib/store";
import { Cover } from "./Cover";
import { Suggest, Turn } from "./Extra";
import { Icon } from "./Icon";
import { play } from "@/lib/motion";

const Sum = ({ list }: { list: CourseLite[] }) => { const n = list.reduce((a, c) => a + c.price, 0); return <div className="total"><span>মোট</span><span className="big" style={{ fontSize: "2.2rem" }}><Turn n={n}>{taka(n)}</Turn></span></div>; };
/** ধাপ বদলে গেলে কার্সর নতুন অংশের শিরোনামে যায়, নইলে কিবোর্ড পাতার শুরুতে ফিরে যেত */
const Head = ({ now, children }: { now: boolean; children: string }) => { const ref = useRef<HTMLHeadingElement>(null); useEffect(() => { if (now) ref.current?.focus(); }, [now]); return <h2 ref={ref} tabIndex={-1}>{children}</h2>; };
const Empty = ({ courses, now = false }: { courses: CourseLite[]; now?: boolean }) => <><div className="card empty" data-new={now || undefined}><Head now={now}>কার্ট খালি</Head><p className="mute">পছন্দের কোর্স কার্টে রাখলে এখানে দেখা যাবে।</p><Link className="btn" href="/courses/">সব কোর্স দেখো</Link></div><Suggest courses={courses} title="এগুলো দিয়ে শুরু করতে পারো" /></>;

export function CartView({ courses }: { courses: CourseLite[] }) {
  const s = useStore(), ready = useReady();
  const list = courses.filter((c) => s.cart.includes(c.slug));
  // হিসাব আর মেনুর সংখ্যা সঙ্গে সঙ্গে কমে; সরানো কার্ডটা মিলিয়ে যাওয়া পর্যন্ত leaving-এ থাকে
  const [leaving, setLeaving] = useState<string[]>([]), [removed, setRemoved] = useState(false);
  const box = useRef<HTMLDivElement>(null), tops = useRef(new Map<Element, number>());
  const shown = courses.filter((c) => s.cart.includes(c.slug) || leaving.includes(c.slug)), keys = shown.map((c) => c.slug).join();
  useLayoutEffect(() => {
    const all = box.current ? [...box.current.children, box.current.nextElementSibling, box.current.parentElement!.nextElementSibling] : [];
    const now = new Map(all.filter((x) => x !== null).map((x) => [x, (x as HTMLElement).offsetTop]));
    for (const [x, y] of now) { const old = tops.current.get(x); if (old !== undefined && old !== y) play(x, [{ translate: `0 ${old - y}px` }, { translate: "0 0" }]); }
    tops.current = now;
  }, [keys]);
  const remove = (e: React.MouseEvent<HTMLButtonElement>, slug: string) => {
    if (leaving.includes(slug)) return;
    const card = e.currentTarget.closest<HTMLElement>(".go")!, near = [...box.current!.querySelectorAll<HTMLElement>(".go:not([inert]) > .round")], at = near.indexOf(e.currentTarget);
    (near[at + 1] ?? near[at - 1])?.focus({ preventScroll: true });
    const out = play(card, [{ opacity: 1, translate: "0 0" }, { opacity: 0, translate: "20px 0" }], { duration: 180, easing: "ease-in", fill: "forwards" });
    setRemoved(true);
    if (out) { setLeaving((l) => [...l, slug]); setTimeout(() => setLeaving((l) => l.filter((x) => x !== slug)), 190); }
    actions.removeFromCart(slug);
  };
  if (!ready) return <div style={{ minHeight: "100dvh" }} />;
  if (!shown.length) return <Empty courses={courses} now={removed} />;
  return (
    <><div className="split">
      <div className="stack" ref={box}>{shown.map((c) => <div key={c.slug} className={`card go s-${c.subject}`} inert={leaving.includes(c.slug)}><Cover c={c} /><div className="t"><h3><Link href={`/courses/${c.slug}/`}>{c.title}</Link></h3><span className="mute small">{subjectOf(c.subject).name}, {levelOf(c.level).name}</span><span className="price">{taka(c.price)}</span></div><button className="round" aria-label={`${c.title} কার্ট থেকে সরাও`} onClick={(e) => remove(e, c.slug)}><Icon name="close" /></button></div>)}</div>
      <div className="card"><h3 aria-live="polite"><Turn n={list.length}>{bn(list.length)}</Turn>টি কোর্স</h3><Sum list={list} /><Link className="btn wide" style={{ marginTop: 16 }} href="/checkout/">চেকআউটে যাও</Link></div>
    </div><Suggest courses={courses} title="এর সঙ্গে নিতে পারো" like={list.map((c) => c.subject)} /></>
  );
}

export function Checkout({ courses }: { courses: CourseLite[] }) {
  const s = useStore(), ready = useReady();
  const [bought, setBought] = useState<CourseLite[]>([]);
  const list = courses.filter((c) => s.cart.includes(c.slug));
  if (!ready) return <div style={{ minHeight: "100dvh" }} />;
  if (bought.length) return (
    <div className="card empty" role="status" data-new><span className="round won-mark"><Icon name="check" size={22} /></span><Head now>কোর্স খুলে গেছে</Head><p className="mute">{bought.map((c) => c.title).join(", ")}</p><Link className="btn" href={`/learn/${bought[0].slug}/1/`}>শেখা শুরু করো<Icon name="arrow" /></Link></div>
  );
  if (!list.length) return <Empty courses={courses} />;
  return (
    <div className="split">
      <form className="card stack" id="pay" onSubmit={(e) => { e.preventDefault(); actions.profile(String(new FormData(e.currentTarget).get("name")), s.level); setBought(list); actions.enroll(list.map((c) => c.slug)); }}>
        <p className="note">এটা ডেমো চেকআউট। কোনো টাকা কাটবে না, ফোন বা কার্ড নম্বরও লাগবে না। বোতাম চাপলেই কোর্স খুলে যাবে।</p>
        <label className="field">শিক্ষার্থীর নাম<input name="name" defaultValue={s.name} required maxLength={60} autoComplete="name" /></label>
        <ul className="gets"><li><Icon name="book" />{bn(list.reduce((a, c) => a + c.lessons, 0))}টি পাঠ সঙ্গে সঙ্গে খুলে যাবে</li><li><Icon name="quiz" />কুইজ যতবার খুশি দেওয়া যাবে</li><li><Icon name="award" />কোর্স শেষে এই নামেই সনদ তৈরি হবে</li></ul>
      </form>
      <div className="card"><h3>তোমার অর্ডার</h3>{list.map((c) => <div key={c.slug} className="row"><span className="t">{c.title}</span><span>{taka(c.price)}</span></div>)}<Sum list={list} /><button form="pay" className="btn wide" style={{ marginTop: 16 }}>ডেমো অর্ডার শেষ করো</button></div>
    </div>
  );
}
