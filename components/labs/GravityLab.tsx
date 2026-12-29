"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { caught, CEE, closest, drift, flee, limit, makeGravity, MASSES, THINGS, turn, WARPS, type Warp } from "@/lib/labs/gravity";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const STEPS: [Warp, string, number, number][] = [["bend", "আলো বাঁকে", 4, 0], ["clock", "GPS ঘড়ি", 400, 0], ["squeeze", "চেপে ছোট", 0, 0]];
const comma = (v: number) => bn(String(v).replace(/\B(?=(\d{3})+$)/g, ",")), pow = (v: number) => { const n = 10 ** v; const [q, w] = n >= 1e7 ? [n / 1e7, " কোটি"] : n >= 1e5 ? [n / 1e5, " লাখ"] : n >= 1e3 ? [n / 1e3, " হাজার"] : [n, ""]; return `${bn(q >= 10 ? Math.round(q) : +q.toFixed(1))}${w} গুণ`; };
export function GravityLab() {
  const calm = useQuiet(), [step, setStep] = useState<Warp>("bend"), [at, setAt] = useState(4), [pick, setPick] = useState(0), [on, setOn] = useState<boolean | null>(null);
  const run = on ?? !calm, [low, high, by] = WARPS[step], lost = step === "bend" && caught(at, pick), A = step === "bend" && !lost ? turn(at, pick) : 0, deg = (A * 180) / Math.PI, o = drift(at), day = [o.net, o.speed, o.high][pick], black = step === "squeeze" && at >= limit(pick), v = step === "squeeze" ? flee(at, pick) : 0;
  const { cheer, view } = useGoals("gravity", [
    { t: "আলোকে প্রায় উল্টো ফিরিয়ে দাও", ok: step === "bend" && !lost && deg > 160 && deg < 210 },
    { t: "ওপরের ঘড়ি মাটির সঙ্গে মেলাও", ok: step === "clock" && pick === 0 && Math.abs(day) < 1 },
    { t: "পৃথিবীকে কৃষ্ণগহ্বর বানাও", ok: black && pick === 0 },
  ]);
  const near = Math.abs(at - 20200) < 200 ? " (GPS)" : at <= 450 ? " (ISS)" : "";
  const [big, small, hint] = step === "bend" ? [lost ? (pick ? "গায়ে লাগে" : "ধরা পড়ে") : pick === 2 ? `${bn((deg * 3600).toFixed(2))}″` : `${bn(Math.round(deg))}° বাঁকে`, lost ? (pick ? "আলো তারার গায়ে গিয়ে পড়ে" : "২.৬ ব্যাসার্ধের ভেতরে তাক করলে শেষ") : pick === 2 ? `৩ কিমি দূরের ${bn((A * 3e5).toFixed(1))} সেমি জিনিসের সমান` : `সবচেয়ে কাছে আসে ${bn(closest(at, pick).toFixed(1))} ব্যাসার্ধে`, pick === 2 ? "১৯১৯ সালের সূর্যগ্রহণে তারার জায়গা মেপে এই বাঁক প্রথম দেখা যায়।" : "আলো নিজের মতো সোজাই চলে। বাঁকা স্থান-কালে সোজা পথটাই বেঁকে যায়।"]
    : step === "clock" ? [`${day > 0 ? "+" : "−"}${bn(Math.abs(day).toFixed(1))} µs`, `${Math.abs(day) < 1 && !pick ? "দুই ঘড়ি প্রায় মিলে গেছে" : `দিনে। আলো ততক্ষণে যায় ${bn((Math.abs(day) * CEE * 1e-9).toFixed(1))} কিমি`}`, pick === 1 ? "যে ঘড়ি জোরে ছোটে, সেটা ধীরে চলে। নিচে ঘুরলে বেগ বেশি, তাই তফাতও বেশি।" : pick ? "পৃথিবী থেকে দূরে মহাকর্ষ দুর্বল। সেখানে ঘড়ি মাটির চেয়ে জোরে চলে।" : "ওপরে মহাকর্ষ দুর্বল, ঘড়ি এগোয়। আবার ছোটে বলে পিছোয়। GPS দুটোই ধরে।"]
    : [black ? "কৃষ্ণগহ্বর" : v >= 1e6 ? `আলোর ${bn(((v / CEE) * 100).toFixed(v >= 3e7 ? 0 : 1))}%` : `${bn(v >= 1e5 ? Math.round(v / 1000) : (v / 1000).toFixed(1))} কিমি/সে`, black ? "পালাতে আলোর চেয়ে বেশি বেগ লাগত" : "এই বেগে ছুড়লে তবেই পালানো যায়", black ? "ভর একই আছে, তাই দূরে টানও আগের মতো। দূরের গ্রহ-চাঁদ আগের পথেই ঘুরত।" : pick === 1 ? "সূর্য নিজে থেকে কখনো কৃষ্ণগহ্বর হবে না। তার ভর যথেষ্ট নয়।" : "কোনো যন্ত্রে এত চাপ দেওয়া যায় না। খুব ভারী তারা ধসে পড়লে এমন হয়।"];
  const chips = step === "clock" ? ["দুটো মিলে", "শুধু বেগ", "শুধু মহাকর্ষ"] : (step === "bend" ? MASSES : THINGS).map((q) => q.name), set = (q: number) => { setAt(q); setOn(true); };
  return (
    <LabStage subject="physics" make={makeGravity} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, run, set }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{STEPS.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "bend" ? `নিশানা: কেন্দ্র থেকে ${bn(at)} ব্যাসার্ধ দূরে` : step === "clock" ? `উচ্চতা: ${comma(at)} কিমি${near}` : at ? `ব্যাস ছোট করা: ${pow(at)}` : "ব্যাস ছোট করা: এখনো না"}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(q) => set(+q.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={step === "bend" ? "কীসের পাশ দিয়ে" : step === "clock" ? "কোন প্রভাব" : "কী চাপবে"}>{chips.map((n, i) => <button key={n} aria-pressed={pick === i} onClick={() => { setPick(i); setOn(true); }}>{n}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setOn(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`gra${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
