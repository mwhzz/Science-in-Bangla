"use client";
import Link from "next/link";
import type { CourseLite } from "@/content";
import { bn, minutes, taka } from "@/lib/format";
import { classOf, subjectOf } from "@/lib/site";
import { actions, useStore } from "@/lib/store";
import { Cover } from "./Cover";
import { Icon } from "./Icon";

export function SaveButton({ slug, className = "" }: { slug: string; className?: string }) {
  const on = useStore().saved.includes(slug);
  return <button className={`round ${className}`} aria-pressed={on} aria-label="পছন্দের তালিকায় রাখো" onClick={() => actions.toggleSaved(slug)}><Icon name="heart" fill={on} /></button>;
}

export function CourseCard({ c }: { c: CourseLite }) {
  const mine = !!useStore().enrolled[c.slug];
  return (
    <article className={`card course s-${c.subject}`}>
      <SaveButton slug={c.slug} className="save" />
      <Cover c={c} />
      <div className="in">
        <div className="tags"><span className="tag">{subjectOf(c.subject).name}</span><span className="tag plain">{classOf(c.level)}</span>{c.hasLab && <span className="tag plain">ল্যাব আছে</span>}</div>
        <h3><Link href={`/courses/${c.slug}/`}>{c.title}</Link></h3>
        <p className="mute">{c.subtitle}</p>
        <div className="foot"><span className="mute small">{bn(c.lessons)}টি পাঠ, {minutes(c.minutes)}</span><span className="price">{mine ? <span className="tag">তোমার কোর্স</span> : taka(c.price)}</span></div>
      </div>
    </article>
  );
}
