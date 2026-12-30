"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { COW, DIALS, goal as pathAt, halt, makeMotion, PATHS, ROADS, STARTS, travel as gone, turn, type Drive, type Look } from "@/lib/labs/motion";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const DRIVES: [Drive, string, number, number][] = [["hand", "নিজে চালাও", 3, 0], ["gain", "ত্বরণ দাও", 2, 0], ["brake", "ব্রেক কষো", 40, 0]];
export function MotionLab() {
  const calm = useQuiet(), [step, setStep] = useState<Drive>("hand"), [at, setAt] = useState(3), [pick, setPick] = useState(0), [on, setOn] = useState<boolean | null>(null), [go, setGo] = useState(0), [q, setQ] = useState<Look>({ state: "auto", x: 3, v: 0, score: 0 });
  const auto = on ?? !calm, [low, high, by] = DIALS[step], hand = step === "hand", u = STARTS[pick], far = gone(u, at, 6), rest = turn(u, at), road = ROADS[pick], stop = halt(at, road.a), one = (n: number) => bn(n.toFixed(1)).replace("-", "−"), pct = Math.floor(q.score * 100 + 1e-6);
  const { cheer, view } = useGoals("motion", [
    { t: "বিন্দুরেখার সঙ্গে ৮০% মেলাও", ok: hand && q.state === "done" && q.score >= 0.8 },
    { t: "সামনে গিয়ে উল্টো ফেরা গতি বানাও", ok: step === "gain" && rest > 0 },
    { t: "গরুর আগে, ৫ মিটারের মধ্যে থামো", ok: step === "brake" && stop.all <= COW && stop.all >= COW - 5 },
  ]);
  const way = q.v > 0.3 ? "সামনে যাচ্ছে, তাই গ্রাফ উঠছে" : q.v < -0.3 ? "পেছনে যাচ্ছে, তাই গ্রাফ নামছে" : "থেমে আছে, তাই গ্রাফ সমান";
  const [big, small, hint] = hand ? [q.state === "done" ? `${bn(pct)}% মিলেছে` : `${one(Math.abs(q.v) < 0.05 ? 0 : q.v)} মি/সে`, q.state === "done" ? (pct >= 80 ? "দারুণ! তুমি গ্রাফ পড়তে পারো" : "আবার শুরু করো, আগে গ্রাফটা দেখে নাও") : q.state === "ready" ? "গাড়ি নড়ালেই ঘড়ি চলবে" : way, q.state === "auto" ? "গাড়ি এখন নিজে চলছে। ধরে টানো, বিন্দুরেখার মতো করে চালাও।" : "গ্রাফ যত খাড়া, বেগ তত বেশি। সমান রেখা মানে গাড়ি থেমে আছে।"]
    : step === "gain" ? [`${one(far[0])} মিটার`, `৬ সেকেন্ডে সরে, শেষ বেগ ${one(far[1])} মি/সে`, rest ? `${one(rest)} সেকেন্ডে গাড়ি থামে, তারপর উল্টো দিকে ছোটে। ত্বরণ কিন্তু সারাক্ষণ একই।` : at > 0 ? "ছাপগুলোর ফাঁক বাড়ছে, মানে বেগ বাড়ছে। ত্বরণ একই, তাই বেগের গ্রাফ সোজা।" : at < 0 ? (u ? "বেগ কমছে, তাই ছাপগুলোর ফাঁকও কমছে।" : "ত্বরণ ঋণাত্মক, তাই গাড়ি পেছন দিকে জোর বাড়ায়।") : u ? "ত্বরণ শূন্য, তাই বেগ বদলায় না। ছাপগুলোও সমান দূরে।" : "বেগ নেই, ত্বরণও নেই। গাড়ি দাঁড়িয়ে আছে।"]
    : [`${one(stop.all)} মিটার`, `ভাবতেই ${one(stop.think)}, ব্রেক কষে আরও ${one(stop.brake)}`, "বেগ দ্বিগুণ হলে ব্রেকের পথ চার গুণ। ভাবতে ১ সেকেন্ড ধরা হয়েছে, রাস্তার হিসাব আনুমানিক।"];
  const again = (k: number) => { setAt(pathAt(k, 0)); setOn(false); setGo(go + 1); };
  return (
    <LabStage subject="physics" make={makeMotion} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, auto, go, set: setAt, hold: () => setOn(false), tell: (n) => setQ((o) => (o.state === n.state && o.x.toFixed(1) === n.x.toFixed(1) && o.v.toFixed(1) === n.v.toFixed(1) && o.score.toFixed(2) === n.score.toFixed(2) ? o : n)) }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{DRIVES.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); }}>{title}</button>)}</div>
      <div className="read"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{hand ? `অবস্থান: ${one(auto ? q.x : at)} মিটার` : step === "gain" ? `ত্বরণ: ${bn(at).replace("-", "−")} মি/সে²` : `বেগ: ঘণ্টায় ${bn(at)} কিমি`}</span><Range min={String(low)} max={high} step={hand ? "0.1" : String(by)} value={hand && auto ? Math.round(q.x * 10) / 10 : at} onChange={(e) => { setAt(+e.target.value); if (hand) setOn(false); else setOn(true); }} /></label>
      <div className="choices thirds" role="group" aria-label={hand ? "কোন গ্রাফ" : step === "gain" ? "শুরুর বেগ" : "কেমন রাস্তা"}>{hand ? PATHS.map((_, i) => <button key={i} aria-pressed={pick === i} onClick={() => { setPick(i); again(i); }}>{["সহজ", "মাঝারি", "কঠিন"][i]}</button>) : step === "gain" ? STARTS.map((k, i) => <button key={k} aria-pressed={pick === i} aria-label={`শুরুর বেগ ${bn(k)} মিটার প্রতি সেকেন্ড`} onClick={() => setPick(i)}>{bn(k)} মি/সে</button>) : ROADS.map((r, i) => <button key={r.name} aria-pressed={pick === i} onClick={() => setPick(i)}>{r.name}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => (hand ? again(pick) : setOn(!auto))}>{hand ? "শুরু করো" : auto ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`kin${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
