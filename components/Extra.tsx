"use client";
import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import type { CourseLite } from "@/content";
import { useReady, useStore } from "@/lib/store";
import { CourseCard } from "./CourseCard";
import { Icon } from "./Icon";
import { play } from "@/lib/motion";
import { SceneCanvas } from "./SceneCanvas";
import type { SubjectId } from "@/lib/site";

// শেষবার কোন মাপটা কত দেখা হয়েছিল। তাই দাগ বাড়ে শুধু নতুন অংশটুকু, প্রতিবার পাতা খুললে নয়
const SEEN = "banglay-biggan-seen";
const seen = (): Record<string, number> => { try { return Object(JSON.parse(localStorage.getItem(SEEN) || "{}")); } catch { return {}; } };
export const lastSeen = (id: string): number | undefined => seen()[id];
export const markSeen = (id: string, v: number) => { try { localStorage.setItem(SEEN, JSON.stringify({ ...seen(), [id]: v })); } catch { /* প্রাইভেট মোড */ } };

/** দাগটা শেষ দেখা মাপ থেকে এখনকার মাপে যায়, পর্দায় আসার পর। first: আগে কখনো না দেখলে শূন্য থেকে বাড়ে */
export function Grow({ id, v, first = false, up = false, style, className }: { id: string; v: number; first?: boolean; up?: boolean; style: React.CSSProperties; className?: string }) {
  const ref = useRef<HTMLElement>(null), ready = useReady();
  useLayoutEffect(() => {
    const was = lastSeen(id) ?? (first ? 0 : v), el = ref.current!;
    if (!ready) return;
    if (was === v || !v || (up && was > v)) { if (lastSeen(id) !== v) markSeen(id, v); return; }
    const go = play(el, [{ transform: `scale${up ? "Y" : "X"}(${was / v})` }, { transform: "none" }], { duration: 700, fill: "backwards" });
    if (!go) { markSeen(id, v); return; }
    go.pause();
    const view = new IntersectionObserver((all) => { if (all.some((e) => e.isIntersecting)) { view.disconnect(); markSeen(id, v); go.play(); } }, { rootMargin: "0px 0px -20px" });
    view.observe(el.parentElement!);
    return () => { view.disconnect(); go.cancel(); };
  }, [id, v, first, up, ready]);
  return <i ref={ref} style={style} className={className} />;
}
export const Bar = ({ id, pct, first }: { id: string; pct: number; first?: boolean }) => <div className="bar"><Grow id={id} v={pct} first={first} style={{ width: `${pct}%` }} /></div>;

/** সংখ্যা বদলালে নতুনটা নিচ বা ওপর থেকে এসে বসে: বাড়লে নিচ থেকে, কমলে ওপর থেকে */
export function Turn({ n, children }: { n: number; children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null), was = useRef(n);
  useLayoutEffect(() => {
    if (was.current !== n) play(ref.current, [{ opacity: 0, translate: `0 ${n > was.current ? "" : "-"}.4em` }, { opacity: 1, translate: "0 0" }]);
    was.current = n;
  }, [n]);
  return <span className="turn" ref={ref}>{children}</span>;
}

/** কোর্সের তালিকার শেষ সারিতে যেটুকু জায়গা খালি থাকে, এই কার্ডটা ঠিক সেটুকু ভরে দেয় (মাপটা CSS-এর .rest) */
export function Rest({ scene, title, text, href, cta, children }: { scene: SubjectId; title: string; text: string; href?: string; cta?: string; children?: React.ReactNode }) {
  return <article className={`rest s-${scene}`}><span className={`hero-bg bg-${scene}`} data-now /><SceneCanvas scene={scene} calm /><h3>{title}</h3><p>{text}</p><span className="hero-art" />{children}{href && <Link className="btn white" href={href}>{cta}<Icon name="arrow" /></Link>}</article>;
}

/** খালি বা প্রায় খালি পাতায় দেখানোর জন্য চারটা কোর্স: আগে একই বিষয়ের, তারপর ফ্রি, তারপর বাকিগুলো */
export function Suggest({ courses, title, like = [] }: { courses: CourseLite[]; title: string; like?: string[] }) {
  const s = useStore();
  const score = (c: CourseLite) => (like.includes(c.subject) ? 2 : 0) + (c.price === 0 ? 1 : 0) + (c.level === s.level ? 1 : 0);
  const list = courses.filter((c) => !s.enrolled[c.slug] && !s.cart.includes(c.slug)).sort((a, b) => score(b) - score(a)).slice(0, 4);
  if (!list.length) return null;
  return <section className="block"><div className="block-head"><h2>{title}</h2></div><div className="courses few">{list.map((c) => <CourseCard key={c.slug} c={c} />)}</div></section>;
}
