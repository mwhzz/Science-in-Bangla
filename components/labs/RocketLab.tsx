"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { END, far, makeRocket, pull, speed, sum, V0, type Step as Leg } from "@/lib/labs/rocket";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const STEPS: [Leg, string][] = [["flat", "সমান বেগ"], ["far", "বেগ বদলায়"], ["rate", "এই মুহূর্ত"]];
/** তিন ধাপ, প্রতি ধাপে একটাই স্লাইডার আর একটাই কথা */
export function RocketLab() {
  const calm = useQuiet(), [now, setNow] = useState(0), [go, setGo] = useState<boolean | null>(null), [step, setStep] = useState<Leg>("flat"), [n, setN] = useState(1);
  // যে নড়াচড়া কম চায় তার জন্য শুরুতেই একটা থামা ছবি
  const run = go ?? !calm, t = go === null && calm ? 90 : now, still = (v: number) => { setGo(false); setNow(v); };
  const s = far(step, t) / 1000, guess = sum(step, t, n) / 1000, off = s > 0.01 ? Math.max(0, guess / s - 1) * 100 : 0, a = pull(t);
  const { cheer, view } = useGoals("rocket", [
    { t: "রকেটকে ৫০ কিমি ওপরে থামাও", ok: step === "flat" && !run && Math.abs(s - 50) <= 1 },
    { t: "টুকরো বাড়িয়ে ভুল ৫%-এর নিচে নামাও", ok: step === "far" && t === END && off < 5 },
    { t: "ত্বরণ ঠিক ৩০ হয় কখন, খুঁজে বের করো", ok: step === "rate" && !run && Math.abs(a - 30) <= 0.6 },
  ]);
  const [big, small, hint] = step === "flat" ? [`${bn(s.toFixed(1))} কিমি`, `সেকেন্ডে ${bn(V0)} মিটার বেগে ${bn(t)} সেকেন্ড`, "বেগ বদলায় না, তাই একটা আয়তক্ষেত্রই পুরো দূরত্ব।"]
    : step === "far" ? [`${bn(guess.toFixed(1))} কিমি`, `আসলে ${bn(s.toFixed(1))} কিমি, ভুল ${bn(off.toFixed(off < 9.95 ? 1 : 0))}%`, "বেগুনি অংশটুকু ভুল। টুকরো যত ছোট, ভুল তত কম। বাতাসের বাধা ধরা হয়নি।"]
    : [`${bn(a.toFixed(1))} মি/সে²`, `${bn(t)} সেকেন্ডের মাথায় ত্বরণ`, "নীল দাগ যত খাড়া, ত্বরণ তত বেশি। জ্বালানি পুড়ে রকেট হালকা হয় বলে ত্বরণ বাড়ে।"];
  return (
    <LabStage subject="math" make={makeRocket} cheer={cheer} label={`রকেট ${bn(t)} সেকেন্ডে ${bn(s.toFixed(1))} কিলোমিটার ওপরে, বেগ সেকেন্ডে ${bn(Math.round(speed(step, t)))} মিটার`} p={{ t, run, step, n, tell: setNow, hold: () => setGo(false), end: () => setGo(false) }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{STEPS.map(([k, name]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setN(1); setNow(calm ? (k === "far" ? END : 60) : 0); setGo(!calm); }}>{name}</button>)}</div>
      <div className="read"><b>{big}</b><span>{small}</span></div>
      {step === "far" ? <label className="field"><span>সময়কে {bn(n)} টুকরো করো</span><Range min="1" max="60" value={n} onChange={(e) => { setN(+e.target.value); still(END); }} /></label>
        : <label className="field"><span>সময়: {bn(t)} সেকেন্ড</span><Range min="0" max={END} value={t} onChange={(e) => still(+e.target.value)} /></label>}
      <div className="pair choices"><button className="main" onClick={() => { if (!run && t >= END) setNow(0); setGo(!run); }}>{run ? "থামাও" : "উড়াও"}</button><div className="eq same"><LabTex id={step} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
