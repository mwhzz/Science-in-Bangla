"use client";
import Link from "next/link";
import { useState } from "react";
import type { CourseLite } from "@/content";
import { SUBJECTS, type SubjectId } from "@/lib/site";
import { CourseCard } from "../CourseCard";
import { Rest } from "../Extra";
import { Icon } from "../Icon";
import { SectionHead } from "../SectionHead";

/** হোমপেজের কোর্স, বিষয় ধরে বাছাই করা যায় */
export function HomeCourses({ courses }: { courses: CourseLite[] }) {
  const [s, setS] = useState("");
  const list = courses.filter((c) => !s || c.subject === s).slice(0, 8);
  return (
    <section className="sec">
      <SectionHead title="কোর্সগুলো দেখো">
        <div className="seg" role="group" aria-label="বিষয় বাছাই">
          <button aria-pressed={!s} onClick={() => setS("")}>সব</button>
          {SUBJECTS.map((x) => <button key={x.id} aria-pressed={s === x.id} onClick={() => setS(x.id)}>{x.name}</button>)}
        </div>
      </SectionHead>
      <div className="courses few">{list.map((c) => <CourseCard key={c.slug} c={c} />)}{list.length < 8 && <Rest scene={s as SubjectId} title="কোনটা দিয়ে শুরু?" text="প্রতিটি কোর্সের প্রথম পাঠ ফ্রি। একটা করে পড়ে দেখো, যেটা তোমার জন্য ঠিক মনে হয় সেটা দিয়ে শুরু করো।" href={`/subjects/${s}/`} cta="শাখাগুলো দেখো" />}</div>
      <p style={{ marginTop: 20 }}><Link className="btn soft" href="/courses/">সব কোর্স দেখো<Icon name="arrow" /></Link></p>
    </section>
  );
}
