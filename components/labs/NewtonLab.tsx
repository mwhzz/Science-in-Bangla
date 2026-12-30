"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { makeNewton, next, right } from "@/lib/labs/newton";
import { Range, useGoals } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const ROOTS = [2, 10, 20];
export function NewtonLab() {
  const [n, setN] = useState(2), [start, setStart] = useState(4), [d, setD] = useState([4 - Math.SQRT2]), cur = d[d.length - 1], ok = right(n, cur), x = Math.sqrt(n) + cur;
  const begin = (m: number, v: number) => { setN(m); setStart(v); setD([v - Math.sqrt(m)]); }, text = d.length > 1 ? x.toFixed(10) : x.toFixed(1), cut = d.length > 1 ? text.indexOf(".") + 1 + ok : text.length;
  const { cheer, view } = useGoals("newton", [
    { t: "√২-এর ৫টা দশমিক ঘর মেলাও", ok: n === 2 && ok >= 5 }, { t: "৬ থেকে শুরু করেও √২-এ পৌঁছাও", ok: n === 2 && start === 6 && ok >= 5 }, { t: "√১০-এর ৮টা দশমিক ঘর মেলাও", ok: n === 10 && ok >= 8 },
  ]);
  return (
    <LabStage subject="math" make={makeNewton} cheer={cheer} label={`বর্গমূল ${bn(n)}, এখনকার আন্দাজ ${bn(x.toFixed(6))}`} p={{ n, d, set: (v) => begin(n, v) }}>
      <div className="read"><b className="digits">{bn(text.slice(0, cut))}<i>{bn(text.slice(cut))}</i></b><span aria-live="polite">{d.length === 1 ? "প্রথম আন্দাজ" : `${bn(d.length - 1)} ধাপে দশমিকের পর ${bn(ok)} ঘর ঠিক`}</span></div>
      <div className="choices" role="group" aria-label="কার বর্গমূল">{ROOTS.map((m) => <button key={m} aria-pressed={n === m} onClick={() => begin(m, start)}>√{bn(m)}</button>)}</div>
      <label className="field"><span>প্রথম আন্দাজ: {bn(start)}</span><Range min="0.5" max="6" step="0.1" value={start} onChange={(e) => begin(n, +e.target.value)} /></label>
      <div className="pair choices"><button className="main" disabled={ok >= 10} onClick={() => setD([...d, next(n, cur)])}>আরেক ধাপ</button><div className="eq same"><LabTex id="newton" /></div></div>
      {view}
      <p className="hint">রেখা বরাবর সোজা নেমে যেখানে মাটি ছোঁয়, সেটাই পরের আন্দাজ।</p>
    </LabStage>
  );
}
