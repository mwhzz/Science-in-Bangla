"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { det, makeMatrix, type Mat } from "@/lib/labs/matrix";
import { useGoals } from "../lab-kit";
import { LabStage } from "../LabStage";

const MOVES: [string, Mat][] = [["আগের মতো", [1, 0, 0, 1]], ["ঘোরাও", [0, -1, 1, 0]], ["বড় করো", [2, 0, 0, 2]], ["হেলাও", [1, 1, 0, 1]], ["উল্টাও", [-1, 0, 0, 1]]];
export function MatrixLab() {
  const [m, setM] = useState<Mat>([1, 0.5, 0, 1]), D = det(m), size = Math.abs(D);
  const { cheer, view } = useGoals("matrix", [
    { t: "ক্ষেত্রফল ঠিক ২ গুণ করো", ok: size === 2 }, { t: "ছবিটা আয়নার মতো উল্টাও", ok: D < 0 }, { t: "পুরো ছবি চেপে একটা রেখা বানাও", ok: D === 0 && m.some((v) => v !== 0) },
  ]);
  const n = (v: number) => bn(String(+v.toFixed(3))).replace("-", "−");
  return (
    <LabStage subject="math" make={makeMatrix} cheer={cheer} label={`ম্যাট্রিক্সে বদলানো ছবি, ক্ষেত্রফল ${n(size)} গুণ`} p={{ m, set: setM }}>
      <div className="read"><b>{D === 0 ? "চ্যাপ্টা!" : `${n(size)} গুণ`}</b><span>{D === 0 ? "ক্ষেত্রফল ০, আর ফেরানো যাবে না" : D < 0 ? "ক্ষেত্রফল, আর ছবিটা উল্টে গেছে" : "আগের তুলনায় ক্ষেত্রফল"}</span></div>
      <div className="mat"><div role="group" aria-label="ম্যাট্রিক্স">{(["i কতটা ডানে", "j কতটা ডানে", "i কতটা ওপরে", "j কতটা ওপরে"] as const).map((name, i) => <input key={name} type="number" step="0.25" min="-2" max="2" aria-label={name} data-j={i % 2 || undefined} value={m[i]} onChange={(e) => { const v = e.target.valueAsNumber; if (Number.isFinite(v)) setM(m.map((o, k) => (k === i ? Math.min(2, Math.max(-2, v)) : o)) as Mat); }} />)}</div><p>প্রথম কলাম <b>i</b> কোথায় গেল, দ্বিতীয় কলাম <b>j</b> কোথায় গেল।</p></div>
      <div className="choices">{MOVES.map(([name, v]) => <button key={name} aria-pressed={v.every((q, i) => q === m[i])} onClick={() => setM(v)}>{name}</button>)}</div>
      {view}
      <p className="hint">নীল আর বেগুনি তীরের মাথা ধরে টানো। পুরো ঘরকাটা জায়গাটা ওই দুটোর সঙ্গেই চলে।</p>
    </LabStage>
  );
}
