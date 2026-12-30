"use client";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CourseLite, FlatLesson, Question } from "@/content";
import { bn, minutes, taka } from "@/lib/format";
import { QUIZ_PASS } from "@/lib/site";
import { actions, useProgress, useReady, useStore } from "@/lib/store";
import { Cover } from "./Cover";
import { Bar } from "./Extra";
import { Icon } from "./Icon";
import { Lab } from "./Labs";
import { play } from "@/lib/motion";
import { NearLink } from "./NearLink";
import { Prose, Tx } from "./Rich";

function Video({ url, title }: { url: string; title: string }) {
  const yt = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1];
  return yt ? <iframe className="video" src={`https://www.youtube-nocookie.com/embed/${yt}`} title={title} allow="fullscreen; encrypted-media; picture-in-picture" allowFullScreen />
    : <video className="video" src={url} controls playsInline />;
}

function Quiz({ id, items, onPass }: { id: string; items: Question[]; onPass: () => void }) {
  const form = useRef<HTMLFormElement>(null), result = useRef<HTMLDivElement>(null), again = useRef(false);
  const [pick, setPick] = useState<Record<number, number>>({});
  const [sent, setSent] = useState(false);
  const right = items.filter((q, i) => pick[i] === q.answer).length, pct = Math.round((right / items.length) * 100);
  // জমা দিলে কার্সর ফলে যায়, আবার দিলে প্রথম প্রশ্নে; চাপা বোতামটা তো তখন আর থাকে না
  useEffect(() => {
    if (sent) { again.current = true; result.current?.focus({ preventScroll: true }); result.current?.scrollIntoView({ block: "nearest" }); }
    else if (again.current) { const q = form.current?.querySelector<HTMLElement>(".q"); q?.querySelector("input")?.focus({ preventScroll: true }); q?.scrollIntoView({ block: "center" }); }
  }, [sent]);
  return (
    <form ref={form} onSubmit={(e) => { e.preventDefault(); setSent(true); actions.score(id, pct); if (pct >= QUIZ_PASS) onPass(); }}>
      {items.map((q, i) => (
        <fieldset className="q" key={i} disabled={sent} style={{ "--i": Math.min(i, 5) } as React.CSSProperties}><legend>{bn(i + 1)}. <Tx html={q.q} /></legend>
          {q.options.map((o, k) => {
            const cls = sent ? (k === q.answer ? "right" : pick[i] === k ? "wrong" : "") : "";
            return <label key={k} className={`opt ${cls}`}><input type="radio" name={`q${i}`} checked={pick[i] === k} onChange={() => setPick({ ...pick, [i]: k })} /><Tx html={o} />{cls === "right" && <em><Icon name="check" />সঠিক</em>}{cls === "wrong" && <em>তোমার উত্তর</em>}</label>;
          })}
          {sent && <p className="why"><Tx html={q.why} /></p>}
        </fieldset>
      ))}
      {sent ? <div className="result" role="status" tabIndex={-1} ref={result} data-full={pct === 100 || undefined}><b>{bn(right)}/{bn(items.length)}</b><span>{pct === 100 ? "সবগুলো ঠিক!" : pct >= QUIZ_PASS ? "পাস করেছ। ভুলগুলোর ব্যাখ্যা একবার পড়ে নাও।" : `পাস করতে ${bn(QUIZ_PASS)}% লাগে। ব্যাখ্যাগুলো পড়ে আবার চেষ্টা করো।`}</span>
        <button type="button" className="btn soft" onClick={() => { setSent(false); setPick({}); }}>আবার দাও</button></div>
        : <button className="btn" style={{ marginTop: 24 }} disabled={Object.keys(pick).length < items.length}>উত্তর জমা দাও</button>}
    </form>
  );
}

// পাঠ বদলালে পুরো পাতা নতুন করে তৈরি হয়, তাই আগের পাঠ আর তালিকার জায়গাটা এখানে মনে থাকে
let before: { slug: string; id: string; top: number } | null = null;

export function LessonView({ course, lesson, list }: { course: CourseLite; lesson: FlatLesson; list: Pick<FlatLesson, "id" | "no" | "title" | "section" | "minutes" | "preview">[] }) {
  const s = useStore(), ready = useReady(), title = useRef<HTMLHeadingElement>(null), side = useRef<HTMLElement>(null);
  const { n, pct } = useProgress(course.slug, course.lessons);
  const mine = !!s.enrolled[course.slug];
  const open = lesson.preview || mine;
  const done = !!s.done[lesson.id];
  const next = list[lesson.no];
  // touched: এই পাতায় বসে শেষ করলে তবেই উদ্‌যাপন, আগে থেকে শেষ থাকলে সব চুপচাপ
  const [touched, setTouched] = useState(false);
  const left = course.lessons - n - (done ? 0 : 1), whole = ready && mine && !next && left <= 0 && (done || !lesson.quiz);
  const href = next ? `/learn/${course.slug}/${next.no}/` : whole ? `/certificate/?c=${course.slug}` : `/courses/${course.slug}/`;
  const best = done && lesson.quiz ? `সেরা স্কোর ${bn(s.scores[lesson.id] ?? 0)}%` : "";
  const now = next ? (done ? `${best || "এই পাঠ শেষ"}, এরপর` : ready && !mine && !next.preview ? "এরপর, কোর্স নিলে খুলবে" : "এরপর") : done ? (left ? best || "এই পাঠ শেষ" : "সব পাঠ শেষ") : "এটাই শেষ পাঠ";
  const ahead = next ? next.title : left > 0 ? `আরও ${bn(left)}টি পাঠ বাকি` : done ? "তোমার সনদ তৈরি" : "এটা শেষ হলেই সনদ";

  useLayoutEffect(() => {
    const box = side.current!, was = before?.slug === course.slug ? before : null, item = (id: string) => box.querySelector<HTMLElement>(`[data-id="${id}"]`);
    const el = item(lesson.id)!, old = was && item(was.id);
    if (was) box.scrollTop = was.top;
    // খোলা পাঠটা তালিকার চোখের সামনে থাকে; শুধু তালিকা সরে, পাতা নয়
    const a = el.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (a.top < b.top + 40 || a.bottom > b.bottom - 40) box.scrollTop += a.top - b.top - b.height / 2;
    if (old && old !== el) { const far = old.offsetTop - el.offsetTop; play(el, Math.abs(far) < 220 ? [{ transform: `translateY(${far}px)` }, { transform: "none" }] : [{ opacity: 0 }, { opacity: 1 }], { duration: 420, pseudoElement: "::before" }); }
    // এক পাঠ থেকে আরেকটায় এলে কিবোর্ড আর স্ক্রিন রিডার শুরু করে নতুন শিরোনাম থেকে
    if (was && was.id !== lesson.id) title.current?.focus({ preventScroll: true });
    before = { slug: course.slug, id: lesson.id, top: box.scrollTop };
    const keep = () => { if (before) before.top = box.scrollTop; };
    box.addEventListener("scroll", keep, { passive: true });
    return () => box.removeEventListener("scroll", keep);
  }, [course.slug, lesson.id]);
  return (
    <div className={`learn s-${course.subject}`}>
      <article className="card stage">
        {lesson.video && open ? <Video url={lesson.video} title={lesson.title} /> : !lesson.lab && !lesson.quiz && <Cover c={course} className="cover" />}
        <div className="body">
          <Link className="link mute" href={`/courses/${course.slug}/`}><Icon name="back" />{course.title}</Link>
          <div className="sofar"><Bar id={`learn/${course.slug}`} pct={pct} /><span className="mute small">{ready ? `${bn(n)}/${bn(course.lessons)} পাঠ শেষ` : ""}</span></div>
          <h1 ref={title} tabIndex={-1}>{lesson.title}</h1>
          {open ? <>
            {lesson.body && <Prose html={lesson.body} />}
            {lesson.lab && <div style={{ marginTop: 24 }}><Lab id={lesson.lab} /></div>}
            {lesson.quiz && <Quiz id={lesson.id} items={lesson.quiz} onPass={() => setTouched(true)} />}
            <div className="next">
              <div className="ahead" data-new={(touched && done) || undefined}>
                <span className={`node ${done ? "done" : ""}`}><Icon name={done ? "check" : next ? "book" : "award"} size={19} /></span>
                <p><span className="mute small">{now}</span><b>{ahead}</b></p>
              </div>
              {!lesson.quiz && <button className="btn soft" onClick={() => { setTouched(true); if (done) actions.unfinish(lesson.id); else actions.finish(lesson.id); }}>
                <span className="either" data-new={touched || undefined}><span data-on={!done || undefined}><Icon name="check" />শেষ হিসেবে রাখো</span><span data-on={done || undefined}>আবার খোলা রাখো</span></span></button>}
              <Link className="btn" href={href} onClick={() => { if (!lesson.quiz) actions.finish(lesson.id); }}>{next ? "পরের পাঠ" : whole ? (done ? "সনদ দেখো" : "শেষ করে সনদ নাও") : "কোর্সে ফেরো"}<Icon name={whole ? "award" : "arrow"} /></Link>
            </div>
          </> : <div className="empty" style={ready ? undefined : { visibility: "hidden", minHeight: "80dvh" }}><span className="round"><Icon name="lock" /></span><h2>এই পাঠটা কোর্সের ভেতরে</h2><p className="mute">কোর্সটা নিলে {bn(course.lessons)}টি পাঠই খুলে যাবে।</p><Link className="btn" href={`/courses/${course.slug}/`}>কোর্সটা দেখো, {taka(course.price)}</Link></div>}
        </div>
      </article>
      <aside className="card side" ref={side} aria-label="পাঠের তালিকা">
        <h2>{course.title}</h2>
        <div style={{ margin: "10px 0 4px" }}><Bar id={`learn/${course.slug}`} pct={pct} /></div>
        <span className="mute small">{bn(n)}/{bn(course.lessons)} পাঠ শেষ</span>
        {pct === 100 && mine && <Link className="btn wide" style={{ marginTop: 12 }} href={`/certificate/?c=${course.slug}`}><Icon name="award" />সনদ দেখো</Link>}
        {list.map((l, i) => (
          <div key={l.id}>{l.section !== list[i - 1]?.section && <p className="group">{l.section}</p>}
            <NearLink className="item" href={`/learn/${course.slug}/${l.no}/`} data-id={l.id} aria-current={l.id === lesson.id ? "page" : undefined}>
              <span className={`mark ${s.done[l.id] ? "ok" : ""}`} data-new={(touched && l.id === lesson.id && done) || undefined}>{s.done[l.id] ? <Icon name="check" size={16} /> : l.preview || mine ? bn(l.no) : <Icon name="lock" size={14} />}</span>
              <span style={{ flex: 1 }}>{l.title}<br /><span className="mute small" style={{ fontWeight: 400 }}>{minutes(l.minutes)}</span></span></NearLink></div>
        ))}
      </aside>
    </div>
  );
}
