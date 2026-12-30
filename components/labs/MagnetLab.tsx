"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { BRIGHT, drag as brakeOf, makeMagnet, METALS, passing, RANGE as SHAKES, TURNS, type Make, type Volt } from "@/lib/labs/magnet";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const MAKES: [Make, string, number][] = [["shake", "নাড়াও", 1], ["spin", "ঘোরাও", 1], ["drop", "ফেলে দাও", 1]];
export function MagnetLab() {
  const calm = useQuiet(), [step, setStep] = useState<Make>("shake"), [at, setAt] = useState(1), [coil, setCoil] = useState(0), [metal, setMetal] = useState(2), [go, setGo] = useState<boolean | null>(null), [kick, setKick] = useState(0), [v, setV] = useState<Volt>({ peak: 0, moving: true });
  const run = go ?? !calm, [low, high, by] = SHAKES[step], drop = step === "drop", n = TURNS[coil], took = passing(brakeOf(metal, at)), one = (q: number) => bn(q.toFixed(1));
  const { cheer, view } = useGoals("magnet", [
    { t: "নেড়ে বাতি পুরো জ্বালাও (৩ ভোল্ট)", ok: step === "shake" && v.peak >= BRIGHT },
    { t: "ঘুরিয়ে ৫ ভোল্ট পার করাও", ok: step === "spin" && v.peak > 5 },
    { t: "নলে চুম্বককে ৫ সেকেন্ডের বেশি আটকাও", ok: drop && took > 5 },
  ]);
  const small = drop ? `প্লাস্টিকের নলে লাগে মাত্র ${bn(passing(0).toFixed(2))} সেকেন্ড` : v.peak < 0.05 ? (v.moving ? "একটু জোরে নাড়াও" : "চুম্বক থেমে আছে, তাই বিদ্যুৎও নেই") : `সর্বোচ্চ। ${v.peak < 1 ? "বাতি টিমটিম করছে" : v.peak < BRIGHT ? "বাতি জ্বলছে, আরও জোর চাই" : "বাতি পুরো জ্বলছে"}`;
  const hint = step === "shake" ? "চুম্বক ভেতরে থেমে থাকলে কিছুই হয় না। চুম্বক নড়লে তবেই বিদ্যুৎ।" : step === "spin" ? `সেকেন্ডে ${bn(at)} পাক মানে ${bn(at)} হার্জ। বাড়ির লাইনে ৫০। বিদ্যুৎকেন্দ্রও এভাবেই চলে।` : "পড়ন্ত চুম্বক নলে ঘূর্ণি স্রোত তোলে। সেই স্রোতই তাকে ঠেকায়। এ নলে চুম্বক এমনিতে লাগে না।";
  return (
    <LabStage subject="physics" make={makeMagnet} cheer={cheer} label={drop ? `${METALS[metal].of} নলে চুম্বক পড়তে লাগে ${one(took)} সেকেন্ড` : `${bn(n)} প্যাঁচের কয়েলে চুম্বক, সর্বোচ্চ ${one(v.peak)} ভোল্ট`} p={{ step, at, n, metal, run, kick, hold: () => setGo(false), tell: (q) => setV((o) => (o.peak.toFixed(1) === q.peak.toFixed(1) && o.moving === q.moving ? o : q)) }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{MAKES.map(([k, title, from]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); if (!calm) setGo(null); }}>{title}</button>)}</div>
      <div className="read"><b>{drop ? `${one(took)} সেকেন্ড` : `${one(v.peak)} ভোল্ট`}</b><span>{small}</span></div>
      <label className="field"><span>{drop ? `নলের দেয়াল: ${bn(at)} মিমি পুরু` : `সেকেন্ডে ${bn(at)} ${step === "shake" ? "বার নড়ে" : "পাক ঘোরে"}`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(e) => { setAt(+e.target.value); if (!drop && !run) setGo(true); }} /></label>
      <div className="choices thirds" role="group" aria-label={drop ? "কিসের নল" : "কত প্যাঁচ"}>{drop ? METALS.map((m, i) => <button key={m.name} aria-pressed={metal === i} onClick={() => setMetal(i)}>{m.name}</button>) : TURNS.map((k, i) => <button key={k} aria-pressed={coil === i} onClick={() => setCoil(i)}>{bn(k)} প্যাঁচ</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => (drop ? setKick(kick + 1) : setGo(!run))}>{drop ? "আবার ফেলো" : run ? "থামাও" : "নিজে চলুক"}</button></div><div className="eq same"><LabTex id={`mag${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
