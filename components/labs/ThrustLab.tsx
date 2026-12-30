"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { BREATH, AWAY, cargo, ESCAPE, FUELS, G as FALLING, gain, LOST as WASTE, makeThrust, MASS, NEED, push as thrustOf, PUSHES, recoil, TOOLS, type Shove } from "@/lib/labs/thrust";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const SHOVES: [Shove, string, number, number][] = [["throw", "ছুড়ে মারো", 3, 1], ["lift", "মাটি ছাড়ো", 1200, 1], ["orbit", "কক্ষপথে", 80, 0]];
export function ThrustLab() {
  const calm = useQuiet(), [step, setStep] = useState<Shove>("throw"), [at, setAt] = useState(3), [pick, setPick] = useState(1), [on, setOn] = useState<boolean | null>(null);
  const run = on ?? !calm, [low, high, by] = PUSHES[step], v = recoil(at, pick), secs = AWAY / v, F = thrustOf(at, pick), W = MASS * FALLING, dv = gain(at, pick + 1), safe = v > 0 && secs <= BREATH;
  const { cheer, view } = useGoals("thrust", [
    { t: "২ কেজি ছুড়ে জাহাজে ফেরো", ok: step === "throw" && pick === 1 && safe },
    { t: "রকেট মাটি থেকে তোলো", ok: step === "lift" && F > W },
    { t: "কক্ষপথে পৌঁছাও", ok: step === "orbit" && dv >= NEED },
  ]);
  const [big, small, hint] = step === "throw" ? [`${bn(v.toFixed(2))} মি/সে`, `ফিরতে ${bn(Math.ceil(secs))} সেকেন্ড, অক্সিজেন ৬০-এর`, "একদিকে কিছু ছুড়লে নিজে উল্টো দিকে যাও। বাতাস বা মাটি লাগে না, রকেটেও তাই।"]
    : step === "lift" ? [`${bn(Math.round(F / FALLING / 1000))} টন ঠেলা`, F > W ? `ওজন ৫৫০ টন, ত্বরণ ${bn((F / MASS - FALLING).toFixed(1))} মি/সে²` : "ওজন ৫৫০ টন, তাই নড়ে না", "রকেট বাতাসকে না, নিজের গ্যাসকে ঠেলে। আসল ফ্যালকন ৯: ৫৪৯ টন, ঠেলা ৭৭৬ টন।"]
    : [`${bn(dv.toFixed(1))} কিমি/সে`, `আসল মাল মোট ভরের ${bn((cargo(at) * 100).toFixed(1))}%`, dv - WASTE >= ESCAPE ? "এত বেগে পৃথিবীর টান আর ধরে রাখতে পারে না।" : pick === 0 ? "এক ধাপে খালি ট্যাংকও শেষ পর্যন্ত বইতে হয়। এই হিসাবে তাই এক ধাপে কক্ষপথ হয় না।" : "খালি ট্যাংক ফেলে দিলে বাকিটা হালকা হয়, তাই একই জ্বালানিতে বেশি বেগ মেলে।"];
  const chips = step === "throw" ? TOOLS.map((q) => q.name) : step === "lift" ? FUELS.map((q) => q.name) : ["১ ধাপ", "২ ধাপ", "৩ ধাপ"], set = (q: number) => { setAt(q); setOn(true); };
  return (
    <LabStage subject="physics" make={makeThrust} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, run, set }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{SHOVES.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "throw" ? `ছোড়ার বেগ: ${bn(at)} মি/সে` : step === "lift" ? `সেকেন্ডে গ্যাস: ${bn(at)} কেজি` : `জ্বালানি: মোট ভরের ${bn(at)}%`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(q) => set(+q.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={step === "throw" ? "কী ছুড়বে" : step === "lift" ? "কোন জ্বালানি" : "কয় ধাপের রকেট"}>{chips.map((n, i) => <button key={n} aria-pressed={pick === i} onClick={() => { setPick(i); setOn(true); }}>{n}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setOn(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`thr${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
