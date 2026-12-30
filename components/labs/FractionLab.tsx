"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { gcd, makeFraction } from "@/lib/labs/fraction";
import { Frac, Range, useGoals } from "../lab-kit";
import { LabStage } from "../LabStage";

const upto = (n: number) => Array.from({ length: n }, (_, i) => i);
export function FractionLab() {
  const [d, setD] = useState(8), [on, setOn] = useState<number[]>([0, 1, 2]), [moved, setMoved] = useState(false);
  const n = on.length, g = gcd(n, d) || 1, put = (dd: number, list: number[]) => { setD(dd); setOn(list); setMoved(true); };
  const { cheer, view } = useGoals("fraction", [
    { t: "পিৎজার ২৫% নাও", ok: moved && n * 4 === d },
    { t: "৪-এর বেশি টুকরো করে ঠিক অর্ধেক নাও", ok: moved && d > 4 && n * 2 === d },
    { t: "১২ টুকরো থেকে ২/৩-এর সমান ভাগ নাও", ok: d === 12 && n === 8 },
  ]);
  return (
    <LabStage subject="math" make={makeFraction} cheer={cheer} label={`${bn(d)} টুকরো পিৎজা, তার ${bn(n)} টুকরো নেওয়া`} p={{ d, on, flip: (k) => put(d, on.includes(k) ? on.filter((x) => x !== k) : [...on, k]) }}>
      <div className="read" aria-live="polite"><b><Frac n={n} d={d} /></b><span>{n === 0 ? "এখনো কিছু নাওনি" : n === d ? "পুরো পিৎজা!" : <>শতকরা {(n * 100) % d ? "প্রায় " : ""}{bn(Math.round((n / d) * 100))} ভাগ{g > 1 && <>, মানে <Frac n={n / g} d={d / g} /></>}</>}</span></div>
      <label className="field">মোট কত টুকরো: {bn(d)}<Range min="2" max="12" value={d} onChange={(e) => { const v = +e.target.value; put(v, on.filter((k) => k < v)); }} /></label>
      <label className="field">কত টুকরো নেবে: {bn(n)}<Range min="0" max={d} value={n} onChange={(e) => put(d, upto(+e.target.value))} /></label>
      <div className="choices"><button onClick={() => put(4, upto(2))}>২/৪ বানাও</button><button onClick={() => put(8, upto(4))}>৪/৮ বানাও</button><button onClick={() => put(d, [])}>মুছে দাও</button></div>
      {view}
      <p className="hint">পিৎজার টুকরোয় চাপ দিয়েও নেওয়া যায়। নিচের দুই বার সমান লম্বা মানে ভাগ দুটো সমান।</p>
    </LabStage>
  );
}
