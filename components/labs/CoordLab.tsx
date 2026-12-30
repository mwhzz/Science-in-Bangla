"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { apart, ISLES, LOST, makeCoord, minus, TOWERS, type Leg as Way, type Spot } from "@/lib/labs/coord";
import { Range, useGoals } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const WAYS: [Way, string, Spot][] = [["place", "অবস্থান", [3, -2]], ["dist", "দূরত্ব", [1, 1]], ["find", "খোঁজো", [0, 0]]];
/** কোন দিকে কত ঘর: "ডানে ৩, নিচে ২" */
const heading = (x: number, y: number) => [x && `${x > 0 ? "ডানে" : "বাঁয়ে"} ${bn(Math.abs(x))}`, y && `${y > 0 ? "ওপরে" : "নিচে"} ${bn(Math.abs(y))}`].filter(Boolean).join(", ");
export function CoordLab() {
  const [step, setStep] = useState<Way>("place"), [[x, y], setSpot] = useState<Spot>(WAYS[0][2]), [isle, setIsle] = useState(0), [lost, setLost] = useState(0);
  const land = ISLES[isle], ship = LOST[lost], dx = Math.abs(x - land[0]), dy = Math.abs(y - land[1]), d = Math.hypot(dx, dy), hits = TOWERS.filter((q) => Math.abs(apart(q, [x, y]) - apart(q, ship)) < 1e-6).length, found = step === "find" && hits === 3;
  const { cheer, view } = useGoals("coord", [
    { t: "নৌকাকে (−৩, ২) বিন্দুতে নাও", ok: step === "place" && x === -3 && y === 2 },
    { t: "দ্বীপ থেকে কোনাকুনি ঠিক ৫ ঘর দূরে যাও", ok: step === "dist" && d === 5 && dx > 0 && dy > 0 },
    { t: "তিন টাওয়ারের দূরত্ব দেখে হারানো নৌকা খোঁজো", ok: found },
  ]);
  const at = `(${minus(x)}, ${minus(y)})`;
  const [big, small, hint, act] = step === "place" ? [at, heading(x, y) || "ঠিক মাঝখানে, এটাই মূলবিন্দু", "আগে x: ডানে-বাঁয়ে কত। তারপর y: ওপরে-নিচে কত। নৌকাটা টেনেও সরাতে পারো।", "মাঝে ফেরাও"]
    : step === "dist" ? [`${Number.isInteger(d) ? "" : "প্রায় "}${bn(+d.toFixed(1))} ঘর`, d ? `দ্বীপ থেকে, √(${bn(dx)}² + ${bn(dy)}²)` : "নৌকা দ্বীপেই আছে", "Δx পাশে কত ঘর, Δy ওপরে-নিচে কত ঘর। সমকোণী ত্রিভুজ, তাই পিথাগোরাসের সূত্র।", "দ্বীপ সরাও"]
    : [found ? "পেয়ে গেছ!" : `${bn(hits)}/${bn(3)} মিলেছে`, found ? `নৌকা ছিল ${at} বিন্দুতে` : "তিন বৃত্ত যেখানে মেলে, সেখানে যাও", "GPS-ও দূরত্ব মেপেই জায়গা বের করে। ঘড়ির ভুল ঠিক করতে তার অন্তত ৪টা স্যাটেলাইট লাগে।", "আরেকটা"];
  const press = () => { if (step === "place") setSpot([0, 0]); else if (step === "dist") setIsle((isle + 1) % ISLES.length); else { setLost((lost + 1) % LOST.length); setSpot([0, 0]); } };
  return (
    <LabStage subject="math" make={makeCoord} cheer={cheer} label={`মানচিত্রে ${at} বিন্দু। ${big}, ${small}`} p={{ step, x, y, isle: land, lost: ship, set: (a, b) => setSpot([a, b]) }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{WAYS.map(([k, name, spot]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setSpot(spot); }}>{name}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>x, ডানে-বাঁয়ে: {minus(x)}</span><Range min="-5" max="5" value={x} onChange={(e) => setSpot([+e.target.value, y])} /></label>
      <label className="field"><span>y, ওপরে-নিচে: {minus(y)}</span><Range min="-5" max="5" value={y} onChange={(e) => setSpot([x, +e.target.value])} /></label>
      <div className="pair choices"><button className="main" onClick={press}>{act}</button><div className="eq same"><LabTex id={step === "place" ? "place" : "dist"} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
