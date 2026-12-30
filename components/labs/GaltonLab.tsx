"use client";
import { useEffect, useState } from "react";
import { bn } from "@/lib/format";
import { makeGalton } from "@/lib/labs/galton";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

export function GaltonLab() {
  const calm = useQuiet(), [p, setP] = useState(50), [want, setWant] = useState(0), [wipe, setWipe] = useState(0), [bins, setBins] = useState<number[]>(Array(11).fill(0));
  useEffect(() => { if (calm) return; const w = setTimeout(() => setWant((o) => o || 60), 500); return () => clearTimeout(w); }, [calm]);
  const total = bins.reduce((a, b) => a + b, 0), top = bins.indexOf(Math.max(...bins)), drop = (n: number) => setWant((o) => o + n), clear = () => { setWant(0); setWipe((o) => o + 1); };
  const { cheer, view } = useGoals("galton", [
    { t: "৫০০টা বল ফেলো, পাহাড়টা দেখো", ok: total >= 500 && p === 50 }, { t: "পাহাড়টা ডান দিকে সরাও", ok: total >= 200 && top >= 7 }, { t: "একদম কিনারার ঘরে একটা বল ফেলো", ok: bins[0] + bins[10] > 0 },
  ]);
  return (
    <LabStage subject="math" make={makeGalton} cheer={cheer} label={`${bn(total)}টা বল পড়েছে, সবচেয়ে বেশি ${bn(top + 1)} নম্বর ঘরে`} p={{ p, want, wipe, tell: setBins }}>
      <div className="read"><b>{bn(total)}টা বল</b><span>{total ? `সবচেয়ে ভরা ঘরে ${bn(Math.round((bins[top] / total) * 100))}%` : "বল ফেলে শুরু করো"}</span></div>
      <label className="field"><span>ডানে যাওয়ার সম্ভাবনা: {bn(p)}%</span><Range min="10" max="90" step="5" value={p} onChange={(e) => { setP(+e.target.value); clear(); }} /></label>
      <div className="choices"><button className="main" onClick={() => drop(100)}>১০০টা বল</button><button onClick={() => drop(1)}>১টা বল</button><button onClick={clear}>মুছে ফেলো</button></div>
      <div className="eq same wide"><LabTex id="galton" /></div>
      {view}
      <p className="hint">প্রতি পেরেকে বল ডানে বা বাঁয়ে যায়। বেগুনি রেখাটা হিসাবে যা হওয়ার কথা।</p>
    </LabStage>
  );
}
