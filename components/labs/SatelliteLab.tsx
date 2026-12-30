"use client";
import { useEffect, useState } from "react";
import { bn } from "@/lib/format";
import { BEST, makeSatellite, type Tell } from "@/lib/labs/satellite";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

/** একটা বোতাম আর একটা স্লাইডার: ধাক্কা দাও, তারপর স্থির করো */
export function SatelliteLab() {
  const calm = useQuiet(), [on, setOn] = useState(true), [brake, setBrake] = useState(8), [kick, setKick] = useState(0), [r, setR] = useState<Tell>({ deg: 0, moving: false, took: 0, round: false, swing: 0 });
  useEffect(() => { if (calm) return; const w = setTimeout(() => setKick((k) => k || 1), 900); return () => clearTimeout(w); }, [calm]);
  const { cheer, view } = useGoals("satellite", [
    { t: "নিয়ন্ত্রণ বন্ধ করে ধাক্কা দাও, থামে?", ok: r.round },
    { t: "নিয়ন্ত্রণ চালু, থামানোর জোর ০: স্থির হয়?", ok: on && brake === 0 && r.swing >= 6 },
    { t: "ধাক্কার ৪ সেকেন্ডের মধ্যে স্থির করো", ok: on && r.took > 0 && r.took <= 4 },
  ]);
  const say = !on ? (r.moving ? "থামানোর কেউ নেই, ঘুরতেই থাকবে" : "নিয়ন্ত্রণ বন্ধ আছে") : r.took ? `স্থির হতে লাগল ${bn(r.took.toFixed(1))} সেকেন্ড` : r.moving ? "লক্ষ্য থেকে সরে গেছে, ফেরার চেষ্টা চলছে" : "পৃথিবীর দিকে ঠিকঠাক তাক করা";
  const hint = !on ? "মহাকাশে ঘর্ষণ প্রায় নেই, তাই ঘোরা থামে না।" : brake < BEST * 0.6 ? "জোর কম, তাই লক্ষ্য পেরিয়ে যায় আর দুলতে থাকে।" : brake > BEST * 1.4 ? "জোর বেশি, তাই দোলে না, কিন্তু ফিরতে দেরি হয়।" : "প্রায় ঠিক মাপ: দোলেও না, দেরিও হয় না।";
  return (
    <LabStage subject="math" make={makeSatellite} cheer={cheer} label={`স্যাটেলাইট লক্ষ্য থেকে ${bn(Math.abs(r.deg))} ডিগ্রি সরে আছে`} p={{ on, brake, kick, tell: setR }}>
      <div className="read"><b>{bn(Math.abs(r.deg))}°</b><span>{say}</span></div>
      <div className="choices" role="group" aria-label="নিয়ন্ত্রণ"><button aria-pressed={on} onClick={() => setOn(true)}>নিয়ন্ত্রণ চালু</button><button aria-pressed={!on} onClick={() => setOn(false)}>বন্ধ</button></div>
      <label className="field"><span>থামানোর জোর: {bn(brake)}</span><Range min="0" max="100" value={brake} onChange={(e) => { setBrake(+e.target.value); setOn(true); }} /></label>
      <div className="pair choices"><button className="main" onClick={() => setKick(kick + 1)}>ধাক্কা দাও</button><div className="eq same"><LabTex id="control" /></div></div>
      {view}
      <p className="hint">{hint} আসল স্যাটেলাইট অনেক ধীরে ঘোরে।</p>
    </LabStage>
  );
}
