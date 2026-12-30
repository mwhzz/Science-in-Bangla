"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { cross, isTall, makeGenes } from "@/lib/labs/genes";
import { useGoals } from "../lab-kit";
import { LabStage } from "../LabStage";

const seeds = (a: string, b: string) => { const kids = cross(a, b); return Array.from({ length: 100 }, () => kids[Math.floor(Math.random() * 4)]); };
export function GenesLab() {
  const [a, setA] = useState("TT"), [b, setB] = useState("tt"), [garden, setGarden] = useState<string[] | null>(null), [sum, setSum] = useState({ all: 0, tall: 0 }), [turn, setTurn] = useState(0);
  const tall = cross(a, b).filter(isTall).length;
  const plant = () => { const list = seeds(a, b); setGarden(list); setTurn(turn + 1); setSum({ all: sum.all + 100, tall: sum.tall + list.filter(isTall).length }); };
  const { cheer, view } = useGoals("genes", [
    { t: "দুই লম্বা গাছ থেকে খাটো সন্তান বের করো", ok: isTall(a) && isTall(b) && tall < 4 },
    { t: "অর্ধেক লম্বা, অর্ধেক খাটো হবে এমন জোড়া খোঁজো", ok: tall === 2 },
    { t: "একই জোড়া থেকে ৫০০ বীজ লাগাও, হিসাবের কাছে আসে কি না দেখো", ok: sum.all >= 500 },
  ]);
  const pick = (label: string, v: string, set: (s: string) => void) => (
    <div><p className="cap">{label}</p><div className="choices" role="group" aria-label={label}>{["TT", "Tt", "tt"].map((x) => <button key={x} aria-pressed={v === x} onClick={() => { if (x === v) return; set(x); setGarden(null); setSum({ all: 0, tall: 0 }); }}>{x}</button>)}</div></div>
  );
  return (
    <LabStage subject="biology" make={makeGenes} cheer={cheer} label={garden ? `১০০ গাছের বাগান, ${bn(garden.filter(isTall).length)}টা লম্বা` : `${a} আর ${b} গাছের চার রকম সন্তান, ${bn(tall)}টা লম্বা`} p={{ a, b, garden, planted: turn }}>
      <div className="read" aria-live="polite"><b>{bn(tall * 25)}%</b><span>লম্বা হওয়ার সম্ভাবনা</span></div>
      <div className="two">{pick("প্রথম গাছ (পাশে)", a, setA)}{pick("দ্বিতীয় গাছ (ওপরে)", b, setB)}</div>
      <div className="choices"><button className="main" onClick={plant}>{garden ? "আরও ১০০ বীজ লাগাও" : "১০০ বীজ লাগাও"}</button>{garden && <button onClick={() => setGarden(null)}>ছকে ফেরো</button>}</div>
      {view}
      <p className="hint" aria-live="polite">{sum.all > 0 ? <>মোট {bn(sum.all)} গাছে লম্বা {bn(sum.tall)}টা, মানে {bn(((sum.tall / sum.all) * 100).toFixed(1))}%। যত বেশি বীজ, হিসাবের তত কাছে।</> : "T (লম্বা) প্রকট, t (খাটো) প্রচ্ছন্ন। একটা T থাকলেই গাছ লম্বা হয়।"}</p>
    </LabStage>
  );
}
