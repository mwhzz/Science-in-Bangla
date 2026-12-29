"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { beat, crowd, CROWD, EMPTY, makeShake, OWN, SWAYS, sway, type Sway } from "@/lib/labs/shake";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const STEPS: [Sway, string, number, number][] = [["tank", "পানির ট্যাংক", 10, 1], ["quake", "ভবন", 0.5, 0], ["bridge", "সেতু", 72, 1]];
export function ShakeLab() {
  const calm = useQuiet(), [step, setStep] = useState<Sway>("tank"), [at, setAt] = useState(10), [pick, setPick] = useState(1), [on, setOn] = useState<boolean | null>(null);
  const run = on ?? !calm, [low, high, by] = SWAYS[step], f = beat(at, pick), times = sway(at, pick)[0], hold = crowd(at, pick + 1);
  const { cheer, view } = useGoals("shake", [
    { t: "ট্যাংক সেকেন্ডে ঠিক ১ বার দোলাও", ok: step === "tank" && Math.abs(f - 1) < 0.01 },
    { t: "১ Hz কাঁপনেও দোল ৬ গুণের নিচে", ok: step === "quake" && Math.abs(at - OWN) < 0.051 && times < 6 },
    { t: "২ ঢেউয়ের দোলে ৮০০ জন সামলাও", ok: step === "bridge" && pick === 1 && hold >= CROWD },
  ]);
  const [big, small, hint] = step === "tank" ? [`${bn(f.toFixed(2))} Hz`, `এক দোলে ${bn((1 / f).toFixed(2))} সেকেন্ড, মোট ${bn(at + EMPTY)} টন`, "ভারী হলে ধীরে দোলে, খুঁটি শক্ত হলে দ্রুত। আস্তে বা জোরে টানো, তাল বদলায় না।"]
    : step === "quake" ? [`দোল ${bn(times.toFixed(1))} গুণ`, "মাটি যতটা কাঁপে তার তুলনায়", ["ভবনের নিজের তাল ১ Hz। ওই তালে কাঁপালে দোল জমে বিরাট হয়, এটাই অনুরণন।", "ড্যাম্পার দোলের শক্তিকে তাপ বানিয়ে ফেলে, গাড়ির শক অ্যাবজরবারের মতো।", "বল উল্টো দিকে টেনে দোল কমায়। তাইপে ১০১ ভবনে ঝোলে ৬৬০ টনের বল।"][pick]]
    : [`${bn(Math.round(hold / 10) * 10)} জন`, "প্রায়, এর বেশি হাঁটলে দোল বাড়ে", hold >= CROWD ? "লন্ডনের মিলেনিয়াম সেতু ২০০০ সালে এভাবে দুলেছিল। পরে বসে ৩৭টা ড্যাম্পার।" : "যেখানে সেতু নড়ে না, সেখানে ড্যাম্পার বেকার। দোল যেখানে বেশি, সেখানে নাও।"];
  const chips = step === "tank" ? ["চিকন খুঁটি", "মাঝারি", "মোটা"] : step === "quake" ? ["খালি", "ড্যাম্পার", "ঝোলা বল"] : ["১ ঢেউ", "২ ঢেউ", "৩ ঢেউ"], set = (q: number) => { setAt(q); setOn(true); };
  return (
    <LabStage subject="physics" make={makeShake} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, run, set }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{STEPS.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "tank" ? `পানি: ${bn(at)} টন` : step === "quake" ? `মাটি কাঁপে সেকেন্ডে ${bn(at.toFixed(2))} বার` : `ড্যাম্পার বসেছে: ${bn(at)} মিটারে`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(q) => set(+q.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={step === "tank" ? "খুঁটি" : step === "quake" ? "ভবনে কী আছে" : "সেতুর দোলের আকার"}>{chips.map((n, i) => <button key={n} aria-pressed={pick === i} onClick={() => { setPick(i); setOn(true); }}>{n}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setOn(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`shake${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
