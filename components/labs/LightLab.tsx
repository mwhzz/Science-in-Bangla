"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { back, bend, HIGHEST, least, limit, makeLight, MATS, travel, type Trip } from "@/lib/labs/light";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const TRIPS: [Trip, string, number][] = [["in", "ঢোকাও", 45], ["out", "বের করো", 20], ["pipe", "ফাইবার", 22]];
const SPEED = ["২.২৫", "২", "১.২৪"];
export function LightLab() {
  const calm = useQuiet(), [step, setStep] = useState<Trip>("in"), [mat, setMat] = useState(0), [deg, setDeg] = useState(45);
  const { n, name } = MATS[mat], edge = limit(n), stuck = deg > edge, one = (v: number) => bn(+v.toFixed(1)), pct = (v: number) => (v > 0 && v < 0.01 ? "১% এর কম" : `${bn(Math.floor(v * 100 + 1e-9))}%`), r = step === "in" ? bend(deg, 1, n)! : bend(deg, n, 1), turn = step === "in" ? deg - r! : 0, trip = travel(deg, n);
  const { cheer, view } = useGoals("light", [
    { t: "ঢোকার সময় ৪০° এর বেশি বাঁকাও", ok: step === "in" && turn > 40 },
    { t: "সবচেয়ে কম কোণে আলো আটকাও", ok: step === "out" && deg === Math.ceil(edge) },
    { t: "৫ বার দেয়ালে লেগেও সব আলো পৌঁছাও", ok: step === "pipe" && stuck && trip.hits >= 5 },
  ]);
  const [big, small, hint] = step === "in" ? [deg ? `${one(turn)}° বাঁক` : "সোজা গেল", deg ? `ভেতরে কোণ ${one(r!)}°, পিঠ থেকে ফেরে ${pct(back(deg, 1, n))}` : `লম্বভাবে পড়লে বাঁকে না, ফেরে ${pct(back(0, 1, n))}`, `শূন্যে আলো সেকেন্ডে যায় ৩ লাখ কিমি, ${["পানিতে", "কাচে", "হীরায়"][mat]} প্রায় ${SPEED[mat]} লাখ। তাই বাঁকে।`]
    : step === "out" ? [stuck ? "আটকে গেল!" : "বাইরে গেল", stuck ? `সীমা ${one(edge)}° পেরিয়েছে, পুরোটাই ফেরে` : `বাইরে কোণ ${one(r!)}°, ভেতরে ফেরে ${pct(back(deg, n, 1))}`, "হীরায় অল্প কোণেই আলো আটকায়। ভেতরে বারবার ফেরে বলেই হীরা এত ঝলমলে।"]
    : [stuck ? "সব পৌঁছাল!" : "আলো পালায়", !trip.hits ? "দেয়ালে একবারও লাগেনি, সোজা শেষ মাথায়" : `${bn(trip.hits)} বার দেয়ালে লেগে পৌঁছাল ${pct(trip.left)}`, "ইন্টারনেটের কাচের তন্তু চুলের মতো সরু। তার ভেতর আলো ছোটে এভাবেই।"];
  return (
    <LabStage subject="physics" make={makeLight} cheer={cheer} label={`${name}, আপতন কোণ ${bn(deg)}°। ${big}। ${small}`} p={{ step, mat, deg, run: !calm, aim: setDeg }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{TRIPS.map(([k, title, from]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setDeg(from); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "pipe" ? "দেয়ালে আপতন কোণ" : "আপতন কোণ"}: {bn(deg)}°</span><Range min={String(least(step))} max={HIGHEST} value={deg} onChange={(e) => setDeg(+e.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label="কিসের ভেতর">{MATS.map((m, i) => <button key={m.name} aria-pressed={i === mat} onClick={() => setMat(i)}>{m.name}</button>)}</div>
      <div className="eq same wide"><LabTex id={`light${step}`} /></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
