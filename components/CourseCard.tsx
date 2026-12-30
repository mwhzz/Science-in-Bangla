"use client";
import { NearLink as Link } from "./NearLink";
import type { CourseLite } from "@/content";
import { bn, minutes, taka } from "@/lib/format";
import { classOf, subjectOf } from "@/lib/site";
import { actions, useProgress, useStore } from "@/lib/store";
import { Cover } from "./Cover";
import { Icon } from "./Icon";
import { Morph, usePick } from "./Morph";

export function SaveButton({ slug, title, className = "" }: { slug: string; /** এক পাতায় অনেক কার্ড থাকলে কোন কোর্সের বোতাম সেটা পড়ে শোনায় */ title?: string; className?: string }) {
  const on = useStore().saved.includes(slug);
  return <button className={`round heart ${className}`} aria-pressed={on} aria-label={`${title ? `${title}: ` : ""}পছন্দের তালিকায় রাখো`} onClick={() => actions.toggleSaved(slug)}><Icon name="heart" fill={on} /></button>;
}

export function CourseCard({ c, className = "" }: { c: CourseLite; className?: string }) {
  const mine = !!useStore().enrolled[c.slug], { n, pct } = useProgress(c.slug, c.lessons), [on, pick] = usePick(`course-${c.slug}`);
  return (
    <article className={`card course s-${c.subject} ${className}`}>
      <Morph name={on}><Cover c={c} /></Morph>
      <div className="in">
        <div className="course-name"><h3><Link href={`/courses/${c.slug}/`} onClick={pick}>{c.title}</Link></h3><p>{c.subtitle}</p></div>
        <div className="course-foot">
          {mine && <span className="course-bar" aria-hidden="true"><i style={{ width: `${pct}%` }} /></span>}
          <div className="course-facts">
            <p><b>{subjectOf(c.subject).name}</b><span>{classOf(c.level)}</span>{c.hasLab && <span className="haslab">ল্যাবসহ</span>}</p>
            <p>{mine ? <span>{pct === 100 ? "সব পাঠ শেষ" : `${bn(n)}/${bn(c.lessons)} পাঠ শেষ`}</span> : <><span>{bn(c.lessons)}টি পাঠ</span><span>{minutes(c.minutes)}</span></>}</p>
          </div>
          {mine ? <span className="price own">তোমার কোর্স</span> : <span className="price">{taka(c.price)}</span>}
        </div>
      </div>
      <SaveButton slug={c.slug} title={c.title} className="save" />
    </article>
  );
}
