"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { FOLKS, GUSTS, kick, makeAir, PACE, resist, SAFE, settle, SHAPES, type Gust } from "@/lib/labs/air";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const BLASTS: [Gust, string, number, number][] = [["drag", "বাতাসের বাধা", 80, 0], ["fall", "প্যারাস্যুট", 0, 1], ["kick", "ফ্রি কিক", 0, 1]];
const ENDS = { goal: "গোল!", wall: "দেয়ালে লাগে", wide: "বাইরে যায়", saved: "ধরা পড়ে" };
export function AirLab() {
  const calm = useQuiet(), [step, setStep] = useState<Gust>("drag"), [at, setAt] = useState(80), [pick, setPick] = useState(0), [on, setOn] = useState<boolean | null>(null);
  const run = on ?? !calm, [low, high, by] = GUSTS[step], F = resist(at, pick), v = settle(at, pick), shot = step === "kick" ? kick(at, pick) : null, two = (n: number) => bn(n.toFixed(n < 1 ? 2 : 1));
  const { cheer, view } = useGoals("air", [
    { t: "১২০ বেগেও বাধা ১-এর নিচে রাখো", ok: step === "drag" && at >= 120 && F < 1 },
    { t: "১০০ কেজির মানুষকে নিরাপদে নামাও", ok: step === "fall" && pick === 2 && v < SAFE },
    { t: "দেয়াল ঘুরিয়ে গোল দাও", ok: shot?.end === "goal" },
  ]);
  const [big, small, hint] = step === "drag" ? [`${two(F)} নিউটন`, ["একই চওড়া বলের ২.৫ গুণ", "একই চওড়া থালার অর্ধেকেরও কম", "একই চওড়া বলের ৯ ভাগের ১ ভাগ"][pick], pick === 2 ? "লম্বা লেজের গায়ে লেগে বাতাস শান্তভাবে মেলে। মাছ আর প্লেনের গড়ন তাই এমন।" : "পেছনে বাতাস যত এলোমেলো, বাধা তত বেশি। বেগ দ্বিগুণ হলে বাধা চার গুণ।"]
    : step === "fall" ? [`${bn(v.toFixed(1))} মি/সে`, v < SAFE ? "এই বেগে নিরাপদে নামা যায়" : `ঘণ্টায় ${bn(Math.round(v * 3.6))} কিমি, নামার জন্য বেশি`, "বেগ বাড়লে বাধা বাড়ে। বাধা ওজনের সমান হলেই বেগ আর বাড়ে না, এটাই শেষ বেগ।"]
    : [ENDS[shot!.end], `বল বাঁকে ${bn(Math.abs(shot!.bend).toFixed(1))} মিটার`, at < 0 ? "উল্টো ঘূর্ণিতে বল গোল থেকে আরও দূরে যায়। অন্য দিকে ঘোরাও।" : "ঘূর্ণি বাতাসকে একদিকে ঠেলে, বাতাস বলকে উল্টো দিকে। এর নাম ম্যাগনাস প্রভাব।"];
  const chips = step === "drag" ? SHAPES.map((q) => q.name) : step === "fall" ? FOLKS.map((q) => `${bn(q)} কেজি`) : PACE.map((q) => `${bn(q)} কিমি`), set = (q: number) => { setAt(q); setOn(true); };
  return (
    <LabStage subject="physics" make={makeAir} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, run, set }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{BLASTS.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "drag" ? `বেগ: ঘণ্টায় ${bn(at)} কিমি` : step === "fall" ? (at ? `প্যারাস্যুট: ${bn(at)} মিটার চওড়া` : "প্যারাস্যুট: নেই") : `ঘূর্ণি: সেকেন্ডে ${bn(at).replace("-", "−")} পাক`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(q) => set(+q.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={step === "drag" ? "আকার" : step === "fall" ? "কত ওজনের মানুষ" : "কিকের বেগ, ঘণ্টায়"}>{chips.map((n, i) => <button key={n} aria-pressed={pick === i} onClick={() => { setPick(i); setOn(true); }}>{n}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setOn(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`air${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
