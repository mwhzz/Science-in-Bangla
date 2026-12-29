"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CourseLite, FlatLesson, Question } from "@/content";
import { bn, minutes, taka } from "@/lib/format";
import { QUIZ_PASS } from "@/lib/site";
import { actions, useProgress, useReady, useStore } from "@/lib/store";
import { Art } from "./Art";
import { Icon } from "./Icon";
import { Lab } from "./Labs";
import { Prose, Tx } from "./Rich";

function Video({ url, title }: { url: string; title: string }) {
  const yt = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1];
  return yt ? <iframe className="video" src={`https://www.youtube-nocookie.com/embed/${yt}`} title={title} allow="fullscreen; encrypted-media; picture-in-picture" allowFullScreen />
    : <video className="video" src={url} controls playsInline />;
}

function Quiz({ id, items }: { id: string; items: Question[] }) {
  const [pick, setPick] = useState<Record<number, number>>({});
  const [sent, setSent] = useState(false);
  const right = items.filter((q, i) => pick[i] === q.answer).length, pct = Math.round((right / items.length) * 100);
  return (
    <form onSubmit={(e) => { e.preventDefault(); setSent(true); actions.score(id, pct); }}>
      {items.map((q, i) => (
        <fieldset className="q" key={i} disabled={sent}><legend>{bn(i + 1)}. <Tx html={q.q} /></legend>
          {q.options.map((o, k) => {
            const cls = sent ? (k === q.answer ? "right" : pick[i] === k ? "wrong" : "") : "";
            return <label key={k} className={`opt ${cls}`}><input type="radio" name={`q${i}`} checked={pick[i] === k} onChange={() => setPick({ ...pick, [i]: k })} /><Tx html={o} />{cls === "right" && <em>সঠিক</em>}{cls === "wrong" && <em>তোমার উত্তর</em>}</label>;
          })}
          {sent && <p className="why"><Tx html={q.why} /></p>}
        </fieldset>
      ))}
      {sent ? <div className="result" role="status"><b>{bn(right)}/{bn(items.length)}</b><span style={{ flex: 1 }}>{pct === 100 ? "সবগুলো ঠিক!" : pct >= QUIZ_PASS ? "পাস করেছ। ভুলগুলোর ব্যাখ্যা একবার পড়ে নাও।" : `পাস করতে ${bn(QUIZ_PASS)}% লাগে। ব্যাখ্যাগুলো পড়ে আবার চেষ্টা করো।`}</span>
        <button type="button" className="btn soft" onClick={() => { setSent(false); setPick({}); }}>আবার দাও</button></div>
        : <button className="btn" style={{ marginTop: 24 }} disabled={Object.keys(pick).length < items.length}>উত্তর জমা দাও</button>}
    </form>
  );
}

export function LessonView({ course, lesson, list }: { course: CourseLite; lesson: FlatLesson; list: Pick<FlatLesson, "id" | "no" | "title" | "section" | "minutes" | "preview">[] }) {
  const s = useStore(), ready = useReady(), router = useRouter();
  const { n, pct } = useProgress(course.slug, course.lessons);
  const mine = !!s.enrolled[course.slug];
  const open = lesson.preview || mine;
  const done = !!s.done[lesson.id];
  const next = list[lesson.no];
  const go = () => { if (open && !lesson.quiz) actions.finish(lesson.id); router.push(next ? `/learn/${course.slug}/${next.no}/` : `/courses/${course.slug}/`); };
  return (
    <div className={`learn s-${course.subject}`}>
      <article className="card stage">
        {lesson.video && open ? <Video url={lesson.video} title={lesson.title} /> : !lesson.lab && !lesson.quiz && <div className="cover glow"><span className="on-color"><Art name={course.art} /></span></div>}
        <div className="body">
          <Link className="link mute" href={`/courses/${course.slug}/`}><Icon name="back" />{course.title}</Link>
          <h1>{lesson.title}</h1>
          {open ? <>
            {lesson.body && <Prose html={lesson.body} />}
            {lesson.lab && <div style={{ marginTop: 24 }}><Lab id={lesson.lab} /></div>}
            {lesson.quiz && <Quiz id={lesson.id} items={lesson.quiz} />}
            <div className="next">
              {lesson.quiz ? <span className="mute">{done ? `সেরা স্কোর ${bn(s.scores[lesson.id] ?? 0)}%` : ""}</span>
                : <button className="btn soft" onClick={() => (done ? actions.unfinish(lesson.id) : actions.finish(lesson.id))}><Icon name="check" />{done ? "শেষ হয়েছে, আবার খোলো" : "শেষ হিসেবে রাখো"}</button>}
              <button className="btn" onClick={go}>{next ? "পরের পাঠ" : "কোর্সে ফেরো"}<Icon name="arrow" /></button>
            </div>
          </> : <div className="empty" style={{ visibility: ready ? "visible" : "hidden" }}><span className="round"><Icon name="lock" /></span><h2>এই পাঠটা কোর্সের ভেতরে</h2><p className="mute">কোর্সটা নিলে {bn(course.lessons)}টি পাঠই খুলে যাবে।</p><Link className="btn" href={`/courses/${course.slug}/`}>কোর্সটা দেখো, {taka(course.price)}</Link></div>}
        </div>
      </article>
      <aside className="card side" aria-label="পাঠের তালিকা">
        <h2>{course.title}</h2>
        <div style={{ margin: "10px 0 4px" }} className="bar"><i style={{ width: `${pct}%` }} /></div>
        <span className="mute small">{bn(n)}/{bn(course.lessons)} পাঠ শেষ</span>
        {pct === 100 && mine && <Link className="btn wide" style={{ marginTop: 12 }} href={`/certificate/?c=${course.slug}`}><Icon name="award" />সনদ দেখো</Link>}
        {list.map((l, i) => (
          <div key={l.id}>{l.section !== list[i - 1]?.section && <p className="group">{l.section}</p>}
            <Link className="item" href={`/learn/${course.slug}/${l.no}/`} aria-current={l.id === lesson.id ? "page" : undefined}>
              <span className={`mark ${s.done[l.id] ? "ok" : ""}`}>{s.done[l.id] ? <Icon name="check" size={16} /> : l.preview || mine ? bn(l.no) : <Icon name="lock" size={14} />}</span>
              <span style={{ flex: 1 }}>{l.title}<br /><span className="mute small" style={{ fontWeight: 400 }}>{minutes(l.minutes)}</span></span></Link></div>
        ))}
      </aside>
    </div>
  );
}
