"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { broken, burn, CRAFT, DAY, ENGINES, FUEL, gain, GASES, HOTS, makePlasma, PAPER, push, shoot, SUNSKIN, YEAR, type Hot } from "@/lib/labs/plasma";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const STEPS: [Hot, string, number, number][] = [["split", "গ্যাস ভাঙো", 6500, 1], ["engine", "আয়ন ইঞ্জিন", 800, 0], ["race", "লম্বা দৌড়", 200, 0]];
const long = (s: number) => (s < DAY ? `${bn(Math.round(s / 60))} মিনিটে` : s < YEAR ? `${bn(Math.round(s / DAY))} দিনে` : `${bn((s / YEAR).toFixed(1))} বছরে`);
export function PlasmaLab() {
  const calm = useQuiet(), [step, setStep] = useState<Hot>("split"), [at, setAt] = useState(6500), [pick, setPick] = useState(1), [on, setOn] = useState<boolean | null>(null);
  const run = on ?? !calm, [low, high, by] = HOTS[step], part = step === "split" ? broken(at, pick) * 100 : 0, v = shoot(at, pick) / 1000, F = push(at, pick), dv = gain(at, pick) / 1000;
  const { cheer, view } = useGoals("plasma", [
    { t: "জেননের অর্ধেক পরমাণু ভাঙো", ok: step === "split" && pick === 1 && part >= 49.5 },
    { t: "৫০ কিমি/সে বেগে আয়ন ছোড়ো", ok: step === "engine" && v >= 49.95 },
    { t: "যানের বেগ ১১ কিমি/সে বাড়াও", ok: step === "race" && dv >= 10.95 },
  ]);
  const [big, small, hint] = step === "split" ? [`${part < 0.1 ? "০" : bn(part < 10 ? part.toFixed(1) : Math.min(99.9, part) > 99.4 ? "১০০" : Math.round(part))}% আয়ন`, at < SUNSKIN ? "তাপ সূর্যের গায়ের চেয়ে কম" : "সূর্যের গায়ের চেয়েও গরম", ["সিজিয়াম তার ইলেকট্রন আলগা করে ধরে রাখে, তাই অল্প তাপেই ভেঙে যায়।", "জোর ধাক্কায় ইলেকট্রন ছিটকে গেলে থাকে আয়ন। দুটোর মিশেলই প্লাজমা।", "হাইড্রোজেন শক্ত করে ধরে। সূর্যের গায়ে তার প্রায় সবটাই তাই গোটা পরমাণু।"][pick]]
    : step === "engine" ? [`${bn(v.toFixed(1))} কিমি/সে`, `ঠেলা ${bn(Math.round(F * 1000))} mN, ${bn((F / PAPER).toFixed(1))}টা কাগজের ওজন`, "একই কারেন্টে হালকা গ্যাস জোরে ছোটে, কিন্তু ঠেলা কম দেয়। তাই জেনন প্রিয়।"]
    : [`${bn(dv.toFixed(1))} কিমি/সে`, `বেগ বাড়ে, জ্বালানি ফুরায় ${long(burn(at, pick))}`, pick ? "ঠেলা কয়েকটা কাগজের ওজনের সমান, কিন্তু চলে বছরের পর বছর।" : `ঠেলা জোর, কিন্তু অল্পেই শেষ। ১১ কিমি/সে পেতে লাগত ${bn(Math.round((CRAFT * (Math.exp(11000 / ENGINES[0].u) - 1)) / 1000))} টন জ্বালানি।`];
  const chips = (step === "split" ? GASES : step === "engine" ? FUEL : ENGINES).map((q) => q.name), set = (q: number) => { setAt(q); setOn(true); };
  return (
    <LabStage subject="physics" make={makePlasma} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, run, set }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{STEPS.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "split" ? `তাপমাত্রা: ${bn(at).replace(/(.{3})$/, ",$1")} কেলভিন` : step === "engine" ? `জালির ভোল্টেজ: ${bn(at)} ভোল্ট` : `জ্বালানি: ${bn(at)} কেজি`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(q) => set(+q.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={step === "split" ? "কোন গ্যাস" : step === "engine" ? "কী ছুড়বে" : "কোন ইঞ্জিন"}>{chips.map((n, i) => <button key={n} aria-pressed={pick === i} onClick={() => { setPick(i); setOn(true); }}>{n}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setOn(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`pla${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
