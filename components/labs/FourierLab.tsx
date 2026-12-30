"use client";
import { useEffect, useRef, useState } from "react";
import { bn } from "@/lib/format";
import { BUZZ, caught, HIDDEN, HIGH, makeFourier, NOISY, series, SPAN, TERMS, TUNE, type Shape, type Way as Tune } from "@/lib/labs/fourier";
import { makeTone } from "@/lib/tone";
import { Range, useGoals, useQuiet } from "../lab-kit";
import { LabStage } from "../LabStage";
import { LabTex } from "../LabTex";

const TUNES: [Tune, string, number][] = [["join", "জোড়ো", 1], ["split", "ভাঙো", SPAN], ["sift", "ছাঁকো", HIGH]];
const FORMS: [Shape, string, string][] = [["square", "চৌকো", "ঢেউ যত বাড়াও, লাফের কাছে ছোট একটা চূড়া তবু থেকেই যায়।"], ["tri", "তিনকোনা", "এ ঢেউয়ে হঠাৎ লাফ নেই, তাই অল্প কয়টা ঢেউয়েই প্রায় মিলে যায়।"], ["saw", "করাত", "করাতের দাঁতেও হঠাৎ লাফ আছে, তাই অনেক ঢেউ লাগে।"]];
export function FourierLab() {
  const calm = useQuiet(), [step, setStep] = useState<Tune>("join"), [at, setAt] = useState(1), [form, setForm] = useState(0), [puzzle, setPuzzle] = useState(0), [seen, setSeen] = useState<number[]>([]), tone = useRef<ReturnType<typeof makeTone> | null>(null);
  const [shape, name, note] = FORMS[form], hidden = HIDDEN[puzzle], got = hidden.filter(([k]) => seen.includes(k)).length, part = caught(shape, at) * 100, has = hidden.find(([k]) => k === at), low = at >= TUNE.length, buzz = at >= BUZZ[0][0];
  const mix = step === "join" ? series(shape, at) : step === "split" ? hidden : NOISY, heard = step === "sift" ? NOISY.filter(([k]) => k <= at) : mix;
  useEffect(() => () => { tone.current?.end(); tone.current = null; }, []);
  useEffect(() => { tone.current?.change(heard); });
  const move = (v: number) => { setAt(v); if (step === "split" && !seen.includes(v)) setSeen([...seen, v]); };
  const { cheer, view } = useGoals("fourier", [
    { t: "চৌকো ঢেউয়ের শক্তির ৯৭% ধরো", ok: step === "join" && shape === "square" && part >= 97 },
    { t: "মেশানো ঢেউয়ের ভেতরে সব লুকানো ঢেউ খোঁজো", ok: step === "split" && got === hidden.length },
    { t: "ঝিঁঝিঁ শব্দ ছেঁকে ফেলো, সুরটা রেখে", ok: step === "sift" && low && !buzz },
  ]);
  const [big, small, field, hint, act] = step === "join" ? [`${bn(at)}টা ঢেউ`, `${name}: শক্তির ${bn((Math.floor(part * 10) / 10).toFixed(1))}% ধরা পড়েছে`, `কয়টা সরল ঢেউ জুড়বে: ${bn(at)}`, note, "অন্য আকার"]
    : step === "split" ? [`${bn(at)} বার কাঁপে`, `${has ? `আছে, জোর ${bn(has[1])}।` : "এখানে নেই, যোগফল ০।"} পেয়েছ ${bn(got)}/${bn(hidden.length)}`, `কোন ঢেউটা খুঁজছ: ${bn(at)}`, "দুই ঢেউ গুণ করে যোগ করো। ভেতরে না থাকলে ০, থাকলে তার জোর বেরোয়।", "আরেকটা"]
    : [buzz ? (at >= 22 ? "ঝিঁঝিঁ আছে" : "একটু কমেছে") : low ? "পরিষ্কার!" : "সুরও বাদ!", at === HIGH ? "সব ঢেউ রাখা আছে" : `${bn(at)} বারের বেশি কাঁপা ঢেউ বাদ`, `কত পর্যন্ত রাখবে: ${bn(at)}`, "শব্দ পরিষ্কার করতে আর গানের ফাইল ছোট করতেও ঢেউ ভাঙা হয়।", "সব রাখো"];
  const next = () => { if (step === "join") setForm((form + 1) % FORMS.length); else if (step === "split") { setPuzzle((puzzle + 1) % HIDDEN.length); setSeen([SPAN]); setAt(SPAN); } else setAt(HIGH); };
  return (
    <LabStage subject="math" make={makeFourier} cheer={cheer} label={`${big}। ${small}`} p={{ step, mix, shape, at, seen, run: !calm, set: move }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{TUNES.map(([k, title, from]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setSeen([SPAN]); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{field}</span><Range min="1" max={step === "join" ? TERMS : step === "split" ? SPAN : HIGH} value={at} onChange={(e) => move(+e.target.value)} /></label>
      <div className="choices"><button className="main" onClick={() => { tone.current ??= makeTone(); tone.current.play(heard); }}>কানে শোনো</button><button onClick={next}>{act}</button></div>
      <div className="eq same wide"><LabTex id={`wave${step}`} /></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
