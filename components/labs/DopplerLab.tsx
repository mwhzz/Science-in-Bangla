"use client";
import { useEffect, useRef, useState } from "react";
import { bn } from "@/lib/format";
import { LIMITS, mach, makeDoppler, SIREN, type Ear, type Ride } from "@/lib/labs/doppler";
import { makeSiren } from "@/lib/tone";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const RIDES: [Ride, string, number][] = [["pass", "গাড়ি চলে", 120], ["move", "তুমি চলো", 120], ["jet", "শব্দকে হারাও", 900]];
export function DopplerLab() {
  const calm = useQuiet(), [step, setStep] = useState<Ride>("pass"), [kmh, setKmh] = useState(120), [go, setGo] = useState<boolean | null>(null), [loud, setLoud] = useState(false), [ear, setEar] = useState<Ear>({ f: SIREN, way: "in", boom: false, heard: true }), horn = useRef<ReturnType<typeof makeSiren> | null>(null);
  const run = go ?? !calm, M = mach(kmh), [low, high, by] = LIMITS[step], isJet = step === "jet";
  useEffect(() => () => { horn.current?.off(); horn.current = null; }, []);
  const { cheer, view } = useGoals("doppler", [
    { t: "সাইরেনের সুর ১০০০ Hz পার করাও", ok: step === "pass" && ear.f > 1000 },
    { t: "নিজে চলে সুর ৬০০ Hz এর নিচে নামাও", ok: step === "move" && ear.f < 600 },
    { t: "শব্দকে হারিয়ে বুম শোনাও", ok: isJet && M > 1 && ear.boom },
  ]);
  const side = ear.way === "side" ? "ঠিক পাশ কাটানোর সময়, সুর নামছে" : ear.way === "in" ? `কাছে ${step === "pass" ? "আসছে" : "যাচ্ছ"}, তাই আসল সুরের চেয়ে চড়া` : `দূরে ${step === "pass" ? "যাচ্ছে" : "সরছ"}, তাই আসল সুরের চেয়ে নিচু`;
  const small = !isJet ? (kmh ? side : "কেউ নড়ছে না, তাই আসল সুরই শোনো") : ear.boom && M > 1 ? "বুম! শঙ্কুটা এইমাত্র তোমাকে ছুঁল" : M < 1 ? "শব্দ প্লেনের আগে আগে পৌঁছায়" : ear.heard ? "শঙ্কু পেরিয়ে গেছে, এখন শব্দ আসছে" : "শব্দ এখনো তোমার কাছে পৌঁছায়নি";
  const hint = step === "pass" ? "গাড়ি যত জোরে, সামনের ঢেউ তত ঠাসা। সাইরেন নিজে কিন্তু একই সুরে বাজে।" : step === "move" ? "গাড়ি থেমে, তাই ঢেউ সবদিকে সমান। তুমি এগোলে সেকেন্ডে বেশি ঢেউ পাও।" : "প্লেন যত দূর ওড়ে, শঙ্কুটাও মাটি ঘেঁষে সঙ্গে চলে। তাই পথের সবাই বুম শোনে।";
  return (
    <LabStage subject="physics" make={makeDoppler} cheer={cheer} label={isJet ? `প্লেন চলছে ঘণ্টায় ${bn(kmh)} কিলোমিটার, ম্যাক ${bn(M.toFixed(2))}` : `${step === "pass" ? "অ্যাম্বুলেন্স" : "শ্রোতা"} চলছে ঘণ্টায় ${bn(kmh)} কিলোমিটার, সাইরেন ${bn(SIREN)} হার্জ`}
      p={{ step, kmh, run, hear: (f, v, boom) => { const h = horn.current; if (!h) return; h.set(isJet ? Math.min(f, 2000) * 0.2 : f, v); if (boom && M > 1) h.boom(); }, tell: (e) => setEar((o) => (Math.round(o.f) === Math.round(e.f) && o.way === e.way && o.boom === e.boom && o.heard === e.heard ? o : e)) }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{RIDES.map(([k, title, from]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setKmh(from); }}>{title}</button>)}</div>
      <div className="read"><b>{isJet ? `ম্যাক ${bn(M.toFixed(2))}` : `${bn(Math.round(ear.f))} Hz`}</b><span>{small}</span></div>
      <label className="field"><span>{step === "pass" ? "গাড়ির" : step === "move" ? "তোমার" : "প্লেনের"} বেগ: ঘণ্টায় {bn(kmh)} কিমি</span><Range min={String(low)} max={high} step={String(by)} value={kmh} onChange={(e) => setKmh(+e.target.value)} /></label>
      <div className="choices"><button className="main" onClick={() => { if (loud) { horn.current?.off(); horn.current = null; } else { horn.current = makeSiren(); horn.current.on(); if (!run) setGo(true); } setLoud(!loud); }}>{loud ? "শব্দ বন্ধ" : "কানে শোনো"}</button><button onClick={() => setGo(!run)}>{run ? "থামাও" : "চালাও"}</button></div>
      <div className="eq same wide"><LabTex id={`dop${step}`} /></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
