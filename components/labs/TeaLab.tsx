"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { fall, LAST, makeTea, ROOM, temp, type Cup } from "@/lib/labs/tea";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const CUPS: [Cup, string][] = [["open", "খোলা কাপ"], ["lid", "ঢাকনা দেওয়া"], ["flask", "ফ্লাস্ক"]];
export function TeaLab() {
  const calm = useQuiet(), [now, setNow] = useState(0), [go, setGo] = useState<boolean | null>(null), [cup, setCup] = useState<Cup>("open");
  const run = go ?? !calm, t = go === null && calm ? 15 : now, T = temp(cup, t), still = (v: number) => { setGo(false); setNow(v); };
  const { cheer, view } = useGoals("tea", [
    { t: "খোলা চা ঠিক ৬০°-তে থামাও", ok: cup === "open" && !run && Math.abs(T - 60) <= 1 },
    { t: "১ ঘণ্টা পর খোলা চা কত ঠান্ডা, দেখো", ok: cup === "open" && t === LAST },
    { t: "১ ঘণ্টা পরেও চা ৮০°-এর ওপরে রাখো", ok: t === LAST && T > 80 },
  ]);
  return (
    <LabStage subject="math" make={makeTea} cheer={cheer} label={`${bn(t)} মিনিট পরে চায়ের তাপমাত্রা ${bn(Math.round(T))} ডিগ্রি, ঘরের ${bn(ROOM)}`} p={{ t, run, cup, tell: setNow, hold: () => setGo(false), end: () => setGo(false) }}>
      <div className="read"><b>{bn(Math.round(T))}°</b><span>এখন মিনিটে {bn(fall(cup, t).toFixed(1))}° করে ঠান্ডা হচ্ছে</span></div>
      <div className="choices thirds" role="group" aria-label="চা কিসে রাখবে">{CUPS.map(([k, name]) => <button key={k} aria-pressed={cup === k} onClick={() => setCup(k)}>{name}</button>)}</div>
      <label className="field"><span>সময়: {bn(t)} মিনিট</span><Range min="0" max={LAST} value={t} onChange={(e) => still(+e.target.value)} /></label>
      <div className="pair choices"><button className="main" onClick={() => { if (!run && t >= LAST) setNow(0); setGo(!run); }}>{run ? "থামাও" : t >= LAST ? "নতুন চা" : "চালাও"}</button><div className="eq same"><LabTex id="tea" /></div></div>
      {view}
      <p className="hint">ঘরের সঙ্গে ফারাক যত কমে, ঠান্ডা হওয়াও তত ধীর হয়। হিসাবটা আনুমানিক।</p>
    </LabStage>
  );
}
