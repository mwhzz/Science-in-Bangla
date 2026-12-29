"use client";
import Link from "next/link";
import { useState } from "react";
import type { CourseLite } from "@/content";
import { bn } from "@/lib/format";
import { LEVELS, SUBJECTS, subjectOf, type SubjectId } from "@/lib/site";
import { useStore } from "@/lib/store";
import { CourseCard } from "../CourseCard";
import { Rest } from "../Extra";
import { Icon } from "../Icon";
import { SectionHead } from "../SectionHead";

const rank = (c: CourseLite) => LEVELS.findIndex((l) => l.id === c.level);
// ছোট পর্দায় প্রথম ৪ বা ৬টা থাকে, তাই ধাপগুলো এমন ক্রমে যে তাতেও সব বয়স আর সব বিষয় পড়ে
const STEPS = [0, 2, 4, 6, 3, 5, 1, 6], TURN: SubjectId[] = ["math", "physics", "chemistry", "biology", "chemistry", "physics", "biology", "math"];

/** লেভেল জানা না থাকলে: প্রতি ধাপে সবচেয়ে কাছের কোর্সটা */
function spread(all: CourseLite[], subject: string) {
  const out: CourseLite[] = [];
  STEPS.forEach((want, i) => {
    const left = all.filter((c) => c.subject === (subject || TURN[i]) && !out.includes(c)).sort((a, b) => Math.abs(rank(a) - want) - Math.abs(rank(b) - want));
    if (left[0]) out.push(left[0]);
  });
  return out;
}
/** লেভেল জানা থাকলে: আগে সেটা, তারপর কাছেরগুলো; একই দূরত্বে বিষয়গুলো পালা করে আসে */
function near(all: CourseLite[], subject: string, level: string) {
  const at = LEVELS.findIndex((l) => l.id === level), seen: Record<string, number> = {};
  return all.filter((c) => !subject || c.subject === subject)
    .map((c) => { const d = Math.abs(rank(c) - at), k = c.subject + d; return { c, key: d * 100 + (seen[k] = (seen[k] ?? 0) + 1) }; })
    .sort((a, b) => a.key - b.key).slice(0, STEPS.length).map((x) => x.c);
}

/** হোমপেজের কোর্স, বিষয় ধরে বাছাই করা যায় */
export function HomeCourses({ courses }: { courses: CourseLite[] }) {
  const [s, setS] = useState("");
  const { level } = useStore(), known = LEVELS.some((l) => l.id === level);
  const picks = known ? near(courses, s, level) : spread(courses, s);
  const list = known ? picks : courses.filter((c) => picks.includes(c));
  const total = courses.filter((c) => !s || c.subject === s).length;
  return (
    <section className="sec crs">
      <SectionHead title="কোর্সগুলো দেখো" sub={known ? "তোমার লেভেলের কোর্স সবার আগে।" : "প্রতিটি কোর্সের প্রথম পাঠ ফ্রি।"}>
        <div className="seg" role="group" aria-label="বিষয় বাছাই">
          <button aria-pressed={!s} onClick={() => setS("")}>সব</button>
          {SUBJECTS.map((x) => <button key={x.id} aria-pressed={s === x.id} onClick={() => setS(x.id)}>{x.name}</button>)}
        </div>
      </SectionHead>
      <div className="courses">
        {list.map((c) => { const i = picks.indexOf(c); return <CourseCard key={c.slug} c={c} className={i > 5 ? "wide-only" : i > 3 ? "not-phone" : ""} />; })}
        {s && list.length < STEPS.length && <Rest scene={s as SubjectId} title="কোনটা দিয়ে শুরু?" text="প্রথম পাঠগুলো একটু করে পড়ে দেখো। যেটা ভালো লাগে, সেটাই ধরো।" href={`/subjects/${s}/`} cta="শাখাগুলো দেখো" />}
      </div>
      <Link className="all" href={s ? `/courses/?subject=${s}` : "/courses/"}>{s ? `${subjectOf(s).name}ের` : "সব"} {bn(total)}টি কোর্স{s && "ই"} দেখো<Icon name="arrow" /></Link>
    </section>
  );
}
