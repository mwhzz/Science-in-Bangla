"use client";
import Link from "next/link";
import type { CourseLite } from "@/content";
import { useStore } from "@/lib/store";
import { CourseCard } from "./CourseCard";
import { Icon } from "./Icon";
import { SceneCanvas } from "./SceneCanvas";
import type { SubjectId } from "@/lib/site";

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
