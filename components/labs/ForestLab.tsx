"use client";
import { useRef, useState } from "react";
import { bn } from "@/lib/format";
import { CALM, makeForest, type ForestP, type Wood } from "@/lib/labs/forest";
import { useGoals } from "../lab-kit";
import { LabStage } from "../LabStage";

export function ForestLab() {
  const [poke, setPoke] = useState<ForestP["poke"]>({ id: 0 }), [run, setRun] = useState(true), [w, setW] = useState<Wood>(CALM), [month, setMonth] = useState(0), [won, setWon] = useState([false, false, false]);
  const shock = useRef<{ kind: string; low: boolean } | null>(null);
  const hit = (kind: string, p: Omit<ForestP["poke"], "id">) => { shock.current = { kind, low: false }; setPoke({ id: poke.id + 1, ...p }); setRun(true); };
  const tell = (q: Wood, m: number) => {
    setW(q); setMonth(m); const s = shock.current; if (!s) return; const off = Math.max(Math.abs(q.g / CALM.g - 1), Math.abs(q.d / CALM.d - 1), Math.abs(q.k / CALM.k - 1)); if (off > 0.25) s.low = true;
    const now = [q.k === 0 && q.g < 0.2, s.kind === "dry" && q.k > 0 && q.k < 4, s.low && off < 0.12 && s.kind !== "reset"]; setWon((o) => (now.some((x, i) => x && !o[i]) ? o.map((x, i) => x || now[i]) : o));
  };
  const say = w.k === 0 && w.d > 30 ? "বাঘ নেই, তাই হরিণ বেড়ে ঘাস শেষ করছে" : w.d === 0 ? "হরিণ শেষ, তাই বাঘেরও খাবার নেই" : w.dry > 0 ? "খরা চলছে, ঘাস গজাচ্ছে না" : w.d > 32 ? "হরিণ বেশি, ঘাসে টান পড়বে" : w.d < 15 ? "হরিণ কম, বাঘ না খেয়ে থাকবে" : w.g < 0.42 ? "ঘাস কম, এবার হরিণ কমবে" : w.k === 0 ? "বনে কোনো বাঘ নেই" : "বন ভারসাম্যে আছে";
  const { cheer, view } = useGoals("forest", [
    { t: "সব বাঘ সরাও, দেখো ঘাসের কী হয়", ok: won[0] }, { t: "খরা নামাও, বাঘ ঘাস খায় না তবু কমে কেন দেখো", ok: won[1] }, { t: "একটা ধাক্কা দাও, বন নিজে আগের অবস্থায় ফেরে কি না দেখো", ok: won[2] },
  ]);
  return (
    <LabStage subject="biology" make={makeForest} cheer={cheer} label={`বন: ঘাস ${bn(Math.round(w.g * 100))} শতাংশ, হরিণ ${bn(Math.round(w.d))}টা, বাঘ ${bn(Math.round(w.k))}টা`} p={{ poke, run, tell }}>
      <div className="read"><b>{bn(Math.floor(month))} বছর</b><span aria-live="polite">{say}</span></div>
      <div><p className="cap">এবার বনে কিছু একটা বদলাও</p>
        <div className="choices"><button onClick={() => hit("tiger", { k: -99 })} disabled={w.k === 0}>সব বাঘ সরাও</button><button onClick={() => hit("dry", { dry: 6 })}>৬ বছর খরা</button><button onClick={() => hit("deer", { d: 20 })} disabled={w.d > 80}>+২০ হরিণ</button><button onClick={() => hit("add", { k: 4 })} disabled={w.k > 15}>+৪ বাঘ</button></div></div>
      <div className="choices"><button className="main" onClick={() => setRun(!run)}>{run ? "সময় থামাও" : "সময় চালাও"}</button><button onClick={() => hit("reset", { reset: true })}>নতুন বন</button></div>
      {view}
      <p className="hint">এটা সহজ করা একটা মডেল। আসলে একটা বাঘ টিকতে কয়েকশো হরিণের মতো শিকার লাগে। এখানে সংখ্যা কম রাখা হয়েছে সম্পর্কটা বোঝাতে।</p>
    </LabStage>
  );
}
