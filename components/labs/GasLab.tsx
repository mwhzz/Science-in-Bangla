"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { makeGas, SPANS, state as gasState, type Heat } from "@/lib/labs/gas";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const HEATS: [Heat, string, number][] = [["heat", "গরম করো", 300], ["press", "চাপ দাও", 40], ["float", "ফুলতে দাও", 250]];
const MOLES = [1, 1.5, 2];
export function GasLab() {
  const calm = useQuiet(), [step, setStep] = useState<Heat>("heat"), [at, setAt] = useState(300), [n, setN] = useState(1), [got, setGot] = useState<number | null>(null);
  const { T, V, P } = gasState(step, at, n), [low, high, by] = SPANS[step], fast = Math.round(Math.sqrt((3 * 8.314 * T) / 0.028) / 10) * 10, count = got === null ? "গুনছি…" : `${bn(Math.round(got))} kPa`;
  const { cheer, view } = useGoals("gas", [
    { t: "গরম করে চাপ ৩০০ kPa পার করো", ok: step === "heat" && P > 300 },
    { t: "আয়তন অর্ধেক করে চাপ দ্বিগুণ করো", ok: step === "press" && at === 20 },
    { t: "শুধু গরম করে আয়তন দ্বিগুণ করো", ok: step === "float" && at >= 500 },
  ]);
  const big = step === "float" ? `${bn(V.toFixed(1))} লিটার` : `${bn(Math.round(P))} kPa`, small = calm ? `${bn(T)} K তাপমাত্রায়, সূত্রে পাওয়া` : step === "float" ? `চাপ একই, ধাক্কা গুনে: ${count}` : `সূত্রে চাপ। ধাক্কা গুনে: ${count}`;
  const hint = step === "heat" ? `এই তাপমাত্রায় নাইট্রোজেনের অণু ছোটে সেকেন্ডে প্রায় ${bn(fast)} মিটার বেগে।` : step === "press" ? "জায়গা অর্ধেক হলে অণুগুলো দেয়ালে দ্বিগুণ ঘন ঘন ধাক্কা দেয়।" : "কেলভিনে তাপমাত্রা দ্বিগুণ হলে আয়তনও দ্বিগুণ। সেলসিয়াসে মেলে না।";
  return (
    <LabStage subject="physics" make={makeGas} cheer={cheer} label={`${bn(n)} মোল গ্যাস, ${bn(T)} কেলভিন, ${bn(V.toFixed(1))} লিটার, চাপ ${bn(Math.round(P))} কিলোপ্যাসকেল`} p={{ step, at, n, run: !calm, set: setAt, tell: setGot }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{HEATS.map(([k, title, from]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); }}>{title}</button>)}</div>
      <div className="read"><b aria-live="polite">{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "press" ? `আয়তন: ${bn(at)} লিটার` : `তাপমাত্রা: ${bn(at)} K (${bn(String(at - 273)).replace("-", "−")}°C)`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(e) => setAt(+e.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label="কতটা গ্যাস">{MOLES.map((k) => <button key={k} aria-pressed={n === k} onClick={() => setN(k)}>{bn(k)} মোল</button>)}</div>
      <div className="eq same wide"><LabTex id={`gas${step}`} /></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
