"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { colour, DOTS, energy, fade, leak, makeQuanta, METALS, QE, shine, stripe, TINY, wave, type Tiny } from "@/lib/labs/quanta";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const STEPS: [Tiny, string, number, number][] = [["slits", "দুই ফাঁক", 600, 0], ["dots", "রঙিন দানা", 6, 0], ["tunnel", "সুড়ঙ্গ", 0.7, 0]];
const amp = (I: number) => { const [v, u] = I >= 1e-9 ? [I * 1e9, "nA"] : [I * 1e12, "pA"]; return `${bn(v >= 10 ? Math.round(v) : v >= 1 ? v.toFixed(1) : v >= 0.1 ? v.toFixed(2) : v.toFixed(3))} ${u}`; };
const crowd = (v: number) => { const [q, w] = v >= 1e10 ? [v / 1e10, "হাজার কোটি"] : v >= 1e7 ? [v / 1e7, "কোটি"] : v >= 1e5 ? [v / 1e5, "লাখ"] : [v / 1e3, "হাজার"]; return `${bn(q >= 10 ? Math.round(q) : q.toFixed(1))} ${w}`; };
export function QuantaLab() {
  const calm = useQuiet(), [step, setStep] = useState<Tiny>("slits"), [at, setAt] = useState(600), [pick, setPick] = useState(0), [on, setOn] = useState<boolean | null>(null);
  const run = on ?? !calm, [low, high, by] = TINY[step], w = stripe(at) * 1000, nm = step === "dots" ? shine(at, pick) : 0, I = step === "tunnel" ? leak(at, pick) : 0;
  const { cheer, view } = useGoals("quanta", [
    { t: "ডোরা আধা মিলিমিটার দূরে নাও", ok: step === "slits" && pick === 0 && w >= 0.5 },
    { t: "দানা থেকে সবুজ আলো বের করো", ok: step === "dots" && colour(nm) === "সবুজ" },
    { t: "০.৫ nm দূর থেকেই ১ nA আনো", ok: step === "tunnel" && at >= 0.5 && I >= 1e-9 },
  ]);
  const [big, small, hint] = step === "slits" ? [pick ? "ডোরা নেই" : `${bn(w.toFixed(2))} মিমি`, pick === 2 ? "পথ জানা গেলেই ডোরা মুছে যায়" : `${pick ? "" : "ডোরার দূরত্ব, "}ঢেউ ${bn(Math.round(wave(at) * 1e12))} পিকোমিটার`, pick === 2 ? "কোন ফাঁক দিয়ে গেল সেটা ধরতে গেলেই ঢেউ দুটো আর মিশতে পারে না।" : pick ? "একটা ফাঁকে মেশার মতো আরেকটা ঢেউ নেই। তাই শুধু একটা ছড়ানো দাগ।" : "প্রতিটা ইলেকট্রন পড়ে একটা ফোঁটায়, অথচ সব মিলে ঢেউয়ের ডোরা বানায়।"]
    : step === "dots" ? [nm < 400 ? "অদৃশ্য আলো" : `${colour(nm)} আলো`, `${bn(Math.round(nm))} nm ঢেউ, শক্তি ${bn(energy(nm).toFixed(2))} eV`, "ইলেকট্রন ছোট জায়গায় আটকালে শক্তির ধাপ বড় হয়, আলো লাল থেকে নীলে সরে।"]
    : [amp(I), `সেকেন্ডে ${crowd(I / QE)} ইলেকট্রন`, `ফাঁক টপকানোর শক্তি নেই, তবু ঢেউয়ের লেজ ওপারে পৌঁছায়। ০.১ nm কাছে এলে ${bn(Math.round(Math.exp(fade(pick) * 0.1)))} গুণ।`];
  const chips = step === "slits" ? ["দুটোই খোলা", "একটা বন্ধ", "পথ দেখো"] : (step === "dots" ? DOTS : METALS).map((q) => q.name), set = (q: number) => { setAt(q); setOn(true); };
  return (
    <LabStage subject="physics" make={makeQuanta} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, run, set }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{STEPS.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "slits" ? `ইলেকট্রনের শক্তি: ${bn(at)} eV` : step === "dots" ? `দানার ব্যাস: ${bn(at.toFixed(1))} ন্যানোমিটার` : `টিপের ফাঁক: ${bn(at.toFixed(2))} ন্যানোমিটার`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(q) => set(+q.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={step === "slits" ? "ফাঁক" : step === "dots" ? "কী দিয়ে তৈরি" : "কোন ধাতু"}>{chips.map((n, i) => <button key={n} aria-pressed={pick === i} onClick={() => { setPick(i); setOn(true); }}>{n}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setOn(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`qua${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
