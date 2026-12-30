"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { dropPh, makePh, phColor, THINGS } from "@/lib/labs/ph";
import { useGoals } from "../lab-kit";
import { LabStage } from "../LabStage";

const INDEX = [...THINGS.keys()];
export function PhLab() {
  const [pick, setPick] = useState(0), [drops, setDrops] = useState<number | null>(null), [turn, setTurn] = useState(0), [seen, setSeen] = useState<number[]>([0]), [sour, setSour] = useState(false), [art, setArt] = useState("water");
  const v = drops === null ? THINGS[pick].v : dropPh(drops), shown = Math.round(v * 10) / 10;
  const add = (k: number) => { const n = Math.max(-60, Math.min(60, (drops ?? 0) + k)); setDrops(n); setArt(k > 0 ? "acid" : "base"); setTurn(turn + 1); if (n >= 5) setSour(true); };
  const { cheer, view } = useGoals("ph", [
    { t: "এমন কিছু খোঁজো যাতে পানি নীল বা বেগুনি হয়", ok: drops === null && v >= 10 },
    { t: "অ্যাসিডের ফোঁটা দিয়ে pH ৪-এ নামাও", ok: drops !== null && v <= 4.001 },
    { t: "টক পানিকে ক্ষার দিয়ে আবার ঠিক ৭-এ ফেরাও", ok: sour && drops === 0 },
  ]);
  const what = drops === null ? THINGS[pick].n : drops === 0 ? "আবার বিশুদ্ধ পানি" : `পানিতে ${bn(Math.abs(drops))} ফোঁটা ${drops > 0 ? "অ্যাসিড" : "ক্ষার"}`;
  return (
    <LabStage subject="chemistry" make={makePh} cheer={cheer} label={`বিকারে ${what}, pH ${bn(shown)}`} p={{ v, art, turn, tried: seen.map((i) => THINGS[i].v) }}>
      <div className="read" aria-live="polite"><b>pH {bn(shown)}</b><span>{what}: {shown < 7 ? (shown < 4.5 ? "বেশ অম্লীয়" : "হালকা অম্লীয়") : shown === 7 ? "নিরপেক্ষ" : shown < 9 ? "হালকা ক্ষারীয়" : "বেশ ক্ষারীয়"}</span></div>
      <div><p className="cap">আগে অনুমান করো, তারপর ঢালো</p>
        <div className="choices" role="group" aria-label="কোনটা মেশাবে">{INDEX.map((k) => <button key={k} aria-pressed={drops === null && k === pick} onClick={() => { setPick(k); setDrops(null); setSour(false); setArt(THINGS[k].art); setTurn(turn + 1); if (!seen.includes(k)) setSeen([...seen, k]); }}><i style={seen.includes(k) ? { background: `rgb(${phColor(THINGS[k].v).join(" ")})` } : undefined} />{THINGS[k].n}</button>)}</div></div>
      <div><p className="cap">অথবা পরিষ্কার পানিতে ফোঁটা দাও</p>
        <div className="choices"><button onClick={() => add(1)}>+ অ্যাসিড</button><button onClick={() => add(-1)}>+ ক্ষার</button><button onClick={() => { setDrops(0); setArt("water"); setTurn(turn + 1); setSour(false); }}>নতুন পানি</button></div></div>
      {view}
      <p className="hint">{drops ? "প্রথম ফোঁটাতেই pH ২ ধাপ সরে, পরে একটু একটু। কারণ ১ ধাপ মানে অম্লতা ১০ গুণ বদলানো।" : "জিনিসগুলোর pH আনুমানিক। H⁺ আর OH⁻-এর সংখ্যা বোঝানোর জন্য, আসল অনুপাত নয়।"}</p>
    </LabStage>
  );
}
