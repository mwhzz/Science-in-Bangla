"use client";
import { useRef, useState } from "react";
import { bn } from "@/lib/format";
import { FIELD, makeCannon, near2 } from "@/lib/labs/cannon";
import { PLACES } from "@/lib/labs/places";
import { Range, useGoals } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const SPOTS = [0.42, 0.62, 0.34, 0.72, 0.52, 0.78];
export function CannonLab() {
  const [deg, setDeg] = useState(30), [v, setV] = useState(22), [place, setPlace] = useState(0), [spot, setSpot] = useState(0), [shot, setShot] = useState(0), [log, setLog] = useState<{ deg: number; r: number; hit: boolean }[]>([]), [won, setWon] = useState([false, false, false]);
  const target = SPOTS[spot] * FIELD[place], last = log[log.length - 1], hits = useRef<number[]>([]);
  const fresh = () => { hits.current = []; setLog([]); };
  const landed = (r: number, d: number) => {
    const hit = Math.abs(r - target) <= near2(place); if (hit) hits.current.push(d); const two = hits.current.some((x) => hits.current.some((y) => Math.abs(x - y) > 8));
    setLog((l) => [...l.slice(-2), { deg: d, r, hit }]); setWon((w) => [w[0] || hit, w[1] || two, w[2] || d === 45]);
  };
  const { cheer, view } = useGoals("cannon", [
    { t: "লক্ষ্যে একবার লাগাও", ok: won[0] }, { t: "একই লক্ষ্যে দুটো আলাদা কোণে লাগাও", ok: won[1] }, { t: "যে কোণে গোলা সবচেয়ে দূরে যায়, সেই কোণে ছোড়ো", ok: won[2] },
  ]);
  return (
    <LabStage subject="physics" make={makeCannon} cheer={cheer} label={`${PLACES[place].n}, কামানের কোণ ${bn(deg)} ডিগ্রি, বেগ ${bn(v)} মিটার প্রতি সেকেন্ড, লক্ষ্য ${bn(Math.round(target))} মিটার দূরে`} p={{ deg, v, place, shot, target, aim: setDeg, landed }}>
      <div className="read" aria-live="polite"><b>{last ? `${bn(last.r.toFixed(1))} মি` : `${bn(Math.round(target))} মি`}</b><span>{!last ? "দূরে লক্ষ্য। লাগাতে পারবে?" : last.hit ? "ঠিক লক্ষ্যে!" : `${bn(Math.abs(last.r - target).toFixed(1))} মি ${last.r < target ? "আগে" : "পরে"} পড়ল, লক্ষ্য ${bn(Math.round(target))} মিটারে`}</span></div>
      <label className="field">কোণ: {bn(deg)}°<Range min="10" max="80" value={deg} onChange={(e) => setDeg(+e.target.value)} /></label>
      <label className="field">বেগ: {bn(v)} মি/সে.<Range min="10" max="30" value={v} onChange={(e) => setV(+e.target.value)} /></label>
      <div className="choices"><button className="main" onClick={() => setShot(shot + 1)}>গোলা ছোড়ো</button><button onClick={() => { setSpot((spot + 1) % SPOTS.length); fresh(); }}>নতুন লক্ষ্য</button></div>
      <div className="choices" role="group" aria-label="কোথায়">{PLACES.map((x, i) => <button key={x.n} aria-pressed={i === place} onClick={() => { if (i === place) return; setPlace(i); fresh(); }}>{x.n}</button>)}</div>
      <div className="eq"><LabTex id="cannon" /></div>
      {view}
      <p className="hint">{won[1] ? "যে দুই কোণের যোগফল ৯০°, তারা একই জায়গায় পড়ে। আর ৪৫°-এ সবচেয়ে দূরে।" : log.length > 1 ? `আগের গোলা: ${log.slice(0, -1).map((q) => `${bn(q.deg)}°-এ ${bn(Math.round(q.r))} মি`).join(", ")}` : "কামানের নল টেনেও ঘোরানো যায়। বাতাসের বাধা এখানে ধরা হয়নি।"}</p>
    </LabStage>
  );
}
