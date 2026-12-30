"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { makePendulum, period } from "@/lib/labs/pendulum";
import { PLACES } from "@/lib/labs/places";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

export function PendulumLab() {
  const calm = useQuiet();
  const [L, setL] = useState(60), [place, setPlace] = useState(0), [go, setGo] = useState<boolean | null>(null), [force, setForce] = useState(false), [m, setM] = useState<{ T: number; amp: number } | null>(null);
  const run = go ?? !calm, T = period(L, PLACES[place].g), deg = m ? Math.round((m.amp * 180) / Math.PI) : 0;
  const { cheer, view } = useGoals("pendulum", [
    { t: "পৃথিবীতে এমন দোলক বানাও যেটার দোলনকাল ২ সেকেন্ড", ok: place === 0 && Math.abs(T - 2) < 0.03 },
    { t: "চাঁদে দোলনকাল ৫ সেকেন্ডের বেশি করো", ok: place === 2 && T > 5 },
    { t: "বলটা ৬০°-এর বেশি টেনে ছাড়ো, সূত্রের সঙ্গে মাপা সময় মেলাও", ok: !!m && deg >= 60 },
  ]);
  return (
    <LabStage subject="physics" make={makePendulum} cheer={cheer} label={`${PLACES[place].at} ${bn(L)} সেমি সুতার দোলক, দোলনকাল ${bn(T.toFixed(2))} সেকেন্ড`}
      p={{ L, place, run, force, release: () => setGo(true), report: (t, amp) => setM((old) => (t === null ? null : old && Math.abs(old.T - t) < 0.004 ? old : { T: t, amp })) }}>
      <div className="read" aria-live="polite"><b>{bn(T.toFixed(2))} সে.</b><span>সূত্রে দোলনকাল</span></div>
      <div className="pair"><div className="eq"><LabTex id="pendulum" /></div><p><b>{m ? `${bn(m.T.toFixed(2))} সে.` : run ? "মাপছি…" : "থেমে আছে"}</b><span>মেপে পাওয়া</span></p></div>
      <label className="field">সুতার দৈর্ঘ্য: {bn(L)} সেমি<Range min="25" max="200" step="5" value={L} onChange={(e) => setL(+e.target.value)} /></label>
      <div className="choices" role="group" aria-label="কোথায়">{PLACES.map((x, i) => <button key={x.n} aria-pressed={i === place} onClick={() => setPlace(i)}>{x.n}</button>)}</div>
      <div className="choices"><button onClick={() => setGo(!run)}>{run ? "থামাও" : "চালাও"}</button><button aria-pressed={force} onClick={() => setForce(!force)}>বল ও বেগ</button><button onClick={() => { setL(50); setPlace(0); }}>৫০ সেমি</button><button onClick={() => { setL(200); setPlace(0); }}>২০০ সেমি</button></div>
      {view}
      <p className="hint">{deg >= 40 ? "দোলা বড় হলে মাপা সময় সূত্রের চেয়ে বেশি আসে। সূত্রটা ছোট কোণের জন্য।" : "কমলা বলটা ধরে টানো, তারপর ছেড়ে দাও।"}</p>
    </LabStage>
  );
}
