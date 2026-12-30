"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { blend, carnot, DIALS as WARMTH, makeHeat, SINKS, STUFF, type Warm } from "@/lib/labs/heat";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const WARMS: [Warm, string, number, number][] = [["mix", "তাপ মেশাও", 80, 0], ["mess", "এলোমেলো", 60, 1], ["engine", "ইঞ্জিন", 200, 1]];
/** সব কণা একসঙ্গে নিজের পাশে থাকার সম্ভাবনা, ২ⁿ বারে ১ বার, পড়ার মতো করে */
const odds = (n: number) => { const all = 2 ** n; return n <= 9 ? `${bn(all)} বারে ১ বার` : n <= 16 ? `${bn(Math.floor(all / 1e3))} হাজারে ১ বার` : n <= 23 ? `${bn(Math.floor(all / 1e5))} লাখে ১ বার` : n <= 30 ? `${bn(Math.floor(all / 1e7))} কোটিতে ১ বার` : `১-এর পর ${bn(Math.floor(n * Math.log10(2)))}টা শূন্য, তাতে ১`; };
export function HeatLab() {
  const calm = useQuiet(), [step, setStep] = useState<Warm>("mix"), [at, setAt] = useState(80), [pick, setPick] = useState(0), [on, setOn] = useState<boolean | null>(null), [mess, setMess] = useState({ home: 1, back: false });
  const run = on ?? !calm, [low, high, by] = WARMTH[step], one = (n: number) => bn((Math.round(n * 10) / 10).toFixed(1)).replace("-", "−"), e = blend(at, pick), kj = one(Math.abs(e.Q) / 1000), work = carnot(at, SINKS[pick]) * 100, it = pick === 2 ? "থলে" : STUFF[pick].name;
  const { cheer, view } = useGoals("heat", [
    { t: "মিশিয়ে ঠিক ৪০° বানাও", ok: step === "mix" && Math.abs(e.T - 40) < 0.5 },
    { t: "সব কণা আবার নিজের ঘরে ফেরাও", ok: step === "mess" && mess.back },
    { t: "অর্ধেক তাপ কাজে লাগাও", ok: step === "engine" && work >= 50 },
  ]);
  const [big, small, hint] = step === "mix" ? [`${one(e.T)}°সে`, Math.abs(e.Q) < 1 ? "দুটোই ২০°, তাই তাপ নড়ে না" : e.Q > 0 ? `${it} থেকে পানিতে গেল ${kj} কিলোজুল` : `পানি থেকে ${["লোহায়", "কাচে", "থলেতে"][pick]} গেল ${kj} কিলোজুল`, Math.abs(e.Q) < 1 ? "তাপ যায় শুধু তাপমাত্রা আলাদা হলে। সমান হলেই সব থেমে যায়।" : `এনট্রপি একদিকে ${one(Math.min(Math.abs(e.own), Math.abs(e.pool)))} কমে, অন্যদিকে ${one(Math.max(e.own, e.pool))} বাড়ে। মোট বাড়ে, তাই উল্টোটা হয় না।`]
    : step === "mess" ? [`${bn(Math.round(mess.home * 100))}% ঘরে`, `সব ফেরা: ${odds(at)}`, "ফেরা নিষেধ না, শুধু এলোমেলো থাকার উপায় অনেক বেশি। কণা কমিয়ে দেখো।"]
    : [`${one(work)}%`, `১০০ জুল তাপে বড়জোর ${bn(Math.round(work))} জুল কাজ`, "এটা সবচেয়ে ভালো ইঞ্জিনের সীমা। আসল গাড়ির ইঞ্জিন পারে মোটামুটি ২০ থেকে ৩৫%।"];
  const chips = step === "mix" ? STUFF.map((q) => q.name) : step === "mess" ? ["এক পাশে", "দুই রং", "ধীর-দ্রুত"] : SINKS.map((q) => `${bn(q)}°সে`), fresh = () => setMess({ home: 1, back: false }), set = (v: number) => { setAt(v); setOn(true); fresh(); };
  return (
    <LabStage subject="physics" make={makeHeat} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, run, set, tell: (home, back) => setMess((o) => (Math.round(o.home * 100) === Math.round(home * 100) && (o.back || !back) ? o : { home, back: o.back || back })) }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{WARMS.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); fresh(); }}>{title}</button>)}</div>
      <div className="read"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "mix" ? `${it} শুরুতে: ${bn(at)}°সে` : step === "mess" ? `কণা: ${bn(at)}টা` : `আগুনের তাপমাত্রা: ${bn(at)}°সে`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(q) => set(+q.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={step === "mix" ? "কী ডোবাবে" : step === "mess" ? "শুরুতে কীভাবে সাজানো" : "ঠান্ডা দিকের তাপমাত্রা"}>{chips.map((n, i) => <button key={n} aria-pressed={pick === i} onClick={() => { setPick(i); setOn(true); fresh(); }}>{n}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setOn(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`heat${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
