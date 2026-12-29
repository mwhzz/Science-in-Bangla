"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { fits, force, lap, makeRadio, PLACE, reach, wide, WIRES, type Wire } from "@/lib/labs/radio";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const STEPS: [Wire, string, number, number][] = [["charge", "চার্জ", 10, 0], ["bend", "চুম্বক", 1.5, 1], ["talk", "বেতার", 2, 1]];
export function RadioLab() {
  const calm = useQuiet(), [step, setStep] = useState<Wire>("charge"), [at, setAt] = useState(10), [pick, setPick] = useState(0), [on, setOn] = useState<boolean | null>(null);
  const run = on ?? !calm, [low, high, by] = WIRES[step], F = force(at, pick), D = wide(at, pick), whole = fits(D), far = reach(at);
  const { cheer, view } = useGoals("radio", [
    { t: "চার্জ দুটোর জোর ৪ গুণ করো", ok: step === "charge" && F >= 4 * force(10, 0) * 0.999 },
    { t: "বৃত্তটা শেষ দাগে ছোঁয়াও", ok: step === "bend" && Math.abs(D - 10) < 0.15 },
    { t: "প্লেনে কথা পৌঁছাও", ok: step === "talk" && far >= PLACE },
  ]);
  const [big, small, hint] = step === "charge" ? [`${bn(F.toFixed(1))} mN`, `${pick === 1 ? "ঠেলে" : "টানে"}, ${bn((F / 9.81).toFixed(2))} গ্রাম ওজনের সমান`, pick === 1 ? "দুটোই +, তাই ঠেলে। মাঝে এক জায়গায় জোর শূন্য, সাদা চার্জটা টেনে খোঁজো।" : "দূরত্ব অর্ধেক করলে জোর চার গুণ। দাগগুলো দেখায় + চার্জ কোন দিকে ঠেলা খায়।"]
    : step === "bend" ? [whole ? `${bn(D.toFixed(1))} সেমি` : at ? "কাচে লাগে" : "সোজা যায়", whole ? `চওড়া, এক পাক ${bn(Math.round(lap(at)))} ন্যানোসেকেন্ডে` : at ? "বাঁক কম, বৃত্ত পুরো হয় না" : "চুম্বক ছাড়া কেউ বাঁকায় না", "চুম্বক শুধু দিক ঘোরায়, বেগ বাড়ায় না। মেরুজ্যোতির কণাও এভাবে পাক খায়।"]
    : [`${bn(Math.round(far))} কিমি`, `${bn(at.toFixed(1))} কিমি ওপরে থাকলে এত দূর যায়`, far >= PLACE ? "দূরত্ব দ্বিগুণ হলে পৌঁছায় চার ভাগের এক ভাগ। তবু রেডিও ওইটুকুই শুনে ফেলে।" : "রেডিও প্রায় সোজা চলে। পৃথিবী গোল, তাই দূরের প্লেন আড়ালে পড়ে। ওপরে তোলো।"];
  const chips = step === "charge" ? ["+ আর −", "+ আর +", "− দ্বিগুণ"] : step === "bend" ? ["১০০ V", "২০০ V", "৩০০ V"] : ["এফএম", "পাইলট", "ট্র্যাকার"], set = (q: number) => { setAt(q); setOn(true); };
  return (
    <LabStage subject="physics" make={makeRadio} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, run, set }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{STEPS.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "charge" ? `দূরত্ব: ${bn(at)} সেমি` : step === "bend" ? `চুম্বকের জোর: ${bn(at.toFixed(2))} মিলিটেসলা` : `প্লেনের উচ্চতা: ${bn(at)} কিমি`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(q) => set(+q.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={step === "charge" ? "কোন চার্জ" : step === "bend" ? "কত ভোল্টে ছোড়া ইলেকট্রন" : "কোন বেতার"}>{chips.map((n, i) => <button key={n} aria-pressed={pick === i} onClick={() => { setPick(i); setOn(true); }}>{n}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setOn(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`radio${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
