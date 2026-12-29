"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { FOCI, GOALS, grow, image, makeLens, metres, SKY, spotAt, torch, VIEWS, waist, wide, zoomBy, type Glass } from "@/lib/labs/lens";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const STEPS: [Glass, string, number, number][] = [["one", "এক লেন্স", 40, 1], ["scope", "দুরবিন", 40, 0], ["laser", "লেজার", 6, 2]];
const two = (n: number) => bn(n.toFixed(n < 10 ? 1 : 0));
export function LensLab() {
  const calm = useQuiet(), [step, setStep] = useState<Glass>("one"), [at, setAt] = useState(40), [pick, setPick] = useState(1), [on, setOn] = useState<boolean | null>(null);
  const run = on ?? !calm, [low, high, by] = VIEWS[step], f = FOCI[pick], v = image(at, f), m = grow(at, f), M = zoomBy(at), seen = wide(pick) * M, D = waist(at), spot = spotAt(D, GOALS[pick].z);
  const { cheer, view } = useGoals("lens", [
    { t: "পর্দায় ৩ গুণ বড় ছবি ফেলো", ok: step === "one" && v > 0 && isFinite(v) && m <= -2.999 },
    { t: "বৃহস্পতিকে চাঁদের সমান করে দেখো", ok: step === "scope" && pick === 1 && seen >= 0.95 * wide(0) },
    { t: "চাঁদে দাগ ১০ কিমির কম করো", ok: step === "laser" && pick === 2 && spot < 1e4 },
  ]);
  const [big, small, hint] = step === "one" ? (!isFinite(v) ? ["ছবি নেই", "মোমবাতি ঠিক ফোকাসে, ছবি অসীম দূরে", "ঠিক ফোকাস থেকে আসা আলো লেন্স পেরিয়ে সমান্তরাল হয়ে যায়। টর্চে এটাই চাই।"]
      : [`${two(Math.abs(m))} গুণ`, v > 0 ? `উল্টো ছবি, ওপারে ${two(v)} সেমি দূরে` : `সোজা ছবি, পর্দায় ধরা যায় না`, v > 0 ? "মোমবাতি ফোকাসের কাছে আনলে ছবি দূরে সরে আর বড় হয়। লেন্স বড় করে আঁকা।" : f > 0 ? "ফোকাসের ভেতরে আনলে লেন্সটা আতশ কাচ। সূত্রে এমন ছবির v ঋণাত্মক।" : "অবতল লেন্স আলো ছড়িয়ে দেয়, তাই f আর v দুটোই ঋণাত্মক।"])
    : step === "scope" ? [`${two(M)} গুণ`, pick === 0 ? `চাঁদ ${bn(Math.round(seen))}° চওড়া দেখায়, উল্টো` : `খালি চোখের চাঁদের ${two(seen / wide(0))} গুণ চওড়া`, ["চোখের লেন্সের f যত ছোট, তত বড়। ১০০ মিমি চওড়া দুরবিনে ২০০ গুণই শেষ সীমা।", "পাশের বিন্দুগুলো বৃহস্পতির চাঁদ। ওদের ঘোরা এখানে অনেক দ্রুত দেখানো।", "শনির বলয় চিনতে প্রায় ২৫ গুণ লাগে। পাশের বিন্দুটা তার চাঁদ টাইটান।"][pick]]
    : [metres(spot), `টর্চের দাগ হতো ${metres(torch(GOALS[pick].z))} চওড়া`, ["লেজারও ছড়ায়, তবে খুব কম। কারও চোখে বা প্লেনের দিকে কখনো ধরবে না।", "সরু করে ছাড়লে আলো বেশি ছড়ায়, চওড়া করে ছাড়লে কম। সব তরঙ্গই এমন।", "চাঁদে সত্যিই লেজার ফেলা হয়। বাতাসের কাঁপনে দাগ প্রায় ২ কিমির কম হয় না।"][pick]];
  const chips = step === "one" ? ["মোটা", "পাতলা", "অবতল"] : step === "scope" ? SKY.map((q) => q.name) : GOALS.map((q) => q.name), set = (q: number) => { setAt(q); setOn(true); };
  return (
    <LabStage subject="physics" make={makeLens} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, run, set }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{STEPS.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "one" ? `মোমবাতি: লেন্স থেকে ${bn(at)} সেমি` : step === "scope" ? `চোখের লেন্স: f ${bn(at)} মিমি` : `শুরুতে আলো: ${two(D * 1000)} মিমি চওড়া`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(q) => set(+q.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={step === "one" ? "কোন লেন্স" : step === "scope" ? "কী দেখবে" : "কত দূরে"}>{chips.map((n, i) => <button key={n} aria-pressed={pick === i} onClick={() => { setPick(i); setOn(true); }}>{n}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setOn(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`lens${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
