"use client";
import { useEffect, useState } from "react";
import { bn } from "@/lib/format";
import { makeWheel } from "@/lib/labs/wheel";
import { Frac, Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

/** চেনা কোণে ঠিকঠাক মান, না হলে দশমিকে */
const Exact = ({ v }: { v: number }) => {
  const a = Math.abs(v), s = v < -0.001 ? "−" : "", is = (k: number) => Math.abs(a - k) < 0.0002;
  return <>{is(0) ? "০" : is(1) ? `${s}১` : is(0.5) ? <>{s}<Frac n={1} d={2} /></> : is(Math.SQRT1_2) ? <>{s}<Frac n={1} d="√2" /></> : is(Math.sqrt(3) / 2) ? <>{s}<Frac n="√3" d={2} /></> : `${s}${bn(a.toFixed(3))}`}</>;
};
export function WheelLab() {
  const calm = useQuiet(), [deg, setDeg] = useState(52), [go, setGo] = useState<boolean | null>(null), [half, setHalf] = useState<number[]>([]);
  const run = go ?? !calm, a = (deg * Math.PI) / 180, still = (d: number) => { setGo(false); setDeg(d); };
  useEffect(() => { if (run || (deg !== 30 && deg !== 150)) return; const w = setTimeout(() => setHalf((o) => (o.includes(deg) ? o : [...o, deg])), 400); return () => clearTimeout(w); }, [run, deg]);
  const { cheer, view } = useGoals("wheel", [
    { t: "sin θ = ১/২ হয় এমন দুটো কোণই খুঁজে বের করো", ok: half.length > 1 }, { t: "এমন জায়গায় থামাও যেখানে sin θ আর cos θ সমান", ok: !run && (deg === 45 || deg === 225) }, { t: "cos θ-কে সবচেয়ে ছোট করো", ok: !run && deg === 180 },
  ]);
  return (
    <LabStage subject="math" make={makeWheel} cheer={cheer} label={`একক বৃত্তে ${bn(deg)} ডিগ্রি কোণ, sin ${bn(Math.sin(a).toFixed(2))}, cos ${bn(Math.cos(a).toFixed(2))}`} p={{ deg, run, turn: setDeg, hold: () => setGo(false) }}>
      <div className="read"><b>{bn(deg)}°</b><span>চাকার কোণ θ</span></div>
      <ul className="facts duo"><li><span>sin θ, উচ্চতা</span><b><Exact v={Math.sin(a)} /></b></li><li><span>cos θ, পাশে সরা</span><b><Exact v={Math.cos(a)} /></b></li></ul>
      <label className="field">কোণ ঘোরাও<Range min="0" max="360" value={deg} onChange={(e) => still(+e.target.value)} /></label>
      <div className="choices">{[30, 45, 60, 90].map((d) => <button key={d} aria-pressed={!run && deg === d} onClick={() => still(d)}>{bn(d)}°</button>)}</div>
      <div className="pair choices"><button className="main" onClick={() => setGo(!run)}>{run ? "থামাও" : "ঘোরাও"}</button><div className="eq"><LabTex id="wheel" /></div></div>
      {view}
      <p className="hint">চাকার ওপরের বিন্দুটা ধরে ঘোরাও। বিন্দুর উচ্চতাই ডানে ঢেউ হয়ে আঁকা হচ্ছে।</p>
    </LabStage>
  );
}
