"use client";
import Link from "next/link";
import { useState } from "react";
import type { CourseLite } from "@/content";
import { bn, minutes, taka } from "@/lib/format";
import { classOf, SUBJECTS, subjectOf, type SubjectId } from "@/lib/site";
import { actions, useStore } from "@/lib/store";
import { Cover } from "./Cover";
import { Rest } from "./Extra";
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

/** হোমপেজের কোর্স, বিষয় ধরে বাছাই করা যায় */
export function CourseTabs({ courses }: { courses: CourseLite[] }) {
  const [s, setS] = useState("");
  const list = courses.filter((c) => !s || c.subject === s).slice(0, 8);
  return (
    <>
      <div className="block-head">
        <h2>কোর্সগুলো দেখো</h2>
        <div className="seg" role="group" aria-label="বিষয় বাছাই">
          <button aria-pressed={!s} onClick={() => setS("")}>সব</button>
          {SUBJECTS.map((x) => <button key={x.id} aria-pressed={s === x.id} onClick={() => setS(x.id)}>{x.name}</button>)}
        </div>
      </div>
      <div className="courses few">{list.map((c) => <CourseCard key={c.slug} c={c} />)}{list.length < 8 && <Rest scene={s as SubjectId} title="কোনটা দিয়ে শুরু?" text="প্রতিটি কোর্সের প্রথম পাঠ ফ্রি। একটা করে পড়ে দেখো, যেটা তোমার জন্য ঠিক মনে হয় সেটা দিয়ে শুরু করো।" href={`/subjects/${s}/`} cta="শাখাগুলো দেখো" />}</div>
      <p style={{ marginTop: 20 }}><Link className="btn soft" href="/courses/">সব কোর্স দেখো<Icon name="arrow" /></Link></p>
    </>
  );
}
