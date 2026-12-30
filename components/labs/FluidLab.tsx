"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { AIR as SKY, CAR, gauge, makeFluid, RATES as INLET, REACH as DEPTHS, rush, SEAS, shrink, STROKE, TIMES, under, type Flow } from "@/lib/labs/fluid";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const FLOWS: [Flow, string, number, number][] = [["deep", "গভীরে নামো", 4, 0], ["press", "গাড়ি তোলো", 100, 0], ["pipe", "সরু নল", 70, 1]];
export function FluidLab() {
  const calm = useQuiet(), [step, setStep] = useState<Flow>("deep"), [at, setAt] = useState(4), [pick, setPick] = useState(0), [on, setOn] = useState<boolean | null>(null);
  const run = on ?? !calm, [low, high, by] = DEPTHS[step], P = under(at, pick), size = shrink(at, pick), out = at * TIMES[pick], fast = rush(INLET[pick], at), left = gauge(INLET[pick], at) / 1000;
  const { cheer, view } = useGoals("fluid", [
    { t: "বেলুনটা ঠিক অর্ধেক করো", ok: step === "deep" && Math.abs(size - 0.5) < 0.01 },
    { t: "২০০ নিউটনেই গাড়ি তোলো", ok: step === "press" && at <= 200 && out >= CAR },
    { t: "নলে বাইরের বাতাস টেনে আনো", ok: step === "pipe" && left < 0 },
  ]);
  const [big, small, hint] = step === "deep" ? [`চাপ ${bn((P / SKY).toFixed(1))} গুণ`, `${bn(Math.round(P / 1000))} কিলোপ্যাসকেল, বেলুন ${bn(Math.round(size * 100))}%`, "যত গভীরে, মাথার ওপর তত পানি। চাপ আসে সব দিক থেকে, তাই বেলুন ছোট হয়।"]
    : step === "press" ? [`${bn(out)} N`, `তোমার জোরের ${bn(TIMES[pick])} গুণ, গাড়ি ${out >= CAR ? "ওঠে" : "নড়ে না"}`, `জোর ${bn(TIMES[pick])} গুণ, কিন্তু ${bn(STROKE * 100)} সেমি চাপলে গাড়ি ওঠে মোটে ${bn((STROKE * 1000) / TIMES[pick])} মিমি। শক্তি বাড়ে না।`]
    : [`${bn(fast.toFixed(1))} মি/সে`, `বেগ ${bn((fast / INLET[pick]).toFixed(1))} গুণ, চাপ ${bn((gauge(INLET[pick], 100) / 1000 - left).toFixed(1))} কিলোপ্যাসকেল কম`, left < 0 ? "চাপ বাতাসের চেয়েও কম, তাই বাতাস ঢুকে পড়ছে। স্প্রে বোতল এভাবেই তরল টানে।" : "একই পানি সরু পথে যেতে জোরে ছোটে। বেগ যেখানে বেশি, চাপ সেখানে কম।"];
  const chips = step === "deep" ? SEAS.map((q) => q.name) : step === "press" ? TIMES.map((q) => `${bn(q)} গুণ বড়`) : ["আস্তে", "মাঝারি", "জোরে"], set = (v: number) => { setAt(v); setOn(true); };
  return (
    <LabStage subject="physics" make={makeFluid} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, run, set }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{FLOWS.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "deep" ? `গভীরতা: ${bn(at)} মিটার` : step === "press" ? `ঠেলা: ${bn(at)} নিউটন` : `সরু জায়গা: নলের ${bn(at)}% চওড়া`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(q) => set(+q.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={step === "deep" ? "কোন পানি" : step === "press" ? "বড় পিস্টন কত বড়" : "পানির বেগ"}>{chips.map((n, i) => <button key={n} aria-pressed={pick === i} onClick={() => { setPick(i); setOn(true); }}>{n}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setOn(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`flu${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
