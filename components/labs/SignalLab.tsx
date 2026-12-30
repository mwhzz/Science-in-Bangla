"use client";
import { useEffect, useRef, useState } from "react";
import { bn } from "@/lib/format";
import { alias, BITS, heard as heardSignal, makeSignal, FAST, RATES, WIDE, wrong, type Job } from "@/lib/labs/signal";
import { makeTone } from "@/lib/tone";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const JOBS: [Job, string, number][] = [["sample", "মাপো", 9], ["level", "ধাপে বসাও", 1], ["smooth", "মসৃণ করো", 1]];
export function SignalLab() {
  const calm = useQuiet(), [step, setStep] = useState<Job>("sample"), [at, setAt] = useState(9), [which, setWhich] = useState(0), [noise, setNoise] = useState(0), tone = useRef<ReturnType<typeof makeTone> | null>(null);
  const f = RATES[which], seen = Math.abs(alias(f, at)), caughtIt = at > 2 * f, off = 100 / 2 ** at, now = wrong(noise, at), start = wrong(noise, 1).all, clean = now.all < start / 2, pct = (v: number) => bn(Math.round(v * 100)), wave = { step, at, f, noise };
  useEffect(() => () => { tone.current?.end(); tone.current = null; }, []);
  useEffect(() => { tone.current?.change(heardSignal(wave)); });
  const { cheer, view } = useGoals("signal", [
    { t: "সবচেয়ে কম মাপে আসল ঢেউটা ধরো", ok: step === "sample" && at === 2 * f + 1 },
    { t: "ধাপের ভুল ১% এর নিচে নামাও", ok: step === "level" && off < 1 },
    { t: "গড় নিয়ে ভুল অর্ধেকের কম করো", ok: step === "smooth" && clean },
  ]);
  const [big, small, field, hint, act] = step === "sample" ? [caughtIt ? "ধরা পড়েছে!" : seen ? "নকল ঢেউ!" : "ঢেউ উধাও!", caughtIt ? `আসল ঢেউ ${bn(f)} বার কাঁপে, দেখাও যাচ্ছে তাই` : seen ? `আসলে কাঁপে ${bn(f)} বার, দেখাচ্ছে ${bn(seen)} বার` : `${bn(at)} বার মেপে সব মাপই ০`, `সেকেন্ডে কয়বার মাপবে: ${bn(at)}`, "সিনেমায় গাড়ির চাকা উল্টো ঘুরছে মনে হয় ঠিক এই নকল ঢেউয়ের কারণে।", "অন্য ঢেউ"]
    : step === "level" ? [`${bn(at)} বিট`, `${bn(2 ** at)}টা ধাপ, ভুল সর্বোচ্চ ${bn(+off.toFixed(2))}%`, `কত বিটে লিখবে: ${bn(at)}`, "প্রতি বিটে ধাপ দ্বিগুণ, ভুল অর্ধেক। গানের সিডিতে থাকে ১৬ বিট।", "১ বিটে ফেরো"]
    : [clean ? "বেশ পরিষ্কার!" : at > 1 && now.lost > now.all / 2 ? "ঢেউও মুছছে!" : "গোলমেলে!", `ভুল ছিল ${pct(start)}%, এখন ${pct(now.all)}%`, `পাশাপাশি কয়টার গড়: ${bn(at)}`, "জানালা সরিয়ে সরিয়ে এই গড় নেওয়ার নাম কনভোলিউশন।", "অন্য গোলমাল"];
  const next = () => { if (step === "sample") { const k = (which + 1) % RATES.length; setWhich(k); setAt(RATES[k] + 2); } else if (step === "level") setAt(1); else setNoise((noise + 1) % 3); };
  return (
    <LabStage subject="math" make={makeSignal} cheer={cheer} label={`${big} ${small}`} p={{ ...wave, run: !calm }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{JOBS.map(([k, title, from]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(k === "sample" ? f + 2 : from); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{field}</span><Range min={step === "sample" ? "3" : "1"} max={step === "sample" ? FAST : step === "level" ? BITS : WIDE} step={step === "smooth" ? "2" : "1"} value={at} onChange={(e) => setAt(+e.target.value)} /></label>
      <div className="choices"><button className="main" onClick={() => { tone.current ??= makeTone(150); tone.current.play(heardSignal(wave)); }}>কানে শোনো</button><button onClick={next}>{act}</button></div>
      <div className="eq same wide"><LabTex id={`sig${step}`} /></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
