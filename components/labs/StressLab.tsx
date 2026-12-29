"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { bend, edge, FORMS, G, HEIGHTS, hoop, LIMIT, makeStress, pressure, reach, root, snaps, stays, stretch, STUFF, weight, worst, type Strain } from "@/lib/labs/stress";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const STEPS: [Strain, string, number, number][] = [["pull", "তার টানো", 15, 0], ["wing", "ডানা বাঁকাও", 10, 0], ["hole", "জানালা", 150, 1]];
export function StressLab() {
  const calm = useQuiet(), [step, setStep] = useState<Strain>("pull"), [at, setAt] = useState(15), [pick, setPick] = useState(0), [on, setOn] = useState<boolean | null>(null);
  const run = on ?? !calm, [low, high, by] = reach(step, pick), q = pressure(at), torn = step === "pull" && snaps(at, pick), left = stays(q, pick) * 1000, tip = bend(at / 100, pick) * 100, foot = root(at / 100, pick), kg = weight(at / 100, pick), k = worst(at / 100), peak = k * hoop(pick), { side, top } = edge(at / 100);
  const { cheer, view } = useGoals("stress", [
    { t: "৩০ কেজি ঝোলাও, তার যেন ফেরে", ok: step === "pull" && at >= 30 && !torn && left < 1 },
    { t: "৫০ কেজির দণ্ডে বাঁক ১০ সেমির কম", ok: step === "wing" && kg <= 50 && tip < 10 && foot < LIMIT },
    { t: "১১ কিমিতে টান ১৬০-এর নিচে আনো", ok: step === "hole" && pick === 2 && peak < 160 },
  ]);
  const mm = stretch(q, pick) * 1000;
  const [big, small, hint] = step === "pull" ? [torn ? "ছিঁড়ে গেল" : `${bn(Math.round(q))} MPa`, torn ? `${bn((STUFF[pick].u / G).toFixed(0))} কেজির বেশি এই তার পারে না` : left >= 1 ? `ছাড়লেও মিটারে ${bn(Math.round(left))} মিমি লম্বা থাকে` : `মিটারে ${bn(mm.toFixed(1))} মিমি বাড়ে, ছাড়লে ফেরে`, ["তারটা ১ বর্গমিলিমিটার মোটা। একটু টানলে ফেরে, বেশি টানলে লম্বাই থেকে যায়।", "এটা প্লেনের ২০২৪-T3 সংকর ধাতু। ইস্পাতের তিন ভাগের এক ভাগ ভারী।", "আঁশ বরাবর টানলে খুব শক্ত, তবে আগে থেকে জানান না দিয়ে হঠাৎ ছেঁড়ে।"][pick]]
    : step === "wing" ? [foot >= LIMIT ? "টেকে না" : `${bn(tip.toFixed(tip < 10 ? 1 : 0))} সেমি`, `ওজন ${bn(Math.round(kg))} কেজি, গোড়ায় টান ${bn(Math.round(foot))} MPa`, ["নিরেট দণ্ড দ্বিগুণ পুরু করলে বাঁক কমে ৮ ভাগের ১ ভাগ হয়, ওজন মোটে দ্বিগুণ।", "মাঝখানে টান কম, তাই ভেতরটা ফাঁকা রাখলে ওজন বাঁচে, জোর তেমন কমে না।", "ধাতু ওপরে আর নিচে, যেখানে টান বেশি। প্লেনের ডানার ভেতরে এমন দণ্ডই থাকে।"][pick]]
    : [`${bn(Math.round(peak))} MPa`, `গায়ের টানের ${bn(k.toFixed(1))} গুণ, ${Math.abs(side - top) < 0.02 ? "সব পাশে সমান" : side > top ? "জানালার পাশে" : "মাথায় আর নিচে"}`, peak >= LIMIT ? "এত টানে উড়তে উড়তে ফাটল ধরে। ফাটল এখানে অনেক দ্রুত বাড়িয়ে দেখানো।" : k < 1.7 ? "প্লেনের বেড়ের টান লম্বালম্বি টানের দ্বিগুণ। তাই লম্বাটে জানালাই ভালো।" : "ফুটোর পাশ ঘুরে যেতে টান জমে যায়। আসল প্লেনে এখানে বাড়তি মোটা পাত থাকে।"];
  const chips = step === "pull" ? ["ইস্পাত", "অ্যালুমিনিয়াম", "কার্বন"] : step === "wing" ? FORMS : HEIGHTS.map((n) => `${bn(n)} কিমি`), set = (n: number) => { setAt(n); setOn(true); };
  return (
    <LabStage subject="physics" make={makeStress} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, run, set }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{STEPS.map(([n, title, from, which]) => <button key={n} aria-pressed={step === n} onClick={() => { setStep(n); setAt(from); setPick(which); setOn(null); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "pull" ? `ঝোলানো ওজন: ${bn(at)} কেজি` : step === "wing" ? `ডানার দণ্ড: ${bn(at)} সেমি পুরু` : `জানালা: চওড়া উচ্চতার ${bn(at)}%`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(n) => set(+n.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={step === "pull" ? "কিসের তার" : step === "wing" ? "দণ্ডের গড়ন" : "কত ওপরে উড়ছে"}>{chips.map((n, i) => <button key={n} aria-pressed={pick === i} onClick={() => { setPick(i); setAt(Math.min(at, reach(step, i)[1])); setOn(true); }}>{n}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setOn(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`str${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
