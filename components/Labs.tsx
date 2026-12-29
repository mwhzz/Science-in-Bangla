"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { bn } from "@/lib/format";
import { bound, ELEMENTS, HALF, holds, makeAtom, SHELLS, steady, type Bit } from "@/lib/labs/atom";
import { FIELD, makeCannon, near2, reach } from "@/lib/labs/cannon";
import { CALM, makeForest, type ForestP, type Wood } from "@/lib/labs/forest";
import { gcd, makeFraction } from "@/lib/labs/fraction";
import { cross, isTall, makeGenes } from "@/lib/labs/genes";
import { makePendulum, period, PLACES } from "@/lib/labs/pendulum";
import { dropPh, makePh, phColor, THINGS } from "@/lib/labs/ph";
import { END, far, makeRocket, pull, speed, sum, V0, type Step as Leg } from "@/lib/labs/rocket";
import { makeWheel } from "@/lib/labs/wheel";
import { LABS, subjectOf, type LabId } from "@/lib/site";
import { actions, useReady, useStore } from "@/lib/store";
import { Icon } from "./Icon";
import { LabStage } from "./LabStage";
import { LabTex } from "./LabTex";
import { SceneCanvas } from "./SceneCanvas";

/** চ্যালেঞ্জ: শর্তটা একটু সময় টিকলে তবেই পূরণ ধরা হয়, যাতে স্লাইডার টেনে পার হলেই না হয়ে যায় */
function useGoals(id: LabId, list: { t: string; ok: boolean }[]) {
  const { goals } = useStore(), [cheer, setCheer] = useState(0);
  const met = list.map((g) => (g.ok ? "1" : "0")).join(""), done = list.map((_, i) => goals.includes(`${id}/${i}`)), had = done.map((d) => (d ? "1" : "0")).join("");
  useEffect(() => {
    const fresh = [...met].flatMap((m, i) => (m === "1" && had[i] !== "1" ? [i] : [])); if (!fresh.length) return;
    const wait = setTimeout(() => { fresh.forEach((i) => actions.goal(`${id}/${i}`)); setCheer((n) => n + 1); }, 550);
    return () => clearTimeout(wait);
  }, [id, met, had]);
  const n = done.filter(Boolean).length;
  const view = (
    <div className="goals"><p><b>চ্যালেঞ্জ</b><span aria-live="polite">{n === list.length ? "সব শেষ, দারুণ!" : `${bn(n)}/${bn(list.length)}`}</span></p>
      <ul>{list.map((g, i) => <li key={g.t} data-done={done[i] || undefined}><i><Icon name="check" /></i><span>{g.t}{done[i] && <span className="sr"> (শেষ)</span>}</span></li>)}</ul>
    </div>
  );
  return { cheer, view };
}

/** ভরাট দাগসহ স্লাইডার */
const Range = (p: { min: string; max: string | number; step?: string; value: number; onChange: React.ChangeEventHandler<HTMLInputElement> }) => <input type="range" {...p} style={{ "--v": `${((p.value - +p.min) / (+p.max - +p.min)) * 100}%` } as React.CSSProperties} />;

const INDEX = [...THINGS.keys()];
function PhLab() {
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

const quiet = () => matchMedia("(prefers-reduced-motion: reduce)");
const useQuiet = () => useSyncExternalStore((f) => { const m = quiet(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, () => quiet().matches, () => false);
function PendulumLab() {
  const calm = useQuiet();
  const [L, setL] = useState(60), [place, setPlace] = useState(0), [go, setGo] = useState<boolean | null>(null), [force, setForce] = useState(false), [m, setM] = useState<{ T: number; amp: number } | null>(null);
  const run = go ?? !calm, T = period(L, PLACES[place].g), deg = m ? Math.round((m.amp * 180) / Math.PI) : 0;
  const { cheer, view } = useGoals("pendulum", [
    { t: "পৃথিবীতে এমন দোলক বানাও যেটার দোলনকাল ২ সেকেন্ড", ok: place === 0 && Math.abs(T - 2) < 0.03 },
    { t: "চাঁদে দোলনকাল ৫ সেকেন্ডের বেশি করো", ok: place === 2 && T > 5 },
    { t: "বলটা ৬০°-এর বেশি টেনে ছাড়ো, সূত্রের সঙ্গে মাপা সময় মেলাও", ok: !!m && deg >= 60 },
  ]);
  return (
    <LabStage subject="physics" make={makePendulum} cheer={cheer} label={`${PLACES[place].at} ${bn(L)} সেমি সুতার দোলক, দোলনকাল ${bn(T.toFixed(2))} সেকেন্ড`}
      p={{ L, place, run, force, release: () => setGo(true), report: (t, amp) => setM((old) => (t === null ? null : old && Math.abs(old.T - t) < 0.004 ? old : { T: t, amp })) }}>
      <div className="read" aria-live="polite"><b>{bn(T.toFixed(2))} সে.</b><span>সূত্রে দোলনকাল</span></div>
      <div className="pair"><div className="eq"><LabTex id="pendulum" /></div><p><b>{m ? `${bn(m.T.toFixed(2))} সে.` : run ? "মাপছি…" : "থেমে আছে"}</b><span>মেপে পাওয়া</span></p></div>
      <label className="field">সুতার দৈর্ঘ্য: {bn(L)} সেমি<Range min="25" max="200" step="5" value={L} onChange={(e) => setL(+e.target.value)} /></label>
      <div className="choices" role="group" aria-label="কোথায়">{PLACES.map((x, i) => <button key={x.n} aria-pressed={i === place} onClick={() => setPlace(i)}>{x.n}</button>)}</div>
      <div className="choices"><button onClick={() => setGo(!run)}>{run ? "থামাও" : "চালাও"}</button><button aria-pressed={force} onClick={() => setForce(!force)}>বল ও বেগ</button><button onClick={() => { setL(50); setPlace(0); }}>৫০ সেমি</button><button onClick={() => { setL(200); setPlace(0); }}>২০০ সেমি</button></div>
      {view}
      <p className="hint">{deg >= 40 ? "দোলা বড় হলে মাপা সময় সূত্রের চেয়ে বেশি আসে। সূত্রটা ছোট কোণের জন্য।" : "কমলা বলটা ধরে টানো, তারপর ছেড়ে দাও।"}</p>
    </LabStage>
  );
}

const Frac = ({ n, d }: { n: number | string; d: number | string }) => <span className="fr"><span>{bn(n)}</span><span className="sr">/</span><span>{bn(d)}</span></span>;
const upto = (n: number) => Array.from({ length: n }, (_, i) => i);
function FractionLab() {
  const [d, setD] = useState(8), [on, setOn] = useState<number[]>([0, 1, 2]), [moved, setMoved] = useState(false);
  const n = on.length, g = gcd(n, d) || 1, put = (dd: number, list: number[]) => { setD(dd); setOn(list); setMoved(true); };
  const { cheer, view } = useGoals("fraction", [
    { t: "পিৎজার ২৫% নাও", ok: moved && n * 4 === d },
    { t: "৪-এর বেশি টুকরো করে ঠিক অর্ধেক নাও", ok: moved && d > 4 && n * 2 === d },
    { t: "১২ টুকরো থেকে ২/৩-এর সমান ভাগ নাও", ok: d === 12 && n === 8 },
  ]);
  return (
    <LabStage subject="math" make={makeFraction} cheer={cheer} label={`${bn(d)} টুকরো পিৎজা, তার ${bn(n)} টুকরো নেওয়া`} p={{ d, on, flip: (k) => put(d, on.includes(k) ? on.filter((x) => x !== k) : [...on, k]) }}>
      <div className="read" aria-live="polite"><b><Frac n={n} d={d} /></b><span>{n === 0 ? "এখনো কিছু নাওনি" : n === d ? "পুরো পিৎজা!" : <>শতকরা {(n * 100) % d ? "প্রায় " : ""}{bn(Math.round((n / d) * 100))} ভাগ{g > 1 && <>, মানে <Frac n={n / g} d={d / g} /></>}</>}</span></div>
      <label className="field">মোট কত টুকরো: {bn(d)}<Range min="2" max="12" value={d} onChange={(e) => { const v = +e.target.value; put(v, on.filter((k) => k < v)); }} /></label>
      <label className="field">কত টুকরো নেবে: {bn(n)}<Range min="0" max={d} value={n} onChange={(e) => put(d, upto(+e.target.value))} /></label>
      <div className="choices"><button onClick={() => put(4, upto(2))}>২/৪ বানাও</button><button onClick={() => put(8, upto(4))}>৪/৮ বানাও</button><button onClick={() => put(d, [])}>মুছে দাও</button></div>
      {view}
      <p className="hint">পিৎজার টুকরোয় চাপ দিয়েও নেওয়া যায়। নিচের দুই বার সমান লম্বা মানে ভাগ দুটো সমান।</p>
    </LabStage>
  );
}

const seeds = (a: string, b: string) => { const kids = cross(a, b); return Array.from({ length: 100 }, () => kids[Math.floor(Math.random() * 4)]); };
function GenesLab() {
  const [a, setA] = useState("TT"), [b, setB] = useState("tt"), [garden, setGarden] = useState<string[] | null>(null), [sum, setSum] = useState({ all: 0, tall: 0 }), [turn, setTurn] = useState(0);
  const tall = cross(a, b).filter(isTall).length;
  const plant = () => { const list = seeds(a, b); setGarden(list); setTurn(turn + 1); setSum({ all: sum.all + 100, tall: sum.tall + list.filter(isTall).length }); };
  const { cheer, view } = useGoals("genes", [
    { t: "দুই লম্বা গাছ থেকে খাটো সন্তান বের করো", ok: isTall(a) && isTall(b) && tall < 4 },
    { t: "অর্ধেক লম্বা, অর্ধেক খাটো হবে এমন জোড়া খোঁজো", ok: tall === 2 },
    { t: "একই জোড়া থেকে ৫০০ বীজ লাগাও, হিসাবের কাছে আসে কি না দেখো", ok: sum.all >= 500 },
  ]);
  const pick = (label: string, v: string, set: (s: string) => void) => (
    <div><p className="cap">{label}</p><div className="choices" role="group" aria-label={label}>{["TT", "Tt", "tt"].map((x) => <button key={x} aria-pressed={v === x} onClick={() => { if (x === v) return; set(x); setGarden(null); setSum({ all: 0, tall: 0 }); }}>{x}</button>)}</div></div>
  );
  return (
    <LabStage subject="biology" make={makeGenes} cheer={cheer} label={garden ? `১০০ গাছের বাগান, ${bn(garden.filter(isTall).length)}টা লম্বা` : `${a} আর ${b} গাছের চার রকম সন্তান, ${bn(tall)}টা লম্বা`} p={{ a, b, garden, planted: turn }}>
      <div className="read" aria-live="polite"><b>{bn(tall * 25)}%</b><span>লম্বা হওয়ার সম্ভাবনা</span></div>
      <div className="two">{pick("প্রথম গাছ (পাশে)", a, setA)}{pick("দ্বিতীয় গাছ (ওপরে)", b, setB)}</div>
      <div className="choices"><button className="main" onClick={plant}>{garden ? "আরও ১০০ বীজ লাগাও" : "১০০ বীজ লাগাও"}</button>{garden && <button onClick={() => setGarden(null)}>ছকে ফেরো</button>}</div>
      {view}
      <p className="hint" aria-live="polite">{sum.all > 0 ? <>মোট {bn(sum.all)} গাছে লম্বা {bn(sum.tall)}টা, মানে {bn(((sum.tall / sum.all) * 100).toFixed(1))}%। যত বেশি বীজ, হিসাবের তত কাছে।</> : "T (লম্বা) প্রকট, t (খাটো) প্রচ্ছন্ন। একটা T থাকলেই গাছ লম্বা হয়।"}</p>
    </LabStage>
  );
}

/** একটা কণা কমানো-বাড়ানো */
const Step = ({ name, n, add, max }: { name: string; n: number; add: (k: number) => void; max: number }) => (
  <div className="step" role="group" aria-label={name}><span>{name}</span><button aria-label={`${name} কমাও`} disabled={n <= 0} onClick={() => add(-1)}>−</button><b aria-live="polite">{bn(n)}</b><button aria-label={`${name} বাড়াও`} disabled={n >= max} onClick={() => add(1)}>+</button></div>
);
const LIMIT = { p: 20, n: 28, e: 20 };
function AtomLab() {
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
      <p className="hint">{calm ? "প্রোটন বদলালে মৌল বদলায়। নিউট্রন বদলালে আইসোটোপ, ইলেকট্রন বদলালে আয়ন।" : real ? "নিউক্লিয়াসটা তেজস্ক্রিয়। কণা ছেড়ে একসময় অন্য মৌলে বদলে যায়, তাই কাঁপছে।" : "প্রোটন আর নিউট্রনের এই জোট এক মুহূর্তও একসঙ্গে থাকতে পারে না।"}</p>
      {view}
      <p className="hint">নিচের থালা থেকে কণা টেনে পরমাণুতে ছাড়ো। এটা সহজ ছবি: আসল নিউক্লিয়াস অনেক ছোট, আর ইলেকট্রন গ্রহের মতো গোল পথে ঘোরে না।</p>
    </LabStage>
  );
}

const SPOTS = [0.42, 0.62, 0.34, 0.72, 0.52, 0.78];
function CannonLab() {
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

/** চেনা কোণে ঠিকঠাক মান, না হলে দশমিকে */
const Exact = ({ v }: { v: number }) => {
  const a = Math.abs(v), s = v < -0.001 ? "−" : "", is = (k: number) => Math.abs(a - k) < 0.0002;
  return <>{is(0) ? "০" : is(1) ? `${s}১` : is(0.5) ? <>{s}<Frac n={1} d={2} /></> : is(Math.SQRT1_2) ? <>{s}<Frac n={1} d="√2" /></> : is(Math.sqrt(3) / 2) ? <>{s}<Frac n="√3" d={2} /></> : `${s}${bn(a.toFixed(3))}`}</>;
};
function WheelLab() {
  const calm = useQuiet(), [deg, setDeg] = useState(52), [go, setGo] = useState<boolean | null>(null), [half, setHalf] = useState<number[]>([]);
  const run = go ?? !calm, a = (deg * Math.PI) / 180, still = (d: number) => { setGo(false); setDeg(d); };
  useEffect(() => { if (run || (deg !== 30 && deg !== 150)) return; const w = setTimeout(() => setHalf((o) => (o.includes(deg) ? o : [...o, deg])), 400); return () => clearTimeout(w); }, [run, deg]);
  const { cheer, view } = useGoals("wheel", [
    { t: "sin θ = ১/২ হয় এমন দুটো কোণই খুঁজে বের করো", ok: half.length > 1 }, { t: "এমন জায়গায় থামাও যেখানে sin θ আর cos θ সমান", ok: !run && (deg === 45 || deg === 225) }, { t: "cos θ-কে সবচেয়ে ছোট করো", ok: !run && deg === 180 },
  ]);
  return (
    <LabStage subject="math" make={makeWheel} cheer={cheer} label={`একক বৃত্তে ${bn(deg)} ডিগ্রি কোণ, sin ${bn(Math.sin(a).toFixed(2))}, cos ${bn(Math.cos(a).toFixed(2))}`} p={{ deg, run, turn: setDeg, hold: () => setGo(false) }}>
      <div className="read"><b>{bn(deg)}°</b><span>চাকার কোণ θ</span></div>
      <ul className="facts duo"><li><span>sin θ, উচ্চতা</span><b><Exact v={Math.sin(a)} /></b></li><li><span>cos θ, পাশে সরা</span><b><Exact v={Math.cos(a)} /></b></li></ul>
      <label className="field">কোণ ঘোরাও<Range min="0" max="360" value={deg} onChange={(e) => still(+e.target.value)} /></label>
      <div className="choices">{[30, 45, 60, 90].map((d) => <button key={d} aria-pressed={!run && deg === d} onClick={() => still(d)}>{bn(d)}°</button>)}</div>
      <div className="pair choices"><button className="main" onClick={() => setGo(!run)}>{run ? "থামাও" : "ঘোরাও"}</button><div className="eq"><LabTex id="wheel" /></div></div>
      {view}
      <p className="hint">চাকার ওপরের বিন্দুটা ধরে ঘোরাও। বিন্দুর উচ্চতাই ডানে ঢেউ হয়ে আঁকা হচ্ছে।</p>
    </LabStage>
  );
}

const STEPS: [Leg, string][] = [["flat", "সমান বেগ"], ["far", "বেগ বদলায়"], ["rate", "এই মুহূর্ত"]];
/** তিন ধাপ, প্রতি ধাপে একটাই স্লাইডার আর একটাই কথা */
function RocketLab() {
  const calm = useQuiet(), [now, setNow] = useState(0), [go, setGo] = useState<boolean | null>(null), [step, setStep] = useState<Leg>("flat"), [n, setN] = useState(1);
  // যে নড়াচড়া কম চায় তার জন্য শুরুতেই একটা থামা ছবি
  const run = go ?? !calm, t = go === null && calm ? 90 : now, still = (v: number) => { setGo(false); setNow(v); };
  const s = far(step, t) / 1000, guess = sum(step, t, n) / 1000, off = s > 0.01 ? Math.max(0, guess / s - 1) * 100 : 0, a = pull(t);
  const { cheer, view } = useGoals("rocket", [
    { t: "রকেটকে ৫০ কিমি ওপরে থামাও", ok: step === "flat" && !run && Math.abs(s - 50) <= 1 },
    { t: "টুকরো বাড়িয়ে ভুল ৫%-এর নিচে নামাও", ok: step === "far" && t === END && off < 5 },
    { t: "ত্বরণ ঠিক ৩০ হয় কখন, খুঁজে বের করো", ok: step === "rate" && !run && Math.abs(a - 30) <= 0.6 },
  ]);
  const [big, small, hint] = step === "flat" ? [`${bn(s.toFixed(1))} কিমি`, `সেকেন্ডে ${bn(V0)} মিটার বেগে ${bn(t)} সেকেন্ড`, "বেগ বদলায় না, তাই একটা আয়তক্ষেত্রই পুরো দূরত্ব।"]
    : step === "far" ? [`${bn(guess.toFixed(1))} কিমি`, `আসলে ${bn(s.toFixed(1))} কিমি, ভুল ${bn(off.toFixed(off < 9.95 ? 1 : 0))}%`, "বেগুনি অংশটুকু ভুল। টুকরো যত ছোট, ভুল তত কম। বাতাসের বাধা ধরা হয়নি।"]
    : [`${bn(a.toFixed(1))} মি/সে²`, `${bn(t)} সেকেন্ডের মাথায় ত্বরণ`, "নীল দাগ যত খাড়া, ত্বরণ তত বেশি। জ্বালানি পুড়ে রকেট হালকা হয় বলে ত্বরণ বাড়ে।"];
  return (
    <LabStage subject="math" make={makeRocket} cheer={cheer} label={`রকেট ${bn(t)} সেকেন্ডে ${bn(s.toFixed(1))} কিলোমিটার ওপরে, বেগ সেকেন্ডে ${bn(Math.round(speed(step, t)))} মিটার`} p={{ t, run, step, n, tell: setNow, hold: () => setGo(false), end: () => setGo(false) }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{STEPS.map(([k, name]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setN(1); setNow(calm ? (k === "far" ? END : 60) : 0); setGo(!calm); }}>{name}</button>)}</div>
      <div className="read"><b>{big}</b><span>{small}</span></div>
      {step === "far" ? <label className="field"><span>সময়কে {bn(n)} টুকরো করো</span><Range min="1" max="60" value={n} onChange={(e) => { setN(+e.target.value); still(END); }} /></label>
        : <label className="field"><span>সময়: {bn(t)} সেকেন্ড</span><Range min="0" max={END} value={t} onChange={(e) => still(+e.target.value)} /></label>}
      <div className="pair choices"><button className="main" onClick={() => { if (!run && t >= END) setNow(0); setGo(!run); }}>{run ? "থামাও" : "উড়াও"}</button><div className="eq same"><LabTex id={step} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}

function ForestLab() {
  const [poke, setPoke] = useState<ForestP["poke"]>({ id: 0 }), [run, setRun] = useState(true), [w, setW] = useState<Wood>(CALM), [month, setMonth] = useState(0), [won, setWon] = useState([false, false, false]);
  const shock = useRef<{ kind: string; low: boolean } | null>(null);
  const hit = (kind: string, p: Omit<ForestP["poke"], "id">) => { shock.current = { kind, low: false }; setPoke({ id: poke.id + 1, ...p }); setRun(true); };
  const tell = (q: Wood, m: number) => {
    setW(q); setMonth(m); const s = shock.current; if (!s) return; const off = Math.max(Math.abs(q.g / CALM.g - 1), Math.abs(q.d / CALM.d - 1), Math.abs(q.k / CALM.k - 1)); if (off > 0.25) s.low = true;
    const now = [q.k === 0 && q.g < 0.2, s.kind === "dry" && q.k > 0 && q.k < 4, s.low && off < 0.12 && s.kind !== "reset"]; setWon((o) => (now.some((x, i) => x && !o[i]) ? o.map((x, i) => x || now[i]) : o));
  };
  const say = w.k === 0 && w.d > 30 ? "বাঘ নেই, তাই হরিণ বেড়ে ঘাস শেষ করছে" : w.d === 0 ? "হরিণ শেষ, তাই বাঘেরও খাবার নেই" : w.dry > 0 ? "খরা চলছে, ঘাস গজাচ্ছে না" : w.d > 32 ? "হরিণ বেশি, ঘাসে টান পড়বে" : w.d < 15 ? "হরিণ কম, বাঘ না খেয়ে থাকবে" : w.g < 0.42 ? "ঘাস কম, এবার হরিণ কমবে" : w.k === 0 ? "বনে কোনো বাঘ নেই" : "বন ভারসাম্যে আছে";
  const { cheer, view } = useGoals("forest", [
    { t: "সব বাঘ সরাও, দেখো ঘাসের কী হয়", ok: won[0] }, { t: "খরা নামাও, বাঘ ঘাস খায় না তবু কমে কেন দেখো", ok: won[1] }, { t: "একটা ধাক্কা দাও, বন নিজে আগের অবস্থায় ফেরে কি না দেখো", ok: won[2] },
  ]);
  return (
    <LabStage subject="biology" make={makeForest} cheer={cheer} label={`বন: ঘাস ${bn(Math.round(w.g * 100))} শতাংশ, হরিণ ${bn(Math.round(w.d))}টা, বাঘ ${bn(Math.round(w.k))}টা`} p={{ poke, run, tell }}>
      <div className="read"><b>{bn(Math.floor(month))} বছর</b><span aria-live="polite">{say}</span></div>
      <div><p className="cap">এবার বনে কিছু একটা বদলাও</p>
        <div className="choices"><button onClick={() => hit("tiger", { k: -99 })} disabled={w.k === 0}>সব বাঘ সরাও</button><button onClick={() => hit("dry", { dry: 6 })}>৬ বছর খরা</button><button onClick={() => hit("deer", { d: 20 })} disabled={w.d > 80}>+২০ হরিণ</button><button onClick={() => hit("add", { k: 4 })} disabled={w.k > 15}>+৪ বাঘ</button></div></div>
      <div className="choices"><button className="main" onClick={() => setRun(!run)}>{run ? "সময় থামাও" : "সময় চালাও"}</button><button onClick={() => hit("reset", { reset: true })}>নতুন বন</button></div>
      {view}
      <p className="hint">এটা সহজ করা একটা মডেল। আসলে একটা বাঘ টিকতে কয়েকশো হরিণের মতো শিকার লাগে। এখানে সংখ্যা কম রাখা হয়েছে সম্পর্কটা বোঝাতে।</p>
    </LabStage>
  );
}

const MAP: Record<LabId, () => React.ReactElement> = { ph: PhLab, pendulum: PendulumLab, fraction: FractionLab, genes: GenesLab, atom: AtomLab, cannon: CannonLab, wheel: WheelLab, rocket: RocketLab, forest: ForestLab };
export function Lab({ id }: { id: LabId }) {
  const C = MAP[id];
  return <C />;
}
export function LabPlayground({ first = "ph" }: { first?: LabId }) {
  const [id, setId] = useState<LabId>(first), { goals } = useStore(), ready = useReady(), strip = useRef<HTMLDivElement>(null);
  // ফোনে সারিটা পাশে গড়ায়, তাই খোলা ল্যাবের কার্ডটা মাঝখানে এনে রাখে
  useEffect(() => { const row = strip.current, on = row?.querySelector<HTMLElement>("[aria-pressed=true]"); if (row && on) row.scrollTo({ left: on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2, behavior: "smooth" }); }, [id]);
  return (
    <>
      <div className="labtabs" ref={strip} role="group" aria-label="ল্যাব বাছাই">
        {LABS.map((l) => { const n = ready ? goals.filter((g) => g.startsWith(l.id + "/")).length : 0;
          return <button key={l.id} className={`labtab s-${l.subject}`} aria-pressed={l.id === id} onClick={() => setId(l.id)}><span className={`hero-bg bg-${l.subject}`} data-now /><SceneCanvas scene={`lab-${l.id}`} calm /><span className="hero-art" /><span className="sr">{subjectOf(l.subject).name}: </span><strong>{l.name}</strong><span className="stars">{[0, 1, 2].map((k) => <i key={k} data-on={k < n || undefined} />)}<span className="sr">৩টার মধ্যে {bn(n)}টা চ্যালেঞ্জ শেষ</span></span></button>; })}
      </div>
      <Lab key={id} id={id} />
    </>
  );
}
/** ল্যাবের পাতা: ঠিকানায় ?lab=ph থাকলে সেই ল্যাবটাই আগে খোলে */
export function LabsPage() {
  const want = useSearchParams().get("lab");
  const id = LABS.find((l) => l.id === want)?.id ?? "pendulum";
  return <LabPlayground key={id} first={id} />;
}
