"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { minus, type Spot } from "@/lib/labs/coord";
import { high, makeHill, signed, slopeX, slopeY, type Way as Cut } from "@/lib/labs/partial";
import { Range, useGoals } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const CUTS: [Cut, string, Spot][] = [["x", "শুধু x", [-3, -2]], ["y", "শুধু y", [0, -4]], ["top", "চূড়া", [-2, 1]]];
/** আটকানো চলকের মানগুলো (y, আর x): প্রতিটাতেই ঢাল শূন্য হয় এমন একটা পূর্ণ ঘর আছে */
const HELD_Y = [-2, 0, 2, -4], HELD_X = [0, -2, 4, 2], after = (list: number[], v: number) => list[(list.indexOf(v) + 1) % list.length];
export function PartialLab() {
  const [step, setStep] = useState<Cut>("x"), [[x, y], setSpot] = useState<Spot>(CUTS[0][2]), [pour, setPour] = useState(0);
  const a = slopeX(x, y), b = slopeY(x, y), top = step === "top", found = top && !a && !b, v = step === "x" ? a : b, h = bn(high(x, y));
  const { cheer, view } = useGoals("partial", [
    { t: "y আটকে রেখে x-এর ঢাল ০ করো", ok: step === "x" && !a },
    { t: "x আটকে রেখে y-এর ঢাল ০ করো", ok: step === "y" && !b },
    { t: "দুটো ঢালই ০, এমন জায়গা খোঁজো", ok: found },
  ]);
  const big = found ? "চূড়া!" : top ? `${signed(a)} আর ${signed(b)}` : `ঢাল ${signed(v)}`;
  const small = top ? `${found ? "দুটো ঢালই ০" : "x আর y-এর ঢাল"}, উচ্চতা ${h} মিটার` : v ? `${step} বাড়লে ধাপে ${bn(Math.abs(v))} মিটার হারে ${v > 0 ? "উঠছে" : "নামছে"}` : `${step}-এর দিকে এখানে একদম সমতল`;
  const hint = top ? "ধীরে নামা পানি চলে সবচেয়ে খাড়া পথে, দুই ঢালের উল্টো দিকে। এখানে দুটোই ০ শুধু চূড়ায়।" : `${step === "x" ? "y" : "x"} আটকে রেখে পাহাড়টা কেটেছি। কাটা মুখের রেখাটা এখানে যত খাড়া, সেটাই ∂f/∂${step}।`;
  const press = () => { if (top) return setPour(pour + 1); setSpot(step === "x" ? [-3, after(HELD_Y, y)] : [after(HELD_X, x), -4]); };
  return (
    <LabStage subject="math" make={makeHill} cheer={cheer} label={`পাহাড়ে x ${signed(x)}, y ${signed(y)}, উচ্চতা ${h} মিটার। ${big}, ${small}`} p={{ step, x, y, pour, set: (i, j) => setSpot([i, j]) }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{CUTS.map(([k, name, spot]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setSpot(spot); if (k === "top") setPour(pour + 1); }}>{name}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>x{step === "y" && " আটকানো"}: {minus(x)}</span><Range min="-5" max="5" value={x} disabled={step === "y"} onChange={(e) => setSpot([+e.target.value, y])} /></label>
      <label className="field"><span>y{step === "x" && " আটকানো"}: {minus(y)}</span><Range min="-5" max="5" value={y} disabled={step === "x"} onChange={(e) => setSpot([x, +e.target.value])} /></label>
      <div className="pair choices"><button className="main" onClick={press}>{top ? "পানি ঢালো" : step === "x" ? "অন্য y নাও" : "অন্য x নাও"}</button><div className="eq same"><LabTex id={`part${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
