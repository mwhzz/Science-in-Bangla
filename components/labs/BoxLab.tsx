"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { best, makeBox, MOST, SHEETS, volume } from "@/lib/labs/box";
import { Range, useGoals } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

export function BoxLab() {
  const [k, setK] = useState(0), [x, setX] = useState(2), [w, h] = SHEETS[k], v = volume(w, h, x), top = best(w, h), hit = Math.abs(x - top) < 0.01;
  const { cheer, view } = useGoals("box", [
    { t: "১৯০০-এর বেশি ধরে এমন বাক্স বানাও", ok: k === 0 && v > 1900 }, { t: "সবচেয়ে বড় বাক্সটা খুঁজে বের করো", ok: k === 0 && hit }, { t: "লম্বা কাগজেও সবচেয়ে বড়টা খোঁজো", ok: k === 1 && hit },
  ]);
  return (
    <LabStage subject="math" make={makeBox} cheer={cheer} label={`${bn(x)} সেমি কাটলে বাক্সে ${bn(Math.round(v))} ঘন সেমি ধরে`} p={{ x, w, h, set: setX }}>
      <div className="read"><b>{bn(Math.round(v))}</b><span>ঘন সেমি ধরে। {hit ? "এটাই সবচেয়ে বড়!" : x < top ? "রেখা এখনো ওপরে উঠছে" : "চূড়া পেরিয়ে নেমে যাচ্ছে"}</span></div>
      <div className="choices" role="group" aria-label="কোন কাগজ">{SHEETS.map(([a, b], i) => <button key={a} aria-pressed={k === i} onClick={() => setK(i)}>{bn(a)} × {bn(b)} কাগজ</button>)}</div>
      <label className="field"><span>কোণা কাটো: {bn(x)} সেমি</span><Range min="0.5" max={MOST} step="0.5" value={x} onChange={(e) => setX(+e.target.value)} /></label>
      <div className="eq same wide"><LabTex id="box" /></div>
      {view}
      <p className="hint">কম কাটলে বাক্স নিচু, বেশি কাটলে সরু। চূড়ায় বেগুনি দাগ সমতল, মানে ঢাল শূন্য।</p>
    </LabStage>
  );
}
