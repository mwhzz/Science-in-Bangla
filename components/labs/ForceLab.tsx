"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { BUMPS, BEDS, CRACK, crash, CRATES, land, makeForce, shove, SPANS as PUSH, type Blow } from "@/lib/labs/force";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const BLOWS: [Blow, string, number, number][] = [["push", "ঠেলা দাও", 100, 1], ["hit", "ধাক্কা লাগাও", 4, 0], ["egg", "ডিম বাঁচাও", 1, 0]];
export function ForceLab() {
  const calm = useQuiet(), [step, setStep] = useState<Blow>("push"), [at, setAt] = useState(100), [pick, setPick] = useState(1), [on, setOn] = useState<boolean | null>(null);
  const run = on ?? !calm, [low, high, by] = PUSH[step], one = (n: number) => bn(String(Math.round(n * 10) / 10)).replace("-", "−"), box = shove(at, CRATES[pick]), hit = crash(at, BUMPS[pick].e), egg = land(at, BEDS[pick].d), broke = egg.F > CRACK, lost = Math.round((1 - (hit.E1 + hit.E2) / hit.E) * 100);
  const { cheer, view } = useGoals("force", [
    { t: "৮০ কেজির বাক্স নড়াও", ok: step === "push" && pick === 2 && box.a > 0 },
    { t: "ধাক্কার পর বাঁ গাড়ি পুরো থামাও", ok: step === "hit" && Math.abs(hit.v1) < 0.001 },
    { t: "৩ মিটার থেকে ফেলেও ডিম বাঁচাও", ok: step === "egg" && at === 3 && !broke },
  ]);
  const [big, small, hint] = step === "push" ? [box.a ? `${one(box.a)} মি/সে²` : "নড়ছে না", `ঠেলা ${bn(at)}, ঘর্ষণ ${bn(Math.round(box.rub))}, বাকি ${bn(at - Math.round(box.rub))} নিউটন`, box.a ? "বাকি বলটুকুই বাক্সের বেগ বাড়ায়। নড়ে গেলে ঘর্ষণ কমে যায়, তাই শুরুটাই সবচেয়ে কঠিন।" : at ? `ঘর্ষণ ঠিক ঠেলার সমান হয়ে আটকে রাখে। এই বাক্স নড়াতে ${bn(Math.round(box.most))} নিউটনের বেশি লাগে।` : "কেউ ঠেলছে না, তাই ঘর্ষণও নেই। ঠেলা শুরু হলে তবেই ঘর্ষণ বাধা দেয়।"]
    : step === "hit" ? [`ভরবেগ ${one(hit.p)}`, `পরেও তাই: বাঁ ${one(hit.p1)}, ডান ${one(hit.p2)}`, hit.v1 === hit.v2 ? `দুটো একসঙ্গে ${one(hit.v1)} মি/সে যায়। গতিশক্তি ${bn(lost)}% কমেছে, ভরবেগ একটুও না।` : `বাঁ গাড়ি ${one(hit.v1)}, ডান গাড়ি ${one(hit.v2)} মি/সে। ${lost ? `গতিশক্তি ${bn(lost)}% কমেছে, ভরবেগ একটুও না।` : hit.v1 < 0 ? "ঋণাত্মক মানে উল্টো দিকে ফিরেছে।" : "ভরবেগ আর গতিশক্তি দুটোই অটুট।"}`]
    : [`${bn(Math.round(egg.F))} নিউটন`, `${one(egg.t * 1000)} মিলিসেকেন্ডে থামে, ${broke ? "ডিম ভাঙল" : "ডিম বাঁচল"}`, "থামতে যত বেশি সময়, ধাক্কা তত কম। ৪০ নিউটনে ভাঙে ধরা হয়েছে, আনুমানিক।"];
  const chips = step === "push" ? CRATES.map((m) => `${bn(m)} কেজি`) : (step === "hit" ? BUMPS : BEDS).map((b) => b.name), set = (v: number) => { setAt(v); setOn(true); };
  return (
    <LabStage subject="physics" make={makeForce} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, run, set }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{BLOWS.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "push" ? `ঠেলা: ${bn(at)} নিউটন` : step === "hit" ? `বাঁ গাড়ির ভর: ${bn(at)} কেজি` : `উচ্চতা: ${bn(at)} মিটার`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(e) => set(+e.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={step === "push" ? "বাক্সের ভর" : step === "hit" ? "কেমন ধাক্কা" : "কিসের ওপর পড়বে"}>{chips.map((n, i) => <button key={n} aria-pressed={pick === i} onClick={() => { setPick(i); setOn(true); }}>{n}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setOn(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`frc${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
