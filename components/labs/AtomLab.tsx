"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { bound, ELEMENTS, HALF, holds, makeAtom, SHELLS, steady, type Bit } from "@/lib/labs/atom";
import { useGoals } from "../lab-kit";
import { LabStage } from "../LabStage";

/** একটা কণা কমানো-বাড়ানো */
const Step = ({ name, n, add, max }: { name: string; n: number; add: (k: number) => void; max: number }) => (
  <div className="step" role="group" aria-label={name}><span>{name}</span><button aria-label={`${name} কমাও`} disabled={n <= 0} onClick={() => add(-1)}>−</button><b aria-live="polite">{bn(n)}</b><button aria-label={`${name} বাড়াও`} disabled={n >= max} onClick={() => add(1)}>+</button></div>
);
const LIMIT = { p: 20, n: 28, e: 20 };
export function AtomLab() {
  const [a, setA] = useState({ p: 1, n: 0, e: 1 }), el = ELEMENTS[a.p - 1], net = a.p - a.e, calm = steady(a.p, a.n), real = bound(a.p, a.n), half = HALF[`${a.p},${a.n}`];
  const add = (b: Bit, k = 1) => setA((s) => ({ ...s, [b]: Math.max(b === "p" ? 1 : 0, Math.min(LIMIT[b], s[b] + k)) }));
  const jump = (p: number) => setA({ p, n: ELEMENTS[p - 1][3][0], e: p });
  const { cheer, view } = useGoals("atom", [
    { t: "কার্বন-১২ বানাও: তিন রকম কণাই ৬টা করে", ok: a.p === 6 && a.n === 6 && a.e === 6 },
    { t: "সোডিয়াম আয়ন Na⁺ বানাও, লবণে যেটা থাকে", ok: a.p === 11 && a.e === 10 },
    { t: "অক্সিজেনের ভারী আইসোটোপ অক্সিজেন-১৮ বানাও", ok: a.p === 8 && a.n === 10 },
  ]);
  let left = a.e; const shells = SHELLS.map((cap) => { const k = Math.min(cap, left); left -= k; return k; }).filter(Boolean);
  return (
    <LabStage subject="chemistry" make={makeAtom} cheer={cheer} tall label={`${el[1]} পরমাণু: ${bn(a.p)} প্রোটন, ${bn(a.n)} নিউট্রন, ${bn(a.e)} ইলেকট্রন`} p={{ ...a, add: (b) => add(b) }}>
      <div className="read" aria-live="polite"><b className="name">{el[1]}-{bn(a.p + a.n)}</b><span>{calm ? <>পাওয়া যায় {el[2]}</> : !real ? "এমন পরমাণু প্রকৃতিতে হয় না" : half ? `অর্ধায়ু প্রায় ${half}` : "নিজে নিজে ভেঙে যায়"}</span></div>
      <ul className="facts"><li><span>আধান</span><b>{net === 0 ? "নিরপেক্ষ" : `${net > 0 ? "+" : "−"}${bn(Math.abs(net))} ${holds(a.p, a.e) ? "আয়ন" : ", এমন হয় না"}`.replace(" ,", ",")}</b></li><li><span>নিউক্লিয়াস</span><b>{calm ? (a.p === 20 && a.n === 28 ? "প্রায় স্থায়ী" : "স্থায়ী") : real ? "তেজস্ক্রিয়" : "গড়েই ওঠে না"}</b></li><li><span>ইলেকট্রন সাজানো</span><b>{shells.length ? bn(shells.join(", ")) : "নেই"}</b></li></ul>
      <div className="steps"><Step name="প্রোটন" n={a.p} max={LIMIT.p} add={(k) => add("p", k)} /><Step name="নিউট্রন" n={a.n} max={LIMIT.n} add={(k) => add("n", k)} /><Step name="ইলেকট্রন" n={a.e} max={LIMIT.e} add={(k) => add("e", k)} /></div>
      <div className="choices"><button disabled={a.p <= 1} onClick={() => jump(a.p - 1)}>আগের মৌল</button><button disabled={a.p >= 20} onClick={() => jump(a.p + 1)}>পরের মৌল</button></div>
      <p className="hint">{calm ? "প্রোটন বদলালে মৌল বদলায়। নিউট্রন বদলালে আইসোটোপ, ইলেকট্রন বদলালে আয়ন।" : real ? "নিউক্লিয়াসটা তেজস্ক্রিয়। একসময় নিজে থেকেই অন্য মৌলে বদলে যায়, তাই ছবিতে কাঁপছে।" : "প্রোটন আর নিউট্রনের এই জোট এক মুহূর্তও একসঙ্গে থাকতে পারে না।"}</p>
      {view}
      <p className="hint">নিচের থালা থেকে কণা টেনে পরমাণুতে ছাড়ো। এটা সহজ ছবি: আসল নিউক্লিয়াস অনেক ছোট, আর ইলেকট্রন গ্রহের মতো গোল পথে ঘোরে না।</p>
    </LabStage>
  );
}
