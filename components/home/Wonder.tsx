"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SUBJECTS, type SubjectId } from "@/lib/site";
import { Icon } from "../Icon";
import { useGlide } from "@/lib/motion";
import { SceneCanvas } from "../SceneCanvas";
import { SectionHead } from "../SectionHead";

/** say: ওই আন্দাজের নিজের জবাব, ঠিকটায় থাকে না। why: সবার জন্য একই কারণ */
type Q = { s: SubjectId; scene: string; q: string; picks: { t: string; say?: string }[]; why: string; go: [string, string] };
const QS: Q[] = [
  { s: "math", scene: "lab-fraction", q: "০.৯৯৯… কি ১-এর সমান?", go: ["/labs/fraction/", "ল্যাবে পিৎজা ভাগ করো"],
    picks: [{ t: "একটুখানি কম", say: "দেখতে কম লাগে, কিন্তু ৯ কখনো ফুরায় না, তাই ফাঁকও থাকে না।" }, { t: "একদম সমান" }, { t: "কাছে যায়, পৌঁছায় না", say: "সংখ্যাটা কোথাও যাচ্ছে না। সব ৯ আগে থেকেই আছে।" }],
    why: "১ ÷ ৩ = ০.৩৩৩…, আবার ০.৩৩৩… × ৩ = ০.৯৯৯…। ভাগ করে গুণ করলে আগের সংখ্যাই ফেরে, মানে ১।" },
  { s: "physics", scene: "lab-light", q: "আকাশ নীল কেন?", go: ["/labs/light/", "ল্যাবে আলো বাঁকাও"],
    picks: [{ t: "সমুদ্রের রং আকাশে পড়ে", say: "সমুদ্র থেকে বহু দূরের মরুভূমিতেও আকাশ নীল।" }, { t: "বাতাসে নীল ধুলা ভাসে", say: "ধুলা কম থাকলে আকাশ বরং আরও গাঢ় নীল দেখায়।" }, { t: "বাতাস নীল আলো বেশি ছড়ায়" }],
    why: "সূর্যের আলোয় সব রং থাকে। বাতাসের অণু লালের চেয়ে নীল অনেক বেশি ছড়ায়। বেগুনি ছড়ায় আরও বেশি, তবে আমাদের চোখ সেটা কম দেখে।" },
  { s: "chemistry", scene: "flask", q: "বরফ পানিতে ভাসে কেন?", go: ["/subjects/chemistry/", "রসায়নের কোর্স দেখো"],
    picks: [{ t: "বরফের ঘনত্ব পানির চেয়ে কম" }, { t: "বরফ ঠান্ডা, তাই", say: "ঠান্ডা হলেই ভাসে না। বেশির ভাগ জিনিস জমে কঠিন হলে নিজের তরলে ডুবে যায়।" }, { t: "ভেতরে বাতাস আটকে থাকে", say: "বুদ্‌বুদ ছাড়া একদম স্বচ্ছ বরফও ভাসে।" }],
    why: "পানি জমলে অণুগুলো ফাঁকা ফাঁকা হয়ে সাজে। একই ওজনের বরফ তাই পানির চেয়ে প্রায় ৯% বেশি জায়গা নেয়।" },
  { s: "biology", scene: "microbes", q: "মধু সহজে নষ্ট হয় না কেন?", go: ["/labs/ph/", "ল্যাবে pH মেপে দেখো"],
    picks: [{ t: "মধুতে জীবাণু ঢোকে না", say: "জীবাণু মধুতে ঢোকে ঠিকই, তবে বাড়তে পারে না।" }, { t: "জীবাণু বাড়ার মতো পানি নেই" }, { t: "মৌচাক মধু ঠান্ডা রাখে", say: "মৌচাক ঠান্ডা নয়, ভেতরটা বেশ গরম।" }],
    why: "মধুতে মুক্ত পানি খুব কম, উল্টো সে জীবাণুর গা থেকে পানি টেনে নেয়। মধু কিছুটা অম্লীয়ও, তাই বেশির ভাগ জীবাণু সেখানে বাড়ে না।" },
];

export function Wonder() {
  const [at, setAt] = useState(0), [pick, setPick] = useState<number | null>(null), panes = useRef<HTMLDivElement>(null), seg = useRef<HTMLDivElement>(null), jump = useRef(false);
  useGlide(seg, "[aria-pressed=true]", at);
  const x = QS[at], show = (i: number) => { setAt(i); setPick(null); };
  const choose = (el: HTMLElement, k: number) => {
    const b = el.getBoundingClientRect(), a = panes.current!.getBoundingClientRect();
    panes.current!.style.setProperty("--t", `${b.top - a.top}px`); panes.current!.style.setProperty("--b", `${a.bottom - b.bottom}px`);
    jump.current = true; setPick(k);
  };
  // চাপা বোতামটা সরে যায়, তাই ফোকাস নতুন ঘরে নিতে হয়; স্ক্রিন রিডারও তখন উত্তরটা পড়ে
  useEffect(() => { if (!jump.current) return; jump.current = false; panes.current?.querySelector<HTMLElement>("[data-now]")?.focus({ preventScroll: true }); }, [at, pick]);
  return (
    <section className="sec wond">
      <SectionHead title="আগে ভাবো, তারপর উত্তর দেখো">
        <div className="seg" ref={seg} role="group" aria-label="কোন বিষয়ের প্রশ্ন">{QS.map((q, i) => <button key={q.s} aria-pressed={i === at} onClick={() => show(i)}>{SUBJECTS.find((s) => s.id === q.s)!.name}</button>)}</div>
      </SectionHead>
      <article className={`card wond-card s-${x.s}`}>
        <div className="wond-pic">
          {QS.map((q, i) => <span key={q.s} className={`hero-bg bg-${q.s}`} data-now={i === at || undefined} />)}
          <SceneCanvas key={x.scene} scene={x.scene} calm /><span className="hero-art" />
          <h3 key={x.q} id="wond-q">{x.q}</h3>
        </div>
        {/* সব প্রশ্ন আর উত্তর একই ঘরে থাকে, সবচেয়ে লম্বাটা উচ্চতা ঠিক করে, তাই পাতা লাফায় না */}
        <div className="layers wond-panes" ref={panes}>
          {QS.map((q, i) => [
            <div key={q.s} className="wond-pane" data-now={(i === at && pick === null) || undefined} role="group" aria-labelledby="wond-q" tabIndex={-1}>
              <p className="wond-cue">তোমার কী মনে হয়?</p>
              {q.picks.map((o, k) => <button key={o.t} className="wond-opt" data-on={(i === at && pick === k) || undefined} onClick={(e) => choose(e.currentTarget, k)}>{o.t}</button>)}
            </div>,
            ...q.picks.map((o, k) => (
              <div key={q.s + k} className="wond-pane wond-ans" data-now={(i === at && pick === k) || undefined} role="group" aria-labelledby={`wond-${i}-${k}`} aria-describedby={`wond-${i}-${k}-w`} tabIndex={-1}>
                <div id={`wond-${i}-${k}`}><p className="wond-cue" data-ok={!o.say || undefined}><Icon name={o.say ? "bulb" : "check"} />{o.say ? "মেলেনি, তবে ভাবাটাই আসল" : "ঠিক ভেবেছ"}</p>
                  <strong>{q.picks.find((p) => !p.say)!.t}</strong></div>
                <div id={`wond-${i}-${k}-w`}><p>{q.why}</p>{o.say && <p className="mute">{o.say}</p>}</div>
                <div className="wond-go"><Link className="link" href={q.go[0]}>{q.go[1]}<Icon name="arrow" /></Link>
                  <button className="btn soft" onClick={() => { jump.current = true; show((i + 1) % QS.length); }}>পরের প্রশ্ন</button></div>
              </div>
            )),
          ])}
        </div>
      </article>
    </section>
  );
}
