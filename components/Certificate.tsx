"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { CourseLite } from "@/content";
import { bn, date } from "@/lib/format";
import { levelOf, SITE, subjectOf } from "@/lib/site";
import { useProgress, useReady, useStore } from "@/lib/store";
import { Icon } from "./Icon";
import { Mark } from "./Nav";

export function Certificate({ courses }: { courses: CourseLite[] }) {
  const c = courses.find((x) => x.slug === useSearchParams().get("c"));
  const s = useStore(), ready = useReady();
  const { pct } = useProgress(c?.slug ?? "-", c?.lessons ?? 0);
  if (!ready) return <div style={{ minHeight: 400 }} />;
  if (!c || pct < 100) return <div className="card empty" style={{ marginTop: 28 }}><h2>সনদ এখনো তৈরি হয়নি</h2><p className="mute">কোর্সের সব পাঠ শেষ করলে সনদ এখানে পাওয়া যাবে।</p><Link className="btn" href="/my/">আমার শেখায় যাও</Link></div>;
  if (!s.name) return <div className="card empty" style={{ marginTop: 28 }}><h2>সনদে কার নাম বসবে?</h2><p className="mute">আগে তোমার নামটা লিখে সেভ করো, তারপর এখানে ফিরে এসো।</p><Link className="btn" href="/my/">নাম লেখো</Link></div>;
  const last = Math.max(...Object.entries(s.done).filter(([k]) => k.startsWith(c.slug + "/")).map(([, t]) => t));
  return (
    <>
      <div className={`card cert s-${c.subject}`}>
        <div className="logo"><Mark />{SITE.name}</div>
        <p className="mute">কোর্স সম্পন্ন করার সনদ</p><p className="big">{s.name}</p>
        <p style={{ fontSize: "1.15rem" }}>{subjectOf(c.subject).name} বিষয়ের ‘{c.title}’ কোর্সের<br />{bn(c.lessons)}টি পাঠ সম্পন্ন করেছে</p>
        <p className="mute" style={{ marginTop: 26 }}>{levelOf(c.level).name}, {date(last)}</p>
      </div>
      <p className="noprint" style={{ textAlign: "center" }}><button className="btn" onClick={() => window.print()}><Icon name="award" />প্রিন্ট বা PDF করো</button></p>
    </>
  );
}
