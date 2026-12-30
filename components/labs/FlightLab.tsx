"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { DIAL, G as DOWN, lift as liftOf, LOADS, leave, makeFlight, PLANES, ratio, SPEEDS, STALL, takeoff, type Fly } from "@/lib/labs/flight";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const FLIES: [Fly, string, number, number][] = [["wing", "ডানা", 4, 1], ["rise", "উড়াল দাও", 70, 1], ["glide", "ইঞ্জিন বন্ধ", 2, 0]];
export function FlightLab() {
  const calm = useQuiet(), [step, setStep] = useState<Fly>("wing"), [at, setAt] = useState(4), [pick, setPick] = useState(1), [on, setOn] = useState<boolean | null>(null);
  const run = on ?? !calm, [low, high, by] = DIAL[step], wing = step === "wing", rise = step === "rise", kg = Math.round(liftOf(SPEEDS[pick], at) / DOWN / 10) * 10, dash = rise ? takeoff(at, LOADS[pick].m) : null, need = Math.round(leave(LOADS[pick].m) * 3.6), far = ratio(pick, at), deg = bn(at).replace("-", "−");
  const { cheer, view } = useGoals("flight", [
    { t: "সবচেয়ে বেশি লিফটের কোণ খোঁজো", ok: wing && at === STALL },
    { t: "বোঝাই প্লেনটা মাটি থেকে ওড়াও", ok: rise && pick === 2 && !!dash?.off },
    { t: "ছোট প্লেনে ৯ কিমি ভেসে যাও", ok: step === "glide" && pick === 0 && far >= 9 },
  ]);
  const [big, small, hint] = wing ? [`${bn(kg).replace("-", "−")} কেজি`, `ঘণ্টায় ${bn(SPEEDS[pick])} কিমিতে, ${kg >= 1000 ? "প্লেন ভেসে থাকে" : "প্লেনের জন্য কম"}`, at > STALL ? "কোণ বেশি হলে ওপরের বাতাস ডানা ছেড়ে ছিঁড়ে যায়, লিফট পড়ে যায়। এর নাম স্টল।" : "ওপরের বাতাস দ্রুত, চাপ কম। ডানা বাতাসকে নিচে ঠেলে, বাতাস ডানাকে ওপরে।"]
    : dash ? [dash.off ? `${bn(Math.round(dash.off))} মিটার` : "ওড়া হলো না", dash.off ? `${bn(Math.round(dash.took))} সেকেন্ড দৌড়, বেগ ${bn(need)} কিমি/ঘণ্টা` : `দরকার ছিল ${bn(need)} কিমি/ঘণ্টা`, "লিফট ওজনের সমান হলেই মাটি ছাড়ে। ওজন বেশি হলে বেগও বেশি লাগে।"]
    : [`${bn(far.toFixed(1))} কিমি`, "১ কিমি উঁচু থেকে, ইঞ্জিন ছাড়াই", "লিফট বাধার যত গুণ, উচ্চতার তত গুণ দূরে যায়। খুব কম বা খুব বেশি কোণ, দুটোই খারাপ।"];
  const chips = wing ? SPEEDS.map((v) => `${bn(v)} কিমি`) : rise ? LOADS.map((l) => l.name) : PLANES.map((q) => q.name), set = (v: number) => { setAt(v); setOn(true); };
  return (
    <LabStage subject="physics" make={makeFlight} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, run, set }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{FLIES.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{rise ? `ইঞ্জিনের জোর: ${bn(at)}%` : `ডানার কোণ: ${deg}°`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(e) => set(+e.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={wing ? "বাতাসের বেগ" : rise ? "কত ওজন" : "কোন প্লেন"}>{chips.map((n, i) => <button key={n} aria-pressed={pick === i} onClick={() => { setPick(i); setOn(true); }}>{n}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setOn(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`fly${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
