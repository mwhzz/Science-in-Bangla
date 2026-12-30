"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { gamma, HEIGHTS, makeClock, REACHES, STARS, survive, trip, type Trek } from "@/lib/labs/clock";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const TREKS: [Trek, string, number, number][] = [["tick", "আলোর ঘড়ি", 60, 0], ["twins", "দুই যমজ", 80, 1], ["muon", "আসল প্রমাণ", 98, 1]];
const PACES = [50, 87, 99];
export function ClockLab() {
  const calm = useQuiet(), [step, setStep] = useState<Trek>("tick"), [at, setAt] = useState(60), [pick, setPick] = useState(0), [go, setGo] = useState<boolean | null>(null), run = go ?? !calm, [low, high, by] = REACHES[step], g = gamma(at), one = (q: number) => bn(q.toFixed(1));
  const { home, ship } = trip(at, STARS[pick].ly), { real } = survive(at, HEIGHTS[pick]);
  const { cheer, view } = useGoals("clock", [
    { t: "রকেটের ঘড়ি দ্বিগুণ ধীর করো", ok: step === "tick" && g >= 2 },
    { t: "যমজদের বয়সে ৩০ বছরের ফারাক আনো", ok: step === "twins" && home - ship >= 30 },
    { t: "১০ কিমি থেকে অর্ধেক মিউয়ন নামাও", ok: step === "muon" && HEIGHTS[pick] >= 10 && real >= 0.5 },
  ]);
  const [big, small, hint] = step === "tick" ? [at ? `${bn(g.toFixed(2))} গুণ ধীর` : "একই সময়", at ? `পৃথিবীর ১০ সেকেন্ডে রকেটে কাটে ${one(10 / g)}` : "রকেট থেমে, তাই দুই ঘড়ি একসঙ্গে চলে", at >= 80 ? "রকেট চাপা দেখাচ্ছে? ভুল নয়। এত জোরে চললে চলার দিকে দৈর্ঘ্যও কমে।" : "রকেটে আলো কোনাকুনি যায়, পথ লম্বা। আলোর বেগ সবার কাছে সমান, তাই টিকে দেরি।"]
    : step === "twins" ? [`${one(home - ship)} বছর`, `বয়সের ফারাক। কাটে ${one(home)} আর ${one(ship)} বছর`, "যমজ দুজনেরই বয়স ছিল ২০। যে তারায় গিয়ে ফিরল, সে কম বুড়ো হয়েছে।"]
    : [real < 0.0005 ? "প্রায় শূন্য" : `${one(real * 100)}% নামে`, `মিউয়নের ঘড়ি ${one(g)} গুণ ধীর চলে`, "মিউয়ন এক রকম কণা, গড়ে বাঁচে মাত্র ২.২ মাইক্রোসেকেন্ড। তবু মাটিতে রোজ ধরা পড়ে।"];
  return (
    <LabStage subject="physics" make={makeClock} cheer={cheer} label={`আলোর বেগের ${bn(at)} শতাংশ। ${big}। ${small}`} p={{ step, at, pick, run }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{TREKS.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "muon" ? "মিউয়নের" : "রকেটের"} বেগ: আলোর {step === "muon" ? bn(at.toFixed(2)) : bn(at)}%</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(e) => setAt(+e.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={step === "tick" ? "বেগ" : step === "twins" ? "কোন তারা" : "কত ওপরে জন্ম"}>{step === "tick" ? PACES.map((k) => <button key={k} aria-pressed={at === k} onClick={() => setAt(k)}>{bn(k)}%</button>) : (step === "twins" ? STARS.map((q) => q.name) : HEIGHTS.map((q) => `${bn(q)} কিমি`)).map((name, i) => <button key={name} aria-pressed={pick === i} onClick={() => setPick(i)}>{name}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setGo(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`time${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
