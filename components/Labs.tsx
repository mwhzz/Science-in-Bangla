"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { bn } from "@/lib/format";
import { bound, ELEMENTS, HALF, holds, makeAtom, SHELLS, steady, type Bit } from "@/lib/labs/atom";
import { FIELD, makeCannon, near2, reach } from "@/lib/labs/cannon";
import { best, makeBox, MOST, SHEETS, volume } from "@/lib/labs/box";
import { apart, ISLES, LOST, makeCoord, minus, TOWERS, type Leg as Way, type Spot } from "@/lib/labs/coord";
import { CALM, makeForest, type ForestP, type Wood } from "@/lib/labs/forest";
import { alias, BITS, heard as heardSignal, makeSignal, FAST, RATES, WIDE, wrong, type Job } from "@/lib/labs/signal";
import { back, bend, HIGHEST, least, limit, makeLight, MATS, travel, type Trip } from "@/lib/labs/light";
import { makeGas, SPANS, state as gasState, type Heat } from "@/lib/labs/gas";
import { LIMITS, mach, makeDoppler, SIREN, type Ear, type Ride } from "@/lib/labs/doppler";
import { BRIGHT, drag as brakeOf, makeMagnet, METALS, passing, RANGE as SHAKES, TURNS, type Make, type Volt } from "@/lib/labs/magnet";
import { gamma, HEIGHTS, makeClock, REACHES, STARS, survive, trip, type Trek } from "@/lib/labs/clock";
import { COW, DIALS, goal as pathAt, halt, makeMotion, PATHS, ROADS, STARTS, travel as gone, turn, type Drive, type Look } from "@/lib/labs/motion";
import { BUMPS, BEDS, CRACK, crash, CRATES, land, makeForce, shove, SPANS as PUSH, type Blow } from "@/lib/labs/force";
import { DIAL, G as DOWN, lift as liftOf, LOADS, leave, makeFlight, PLANES, ratio, SPEEDS, STALL, takeoff, type Fly } from "@/lib/labs/flight";
import { blend, carnot, DIALS as WARMTH, makeHeat, SINKS, STUFF, type Warm } from "@/lib/labs/heat";
import { BREATH, AWAY, cargo, ESCAPE, FUELS, G as FALLING, gain, LOST as WASTE, makeThrust, MASS, NEED, push as thrustOf, PUSHES, recoil, TOOLS, type Shove } from "@/lib/labs/thrust";
import { AIR as SKY, CAR, gauge, makeFluid, RATES as INLET, REACH as DEPTHS, rush, SEAS, shrink, STROKE, TIMES, under, type Flow } from "@/lib/labs/fluid";
import { FOLKS, GUSTS, kick, makeAir, PACE, resist, SAFE, settle, SHAPES, type Gust } from "@/lib/labs/air";
import { BUZZ, caught, HIDDEN, HIGH, makeFourier, NOISY, series, SPAN, TERMS, TUNE, type Shape, type Way as Tune } from "@/lib/labs/fourier";
import { gcd, makeFraction } from "@/lib/labs/fraction";
import { makeGalton } from "@/lib/labs/galton";
import { cross, isTall, makeGenes } from "@/lib/labs/genes";
import { det, makeMatrix, type Mat } from "@/lib/labs/matrix";
import { makeNewton, next, right } from "@/lib/labs/newton";
import { high, makeHill, signed, slopeX, slopeY, type Way as Cut } from "@/lib/labs/partial";
import { makePendulum, period, PLACES } from "@/lib/labs/pendulum";
import { dropPh, makePh, phColor, THINGS } from "@/lib/labs/ph";
import { END, far, makeRocket, pull, speed, sum, V0, type Step as Leg } from "@/lib/labs/rocket";
import { BEST, makeSatellite, type Tell } from "@/lib/labs/satellite";
import { makeScale, SUMS } from "@/lib/labs/scale";
import { fall, LAST, makeTea, ROOM, temp, type Cup } from "@/lib/labs/tea";
import { makeWheel } from "@/lib/labs/wheel";
import { LABS, SUBJECTS, type LabId } from "@/lib/site";
import { actions, useReady, useStore } from "@/lib/store";
import { makeSiren, makeTone } from "@/lib/tone";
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
const Range = (p: { min: string; max: string | number; step?: string; value: number; disabled?: boolean; onChange: React.ChangeEventHandler<HTMLInputElement> }) => <input type="range" {...p} style={{ "--v": `${((p.value - +p.min) / (+p.max - +p.min)) * 100}%` } as React.CSSProperties} />;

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
      <p className="hint">{calm ? "প্রোটন বদলালে মৌল বদলায়। নিউট্রন বদলালে আইসোটোপ, ইলেকট্রন বদলালে আয়ন।" : real ? "নিউক্লিয়াসটা তেজস্ক্রিয়। একসময় নিজে থেকেই অন্য মৌলে বদলে যায়, তাই ছবিতে কাঁপছে।" : "প্রোটন আর নিউট্রনের এই জোট এক মুহূর্তও একসঙ্গে থাকতে পারে না।"}</p>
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

const WAYS: [Way, string, Spot][] = [["place", "অবস্থান", [3, -2]], ["dist", "দূরত্ব", [1, 1]], ["find", "খোঁজো", [0, 0]]];
/** কোন দিকে কত ঘর: "ডানে ৩, নিচে ২" */
const heading = (x: number, y: number) => [x && `${x > 0 ? "ডানে" : "বাঁয়ে"} ${bn(Math.abs(x))}`, y && `${y > 0 ? "ওপরে" : "নিচে"} ${bn(Math.abs(y))}`].filter(Boolean).join(", ");
function CoordLab() {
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
const CUTS: [Cut, string, Spot][] = [["x", "শুধু x", [-3, -2]], ["y", "শুধু y", [0, -4]], ["top", "চূড়া", [-2, 1]]];
/** আটকানো চলকের মানগুলো (y, আর x): প্রতিটাতেই ঢাল শূন্য হয় এমন একটা পূর্ণ ঘর আছে */
const HELD_Y = [-2, 0, 2, -4], HELD_X = [0, -2, 4, 2], after = (list: number[], v: number) => list[(list.indexOf(v) + 1) % list.length];
function PartialLab() {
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
const TUNES: [Tune, string, number][] = [["join", "জোড়ো", 1], ["split", "ভাঙো", SPAN], ["sift", "ছাঁকো", HIGH]];
const FORMS: [Shape, string, string][] = [["square", "চৌকো", "ঢেউ যত বাড়াও, লাফের কাছে ছোট একটা চূড়া তবু থেকেই যায়।"], ["tri", "তিনকোনা", "এ ঢেউয়ে হঠাৎ লাফ নেই, তাই অল্প কয়টা ঢেউয়েই প্রায় মিলে যায়।"], ["saw", "করাত", "করাতের দাঁতেও হঠাৎ লাফ আছে, তাই অনেক ঢেউ লাগে।"]];
function FourierLab() {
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
const JOBS: [Job, string, number][] = [["sample", "মাপো", 9], ["level", "ধাপে বসাও", 1], ["smooth", "মসৃণ করো", 1]];
function SignalLab() {
  const calm = useQuiet(), [step, setStep] = useState<Job>("sample"), [at, setAt] = useState(9), [which, setWhich] = useState(0), [noise, setNoise] = useState(0), tone = useRef<ReturnType<typeof makeTone> | null>(null);
  const f = RATES[which], seen = Math.abs(alias(f, at)), caughtIt = at > 2 * f, off = 100 / 2 ** at, now = wrong(noise, at), start = wrong(noise, 1).all, clean = now.all < start / 2, pct = (v: number) => bn(Math.round(v * 100)), wave = { step, at, f, noise };
  useEffect(() => () => { tone.current?.end(); tone.current = null; }, []);
  useEffect(() => { tone.current?.change(heardSignal(wave)); });
  const { cheer, view } = useGoals("signal", [
    { t: "সবচেয়ে কম মাপে আসল ঢেউটা ধরো", ok: step === "sample" && at === 2 * f + 1 },
    { t: "ধাপের ভুল ১% এর নিচে নামাও", ok: step === "level" && off < 1 },
    { t: "গড় নিয়ে ভুল অর্ধেকের কম করো", ok: step === "smooth" && clean },
  ]);
  const [big, small, field, hint, act] = step === "sample" ? [caughtIt ? "ধরা পড়েছে!" : seen ? "নকল ঢেউ!" : "ঢেউ উধাও!", caughtIt ? `আসল ঢেউ ${bn(f)} বার কাঁপে, দেখাও যাচ্ছে তাই` : seen ? `আসলে কাঁপে ${bn(f)} বার, দেখাচ্ছে ${bn(seen)} বার` : `${bn(at)} বার মেপে সব মাপই ০`, `সেকেন্ডে কয়বার মাপবে: ${bn(at)}`, "সিনেমায় গাড়ির চাকা উল্টো ঘুরছে মনে হয় ঠিক এই নকল ঢেউয়ের কারণে।", "অন্য ঢেউ"]
    : step === "level" ? [`${bn(at)} বিট`, `${bn(2 ** at)}টা ধাপ, ভুল সর্বোচ্চ ${bn(+off.toFixed(2))}%`, `কত বিটে লিখবে: ${bn(at)}`, "প্রতি বিটে ধাপ দ্বিগুণ, ভুল অর্ধেক। গানের সিডিতে থাকে ১৬ বিট।", "১ বিটে ফেরো"]
    : [clean ? "বেশ পরিষ্কার!" : at > 1 && now.lost > now.all / 2 ? "ঢেউও মুছছে!" : "গোলমেলে!", `ভুল ছিল ${pct(start)}%, এখন ${pct(now.all)}%`, `পাশাপাশি কয়টার গড়: ${bn(at)}`, "জানালা সরিয়ে সরিয়ে এই গড় নেওয়ার নাম কনভোলিউশন।", "অন্য গোলমাল"];
  const next = () => { if (step === "sample") { const k = (which + 1) % RATES.length; setWhich(k); setAt(RATES[k] + 2); } else if (step === "level") setAt(1); else setNoise((noise + 1) % 3); };
  return (
    <LabStage subject="math" make={makeSignal} cheer={cheer} label={`${big} ${small}`} p={{ ...wave, run: !calm }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{JOBS.map(([k, title, from]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(k === "sample" ? f + 2 : from); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{field}</span><Range min={step === "sample" ? "3" : "1"} max={step === "sample" ? FAST : step === "level" ? BITS : WIDE} step={step === "smooth" ? "2" : "1"} value={at} onChange={(e) => setAt(+e.target.value)} /></label>
      <div className="choices"><button className="main" onClick={() => { tone.current ??= makeTone(150); tone.current.play(heardSignal(wave)); }}>কানে শোনো</button><button onClick={next}>{act}</button></div>
      <div className="eq same wide"><LabTex id={`sig${step}`} /></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
const TRIPS: [Trip, string, number][] = [["in", "ঢোকাও", 45], ["out", "বের করো", 20], ["pipe", "ফাইবার", 22]];
const SPEED = ["২.২৫", "২", "১.২৪"];
function LightLab() {
  const calm = useQuiet(), [step, setStep] = useState<Trip>("in"), [mat, setMat] = useState(0), [deg, setDeg] = useState(45);
  const { n, name } = MATS[mat], edge = limit(n), stuck = deg > edge, one = (v: number) => bn(+v.toFixed(1)), pct = (v: number) => (v > 0 && v < 0.01 ? "১% এর কম" : `${bn(Math.floor(v * 100 + 1e-9))}%`), r = step === "in" ? bend(deg, 1, n)! : bend(deg, n, 1), turn = step === "in" ? deg - r! : 0, trip = travel(deg, n);
  const { cheer, view } = useGoals("light", [
    { t: "ঢোকার সময় ৪০° এর বেশি বাঁকাও", ok: step === "in" && turn > 40 },
    { t: "সবচেয়ে কম কোণে আলো আটকাও", ok: step === "out" && deg === Math.ceil(edge) },
    { t: "৫ বার দেয়ালে লেগেও সব আলো পৌঁছাও", ok: step === "pipe" && stuck && trip.hits >= 5 },
  ]);
  const [big, small, hint] = step === "in" ? [deg ? `${one(turn)}° বাঁক` : "সোজা গেল", deg ? `ভেতরে কোণ ${one(r!)}°, পিঠ থেকে ফেরে ${pct(back(deg, 1, n))}` : `লম্বভাবে পড়লে বাঁকে না, ফেরে ${pct(back(0, 1, n))}`, `শূন্যে আলো সেকেন্ডে যায় ৩ লাখ কিমি, ${["পানিতে", "কাচে", "হীরায়"][mat]} প্রায় ${SPEED[mat]} লাখ। তাই বাঁকে।`]
    : step === "out" ? [stuck ? "আটকে গেল!" : "বাইরে গেল", stuck ? `সীমা ${one(edge)}° পেরিয়েছে, পুরোটাই ফেরে` : `বাইরে কোণ ${one(r!)}°, ভেতরে ফেরে ${pct(back(deg, n, 1))}`, "হীরায় অল্প কোণেই আলো আটকায়। ভেতরে বারবার ফেরে বলেই হীরা এত ঝলমলে।"]
    : [stuck ? "সব পৌঁছাল!" : "আলো পালায়", !trip.hits ? "দেয়ালে একবারও লাগেনি, সোজা শেষ মাথায়" : `${bn(trip.hits)} বার দেয়ালে লেগে পৌঁছাল ${pct(trip.left)}`, "ইন্টারনেটের কাচের তন্তু চুলের মতো সরু। তার ভেতর আলো ছোটে এভাবেই।"];
  return (
    <LabStage subject="physics" make={makeLight} cheer={cheer} label={`${name}, আপতন কোণ ${bn(deg)}°। ${big}। ${small}`} p={{ step, mat, deg, run: !calm, aim: setDeg }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{TRIPS.map(([k, title, from]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setDeg(from); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "pipe" ? "দেয়ালে আপতন কোণ" : "আপতন কোণ"}: {bn(deg)}°</span><Range min={String(least(step))} max={HIGHEST} value={deg} onChange={(e) => setDeg(+e.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label="কিসের ভেতর">{MATS.map((m, i) => <button key={m.name} aria-pressed={i === mat} onClick={() => setMat(i)}>{m.name}</button>)}</div>
      <div className="eq same wide"><LabTex id={`light${step}`} /></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
const HEATS: [Heat, string, number][] = [["heat", "গরম করো", 300], ["press", "চাপ দাও", 40], ["float", "ফুলতে দাও", 250]];
const MOLES = [1, 1.5, 2];
function GasLab() {
  const calm = useQuiet(), [step, setStep] = useState<Heat>("heat"), [at, setAt] = useState(300), [n, setN] = useState(1), [got, setGot] = useState<number | null>(null);
  const { T, V, P } = gasState(step, at, n), [low, high, by] = SPANS[step], fast = Math.round(Math.sqrt((3 * 8.314 * T) / 0.028) / 10) * 10, count = got === null ? "গুনছি…" : `${bn(Math.round(got))} kPa`;
  const { cheer, view } = useGoals("gas", [
    { t: "গরম করে চাপ ৩০০ kPa পার করো", ok: step === "heat" && P > 300 },
    { t: "আয়তন অর্ধেক করে চাপ দ্বিগুণ করো", ok: step === "press" && at === 20 },
    { t: "শুধু গরম করে আয়তন দ্বিগুণ করো", ok: step === "float" && at >= 500 },
  ]);
  const big = step === "float" ? `${bn(V.toFixed(1))} লিটার` : `${bn(Math.round(P))} kPa`, small = calm ? `${bn(T)} K তাপমাত্রায়, সূত্রে পাওয়া` : step === "float" ? `চাপ একই, ধাক্কা গুনে: ${count}` : `সূত্রে চাপ। ধাক্কা গুনে: ${count}`;
  const hint = step === "heat" ? `এই তাপমাত্রায় নাইট্রোজেনের অণু ছোটে সেকেন্ডে প্রায় ${bn(fast)} মিটার বেগে।` : step === "press" ? "জায়গা অর্ধেক হলে অণুগুলো দেয়ালে দ্বিগুণ ঘন ঘন ধাক্কা দেয়।" : "কেলভিনে তাপমাত্রা দ্বিগুণ হলে আয়তনও দ্বিগুণ। সেলসিয়াসে মেলে না।";
  return (
    <LabStage subject="physics" make={makeGas} cheer={cheer} label={`${bn(n)} মোল গ্যাস, ${bn(T)} কেলভিন, ${bn(V.toFixed(1))} লিটার, চাপ ${bn(Math.round(P))} কিলোপ্যাসকেল`} p={{ step, at, n, run: !calm, set: setAt, tell: setGot }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{HEATS.map(([k, title, from]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); }}>{title}</button>)}</div>
      <div className="read"><b aria-live="polite">{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "press" ? `আয়তন: ${bn(at)} লিটার` : `তাপমাত্রা: ${bn(at)} K (${bn(String(at - 273)).replace("-", "−")}°C)`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(e) => setAt(+e.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label="কতটা গ্যাস">{MOLES.map((k) => <button key={k} aria-pressed={n === k} onClick={() => setN(k)}>{bn(k)} মোল</button>)}</div>
      <div className="eq same wide"><LabTex id={`gas${step}`} /></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
const RIDES: [Ride, string, number][] = [["pass", "গাড়ি চলে", 120], ["move", "তুমি চলো", 120], ["jet", "শব্দকে হারাও", 900]];
function DopplerLab() {
  const calm = useQuiet(), [step, setStep] = useState<Ride>("pass"), [kmh, setKmh] = useState(120), [go, setGo] = useState<boolean | null>(null), [loud, setLoud] = useState(false), [ear, setEar] = useState<Ear>({ f: SIREN, way: "in", boom: false, heard: true }), horn = useRef<ReturnType<typeof makeSiren> | null>(null);
  const run = go ?? !calm, M = mach(kmh), [low, high, by] = LIMITS[step], isJet = step === "jet";
  useEffect(() => () => { horn.current?.off(); horn.current = null; }, []);
  const { cheer, view } = useGoals("doppler", [
    { t: "সাইরেনের সুর ১০০০ Hz পার করাও", ok: step === "pass" && ear.f > 1000 },
    { t: "নিজে চলে সুর ৬০০ Hz এর নিচে নামাও", ok: step === "move" && ear.f < 600 },
    { t: "শব্দকে হারিয়ে বুম শোনাও", ok: isJet && M > 1 && ear.boom },
  ]);
  const side = ear.way === "side" ? "ঠিক পাশ কাটানোর সময়, সুর নামছে" : ear.way === "in" ? `কাছে ${step === "pass" ? "আসছে" : "যাচ্ছ"}, তাই আসল সুরের চেয়ে চড়া` : `দূরে ${step === "pass" ? "যাচ্ছে" : "সরছ"}, তাই আসল সুরের চেয়ে নিচু`;
  const small = !isJet ? (kmh ? side : "কেউ নড়ছে না, তাই আসল সুরই শোনো") : ear.boom && M > 1 ? "বুম! শঙ্কুটা এইমাত্র তোমাকে ছুঁল" : M < 1 ? "শব্দ প্লেনের আগে আগে পৌঁছায়" : ear.heard ? "শঙ্কু পেরিয়ে গেছে, এখন শব্দ আসছে" : "শব্দ এখনো তোমার কাছে পৌঁছায়নি";
  const hint = step === "pass" ? "গাড়ি যত জোরে, সামনের ঢেউ তত ঠাসা। সাইরেন নিজে কিন্তু একই সুরে বাজে।" : step === "move" ? "গাড়ি থেমে, তাই ঢেউ সবদিকে সমান। তুমি এগোলে সেকেন্ডে বেশি ঢেউ পাও।" : "প্লেন যত দূর ওড়ে, শঙ্কুটাও মাটি ঘেঁষে সঙ্গে চলে। তাই পথের সবাই বুম শোনে।";
  return (
    <LabStage subject="physics" make={makeDoppler} cheer={cheer} label={isJet ? `প্লেন চলছে ঘণ্টায় ${bn(kmh)} কিলোমিটার, ম্যাক ${bn(M.toFixed(2))}` : `${step === "pass" ? "অ্যাম্বুলেন্স" : "শ্রোতা"} চলছে ঘণ্টায় ${bn(kmh)} কিলোমিটার, সাইরেন ${bn(SIREN)} হার্জ`}
      p={{ step, kmh, run, hear: (f, v, boom) => { const h = horn.current; if (!h) return; h.set(isJet ? Math.min(f, 2000) * 0.2 : f, v); if (boom && M > 1) h.boom(); }, tell: (e) => setEar((o) => (Math.round(o.f) === Math.round(e.f) && o.way === e.way && o.boom === e.boom && o.heard === e.heard ? o : e)) }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{RIDES.map(([k, title, from]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setKmh(from); }}>{title}</button>)}</div>
      <div className="read"><b>{isJet ? `ম্যাক ${bn(M.toFixed(2))}` : `${bn(Math.round(ear.f))} Hz`}</b><span>{small}</span></div>
      <label className="field"><span>{step === "pass" ? "গাড়ির" : step === "move" ? "তোমার" : "প্লেনের"} বেগ: ঘণ্টায় {bn(kmh)} কিমি</span><Range min={String(low)} max={high} step={String(by)} value={kmh} onChange={(e) => setKmh(+e.target.value)} /></label>
      <div className="choices"><button className="main" onClick={() => { if (loud) { horn.current?.off(); horn.current = null; } else { horn.current = makeSiren(); horn.current.on(); if (!run) setGo(true); } setLoud(!loud); }}>{loud ? "শব্দ বন্ধ" : "কানে শোনো"}</button><button onClick={() => setGo(!run)}>{run ? "থামাও" : "চালাও"}</button></div>
      <div className="eq same wide"><LabTex id={`dop${step}`} /></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
const MAKES: [Make, string, number][] = [["shake", "নাড়াও", 1], ["spin", "ঘোরাও", 1], ["drop", "ফেলে দাও", 1]];
function MagnetLab() {
  const calm = useQuiet(), [step, setStep] = useState<Make>("shake"), [at, setAt] = useState(1), [coil, setCoil] = useState(0), [metal, setMetal] = useState(2), [go, setGo] = useState<boolean | null>(null), [kick, setKick] = useState(0), [v, setV] = useState<Volt>({ peak: 0, moving: true });
  const run = go ?? !calm, [low, high, by] = SHAKES[step], drop = step === "drop", n = TURNS[coil], took = passing(brakeOf(metal, at)), one = (q: number) => bn(q.toFixed(1));
  const { cheer, view } = useGoals("magnet", [
    { t: "নেড়ে বাতি পুরো জ্বালাও (৩ ভোল্ট)", ok: step === "shake" && v.peak >= BRIGHT },
    { t: "ঘুরিয়ে ৫ ভোল্ট পার করাও", ok: step === "spin" && v.peak > 5 },
    { t: "নলে চুম্বককে ৫ সেকেন্ডের বেশি আটকাও", ok: drop && took > 5 },
  ]);
  const small = drop ? `প্লাস্টিকের নলে লাগে মাত্র ${bn(passing(0).toFixed(2))} সেকেন্ড` : v.peak < 0.05 ? (v.moving ? "একটু জোরে নাড়াও" : "চুম্বক থেমে আছে, তাই বিদ্যুৎও নেই") : `সর্বোচ্চ। ${v.peak < 1 ? "বাতি টিমটিম করছে" : v.peak < BRIGHT ? "বাতি জ্বলছে, আরও জোর চাই" : "বাতি পুরো জ্বলছে"}`;
  const hint = step === "shake" ? "চুম্বক ভেতরে থেমে থাকলে কিছুই হয় না। চুম্বক নড়লে তবেই বিদ্যুৎ।" : step === "spin" ? `সেকেন্ডে ${bn(at)} পাক মানে ${bn(at)} হার্জ। বাড়ির লাইনে ৫০। বিদ্যুৎকেন্দ্রও এভাবেই চলে।` : "পড়ন্ত চুম্বক নলে ঘূর্ণি স্রোত তোলে। সেই স্রোতই তাকে ঠেকায়। এ নলে চুম্বক এমনিতে লাগে না।";
  return (
    <LabStage subject="physics" make={makeMagnet} cheer={cheer} label={drop ? `${METALS[metal].of} নলে চুম্বক পড়তে লাগে ${one(took)} সেকেন্ড` : `${bn(n)} প্যাঁচের কয়েলে চুম্বক, সর্বোচ্চ ${one(v.peak)} ভোল্ট`} p={{ step, at, n, metal, run, kick, hold: () => setGo(false), tell: (q) => setV((o) => (o.peak.toFixed(1) === q.peak.toFixed(1) && o.moving === q.moving ? o : q)) }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{MAKES.map(([k, title, from]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); if (!calm) setGo(null); }}>{title}</button>)}</div>
      <div className="read"><b>{drop ? `${one(took)} সেকেন্ড` : `${one(v.peak)} ভোল্ট`}</b><span>{small}</span></div>
      <label className="field"><span>{drop ? `নলের দেয়াল: ${bn(at)} মিমি পুরু` : `সেকেন্ডে ${bn(at)} ${step === "shake" ? "বার নড়ে" : "পাক ঘোরে"}`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(e) => { setAt(+e.target.value); if (!drop && !run) setGo(true); }} /></label>
      <div className="choices thirds" role="group" aria-label={drop ? "কিসের নল" : "কত প্যাঁচ"}>{drop ? METALS.map((m, i) => <button key={m.name} aria-pressed={metal === i} onClick={() => setMetal(i)}>{m.name}</button>) : TURNS.map((k, i) => <button key={k} aria-pressed={coil === i} onClick={() => setCoil(i)}>{bn(k)} প্যাঁচ</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => (drop ? setKick(kick + 1) : setGo(!run))}>{drop ? "আবার ফেলো" : run ? "থামাও" : "নিজে চলুক"}</button></div><div className="eq same"><LabTex id={`mag${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
const TREKS: [Trek, string, number, number][] = [["tick", "আলোর ঘড়ি", 60, 0], ["twins", "দুই যমজ", 80, 1], ["muon", "আসল প্রমাণ", 98, 1]];
const PACES = [50, 87, 99];
function ClockLab() {
  const calm = useQuiet(), [step, setStep] = useState<Trek>("tick"), [at, setAt] = useState(60), [pick, setPick] = useState(0), [go, setGo] = useState<boolean | null>(null), run = go ?? !calm, [low, high, by] = REACHES[step], g = gamma(at), one = (q: number) => bn(q.toFixed(1));
  const { home, ship } = trip(at, STARS[pick].ly), { real } = survive(at, HEIGHTS[pick]);
  const { cheer, view } = useGoals("clock", [
    { t: "রকেটের ঘড়ি দ্বিগুণ ধীর করো", ok: step === "tick" && g >= 2 },
    { t: "যমজদের বয়সে ৩০ বছরের ফারাক আনো", ok: step === "twins" && home - ship >= 30 },
    { t: "১০ কিমি থেকে অর্ধেক মিউয়ন নামাও", ok: step === "muon" && HEIGHTS[pick] >= 10 && real >= 0.5 },
  ]);
  const [big, small, hint] = step === "tick" ? [at ? `${bn(g.toFixed(2))} গুণ ধীর` : "একই সময়", at ? `পৃথিবীর ১০ সেকেন্ডে রকেটে কাটে ${one(10 / g)}` : "রকেট থেমে, তাই দুই ঘড়ি একসঙ্গে চলে", at >= 80 ? "রকেট চাপা দেখাচ্ছে? ভুল নয়। এত জোরে চললে চলার দিকে দৈর্ঘ্যও কমে।" : "রকেটে আলো কোনাকুনি যায়, পথ লম্বা। আলোর বেগ সবার কাছে সমান, তাই টিকে দেরি।"]
    : step === "twins" ? [`${one(home - ship)} বছর`, `বয়সের ফারাক। কাটে ${one(home)} আর ${one(ship)} বছর`, "যমজ দুজনেরই বয়স ছিল ২০। যে তারায় গিয়ে ফিরল, সে কম বুড়ো হয়েছে।"]
    : [real < 0.0005 ? "প্রায় শূন্য" : `${one(real * 100)}% নামে`, `মিউয়নের ঘড়ি ${one(g)} গুণ ধীর চলে`, "মিউয়ন এক রকম কণা, গড়ে বাঁচে মাত্র ২.২ মাইক্রোসেকেন্ড। তবু মাটিতে রোজ ধরা পড়ে।"];
  return (
    <LabStage subject="physics" make={makeClock} cheer={cheer} label={`আলোর বেগের ${bn(at)} শতাংশ। ${big}। ${small}`} p={{ step, at, pick, run }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{TREKS.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "muon" ? "মিউয়নের" : "রকেটের"} বেগ: আলোর {step === "muon" ? bn(at.toFixed(2)) : bn(at)}%</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(e) => setAt(+e.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={step === "tick" ? "বেগ" : step === "twins" ? "কোন তারা" : "কত ওপরে জন্ম"}>{step === "tick" ? PACES.map((k) => <button key={k} aria-pressed={at === k} onClick={() => setAt(k)}>{bn(k)}%</button>) : (step === "twins" ? STARS.map((q) => q.name) : HEIGHTS.map((q) => `${bn(q)} কিমি`)).map((name, i) => <button key={name} aria-pressed={pick === i} onClick={() => setPick(i)}>{name}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setGo(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`time${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}
const DRIVES: [Drive, string, number, number][] = [["hand", "নিজে চালাও", 3, 0], ["gain", "ত্বরণ দাও", 2, 0], ["brake", "ব্রেক কষো", 40, 0]];
function MotionLab() {
  const calm = useQuiet(), [step, setStep] = useState<Drive>("hand"), [at, setAt] = useState(3), [pick, setPick] = useState(0), [on, setOn] = useState<boolean | null>(null), [go, setGo] = useState(0), [q, setQ] = useState<Look>({ state: "auto", x: 3, v: 0, score: 0 });
  const auto = on ?? !calm, [low, high, by] = DIALS[step], hand = step === "hand", u = STARTS[pick], far = gone(u, at, 6), rest = turn(u, at), road = ROADS[pick], stop = halt(at, road.a), one = (n: number) => bn(n.toFixed(1)).replace("-", "−"), pct = Math.floor(q.score * 100 + 1e-6);
  const { cheer, view } = useGoals("motion", [
    { t: "বিন্দুরেখার সঙ্গে ৮০% মেলাও", ok: hand && q.state === "done" && q.score >= 0.8 },
    { t: "সামনে গিয়ে উল্টো ফেরা গতি বানাও", ok: step === "gain" && rest > 0 },
    { t: "গরুর আগে, ৫ মিটারের মধ্যে থামো", ok: step === "brake" && stop.all <= COW && stop.all >= COW - 5 },
  ]);
  const way = q.v > 0.3 ? "সামনে যাচ্ছে, তাই গ্রাফ উঠছে" : q.v < -0.3 ? "পেছনে যাচ্ছে, তাই গ্রাফ নামছে" : "থেমে আছে, তাই গ্রাফ সমান";
  const [big, small, hint] = hand ? [q.state === "done" ? `${bn(pct)}% মিলেছে` : `${one(Math.abs(q.v) < 0.05 ? 0 : q.v)} মি/সে`, q.state === "done" ? (pct >= 80 ? "দারুণ! তুমি গ্রাফ পড়তে পারো" : "আবার শুরু করো, আগে গ্রাফটা দেখে নাও") : q.state === "ready" ? "গাড়ি নড়ালেই ঘড়ি চলবে" : way, q.state === "auto" ? "গাড়ি এখন নিজে চলছে। ধরে টানো, বিন্দুরেখার মতো করে চালাও।" : "গ্রাফ যত খাড়া, বেগ তত বেশি। সমান রেখা মানে গাড়ি থেমে আছে।"]
    : step === "gain" ? [`${one(far[0])} মিটার`, `৬ সেকেন্ডে সরে, শেষ বেগ ${one(far[1])} মি/সে`, rest ? `${one(rest)} সেকেন্ডে গাড়ি থামে, তারপর উল্টো দিকে ছোটে। ত্বরণ কিন্তু সারাক্ষণ একই।` : at > 0 ? "ছাপগুলোর ফাঁক বাড়ছে, মানে বেগ বাড়ছে। ত্বরণ একই, তাই বেগের গ্রাফ সোজা।" : at < 0 ? (u ? "বেগ কমছে, তাই ছাপগুলোর ফাঁকও কমছে।" : "ত্বরণ ঋণাত্মক, তাই গাড়ি পেছন দিকে জোর বাড়ায়।") : u ? "ত্বরণ শূন্য, তাই বেগ বদলায় না। ছাপগুলোও সমান দূরে।" : "বেগ নেই, ত্বরণও নেই। গাড়ি দাঁড়িয়ে আছে।"]
    : [`${one(stop.all)} মিটার`, `ভাবতেই ${one(stop.think)}, ব্রেক কষে আরও ${one(stop.brake)}`, "বেগ দ্বিগুণ হলে ব্রেকের পথ চার গুণ। ভাবতে ১ সেকেন্ড ধরা হয়েছে, রাস্তার হিসাব আনুমানিক।"];
  const again = (k: number) => { setAt(pathAt(k, 0)); setOn(false); setGo(go + 1); };
  return (
    <LabStage subject="physics" make={makeMotion} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, auto, go, set: setAt, hold: () => setOn(false), tell: (n) => setQ((o) => (o.state === n.state && o.x.toFixed(1) === n.x.toFixed(1) && o.v.toFixed(1) === n.v.toFixed(1) && o.score.toFixed(2) === n.score.toFixed(2) ? o : n)) }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{DRIVES.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); }}>{title}</button>)}</div>
      <div className="read"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{hand ? `অবস্থান: ${one(auto ? q.x : at)} মিটার` : step === "gain" ? `ত্বরণ: ${bn(at).replace("-", "−")} মি/সে²` : `বেগ: ঘণ্টায় ${bn(at)} কিমি`}</span><Range min={String(low)} max={high} step={hand ? "0.1" : String(by)} value={hand && auto ? Math.round(q.x * 10) / 10 : at} onChange={(e) => { setAt(+e.target.value); if (hand) setOn(false); else setOn(true); }} /></label>
      <div className="choices thirds" role="group" aria-label={hand ? "কোন গ্রাফ" : step === "gain" ? "শুরুর বেগ" : "কেমন রাস্তা"}>{hand ? PATHS.map((_, i) => <button key={i} aria-pressed={pick === i} onClick={() => { setPick(i); again(i); }}>{["সহজ", "মাঝারি", "কঠিন"][i]}</button>) : step === "gain" ? STARTS.map((k, i) => <button key={k} aria-pressed={pick === i} aria-label={`শুরুর বেগ ${bn(k)} মিটার প্রতি সেকেন্ড`} onClick={() => setPick(i)}>{bn(k)} মি/সে</button>) : ROADS.map((r, i) => <button key={r.name} aria-pressed={pick === i} onClick={() => setPick(i)}>{r.name}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => (hand ? again(pick) : setOn(!auto))}>{hand ? "শুরু করো" : auto ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`kin${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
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

/** একটা বোতাম আর একটা স্লাইডার: ধাক্কা দাও, তারপর স্থির করো */
function SatelliteLab() {
  const calm = useQuiet(), [on, setOn] = useState(true), [brake, setBrake] = useState(8), [kick, setKick] = useState(0), [r, setR] = useState<Tell>({ deg: 0, moving: false, took: 0, round: false, swing: 0 });
  useEffect(() => { if (calm) return; const w = setTimeout(() => setKick((k) => k || 1), 900); return () => clearTimeout(w); }, [calm]);
  const { cheer, view } = useGoals("satellite", [
    { t: "নিয়ন্ত্রণ বন্ধ করে ধাক্কা দাও, থামে?", ok: r.round },
    { t: "নিয়ন্ত্রণ চালু, থামানোর জোর ০: স্থির হয়?", ok: on && brake === 0 && r.swing >= 6 },
    { t: "ধাক্কার ৪ সেকেন্ডের মধ্যে স্থির করো", ok: on && r.took > 0 && r.took <= 4 },
  ]);
  const say = !on ? (r.moving ? "থামানোর কেউ নেই, ঘুরতেই থাকবে" : "নিয়ন্ত্রণ বন্ধ আছে") : r.took ? `স্থির হতে লাগল ${bn(r.took.toFixed(1))} সেকেন্ড` : r.moving ? "লক্ষ্য থেকে সরে গেছে, ফেরার চেষ্টা চলছে" : "পৃথিবীর দিকে ঠিকঠাক তাক করা";
  const hint = !on ? "মহাকাশে ঘর্ষণ প্রায় নেই, তাই ঘোরা থামে না।" : brake < BEST * 0.6 ? "জোর কম, তাই লক্ষ্য পেরিয়ে যায় আর দুলতে থাকে।" : brake > BEST * 1.4 ? "জোর বেশি, তাই দোলে না, কিন্তু ফিরতে দেরি হয়।" : "প্রায় ঠিক মাপ: দোলেও না, দেরিও হয় না।";
  return (
    <LabStage subject="math" make={makeSatellite} cheer={cheer} label={`স্যাটেলাইট লক্ষ্য থেকে ${bn(Math.abs(r.deg))} ডিগ্রি সরে আছে`} p={{ on, brake, kick, tell: setR }}>
      <div className="read"><b>{bn(Math.abs(r.deg))}°</b><span>{say}</span></div>
      <div className="choices" role="group" aria-label="নিয়ন্ত্রণ"><button aria-pressed={on} onClick={() => setOn(true)}>নিয়ন্ত্রণ চালু</button><button aria-pressed={!on} onClick={() => setOn(false)}>বন্ধ</button></div>
      <label className="field"><span>থামানোর জোর: {bn(brake)}</span><Range min="0" max="100" value={brake} onChange={(e) => { setBrake(+e.target.value); setOn(true); }} /></label>
      <div className="pair choices"><button className="main" onClick={() => setKick(kick + 1)}>ধাক্কা দাও</button><div className="eq same"><LabTex id="control" /></div></div>
      {view}
      <p className="hint">{hint} আসল স্যাটেলাইট অনেক ধীরে ঘোরে।</p>
    </LabStage>
  );
}

function ScaleLab() {
  const [k, setK] = useState(0), [[a, b, c], setS] = useState(SUMS[0]), [a0, b0, c0] = SUMS[k], x = (c0 - b0) / a0, level = a * x + b === c, solved = level && a === 1 && b === 0;
  // এক পাশের বোতামটা: সমান থাকলে বাঁ থেকে, কাত হলে ভারী পাশ থেকে
  const one = level ? b > 0 : a * x + b > c;
  const fresh = (n: number) => { setK(n); setS(SUMS[n]); }, side = level ? "=" : a * x + b > c ? ">" : "<", left = `${a > 1 ? bn(a) : ""}x${b ? ` + ${bn(b)}` : ""}`;
  const { cheer, view } = useGoals("scale", [
    { t: "x + ৩ = ১০ থেকে x বের করো", ok: k === 0 && solved },
    { t: "শুধু এক পাশ থেকে নিলে কী হয় দেখো", ok: !level },
    { t: "২x + ৬ = ১৬ থেকে x বের করো", ok: k === 1 && solved },
  ]);
  return (
    <LabStage subject="math" make={makeScale} cheer={cheer} label={`দাঁড়িপাল্লা: ${left} ${side} ${bn(c)}`} p={{ a, b, c, x, take: (l) => setS(l ? [a, b - 1, c] : [a, b, c - 1]) }}>
      <div className="read" aria-live="polite"><b>{left} {side} {bn(c)}</b><span>{solved ? `পেয়ে গেছ! প্রতিটা বাক্সে ${bn(x)}টা গুটি` : level ? "পাল্লা সমান। বাক্সটা একা করতে পারবে?" : "পাল্লা কাত! অন্য পাশ থেকেও সরাও"}</span></div>
      <div className="choices"><button className="main" disabled={!b || !c} onClick={() => setS([a, b - 1, c - 1])}>দুপাশ থেকে ১ সরাও</button><button disabled={!level || b > 0 || a < 2} onClick={() => setS([1, 0, c / a])}>দুপাশ ÷ {bn(Math.max(2, a))}</button></div>
            <div className="choices"><button disabled={one ? !b : !c} onClick={() => setS(one ? [a, b - 1, c] : [a, b, c - 1])}>{level ? "শুধু এক পাশ থেকে ১" : "অন্য পাশ থেকেও ১"}</button><button onClick={() => fresh((k + 1) % SUMS.length)}>নতুন অঙ্ক</button></div>
      {view}
      <p className="hint">দুপাশে একই কাজ করলে পাল্লা সমান থাকে। পাল্লায় চাপ দিয়েও গুটি নেওয়া যায়।</p>
    </LabStage>
  );
}

const CUPS: [Cup, string][] = [["open", "খোলা কাপ"], ["lid", "ঢাকনা দেওয়া"], ["flask", "ফ্লাস্ক"]];
function TeaLab() {
  const calm = useQuiet(), [now, setNow] = useState(0), [go, setGo] = useState<boolean | null>(null), [cup, setCup] = useState<Cup>("open");
  const run = go ?? !calm, t = go === null && calm ? 15 : now, T = temp(cup, t), still = (v: number) => { setGo(false); setNow(v); };
  const { cheer, view } = useGoals("tea", [
    { t: "খোলা চা ঠিক ৬০°-তে থামাও", ok: cup === "open" && !run && Math.abs(T - 60) <= 1 },
    { t: "১ ঘণ্টা পর খোলা চা কত ঠান্ডা, দেখো", ok: cup === "open" && t === LAST },
    { t: "১ ঘণ্টা পরেও চা ৮০°-এর ওপরে রাখো", ok: t === LAST && T > 80 },
  ]);
  return (
    <LabStage subject="math" make={makeTea} cheer={cheer} label={`${bn(t)} মিনিট পরে চায়ের তাপমাত্রা ${bn(Math.round(T))} ডিগ্রি, ঘরের ${bn(ROOM)}`} p={{ t, run, cup, tell: setNow, hold: () => setGo(false), end: () => setGo(false) }}>
      <div className="read"><b>{bn(Math.round(T))}°</b><span>এখন মিনিটে {bn(fall(cup, t).toFixed(1))}° করে ঠান্ডা হচ্ছে</span></div>
      <div className="choices thirds" role="group" aria-label="চা কিসে রাখবে">{CUPS.map(([k, name]) => <button key={k} aria-pressed={cup === k} onClick={() => setCup(k)}>{name}</button>)}</div>
      <label className="field"><span>সময়: {bn(t)} মিনিট</span><Range min="0" max={LAST} value={t} onChange={(e) => still(+e.target.value)} /></label>
      <div className="pair choices"><button className="main" onClick={() => { if (!run && t >= LAST) setNow(0); setGo(!run); }}>{run ? "থামাও" : t >= LAST ? "নতুন চা" : "চালাও"}</button><div className="eq same"><LabTex id="tea" /></div></div>
      {view}
      <p className="hint">ঘরের সঙ্গে ফারাক যত কমে, ঠান্ডা হওয়াও তত ধীর হয়। হিসাবটা আনুমানিক।</p>
    </LabStage>
  );
}

const MOVES: [string, Mat][] = [["আগের মতো", [1, 0, 0, 1]], ["ঘোরাও", [0, -1, 1, 0]], ["বড় করো", [2, 0, 0, 2]], ["হেলাও", [1, 1, 0, 1]], ["উল্টাও", [-1, 0, 0, 1]]];
function MatrixLab() {
  const [m, setM] = useState<Mat>([1, 0.5, 0, 1]), D = det(m), size = Math.abs(D);
  const { cheer, view } = useGoals("matrix", [
    { t: "ক্ষেত্রফল ঠিক ২ গুণ করো", ok: size === 2 }, { t: "ছবিটা আয়নার মতো উল্টাও", ok: D < 0 }, { t: "পুরো ছবি চেপে একটা রেখা বানাও", ok: D === 0 && m.some((v) => v !== 0) },
  ]);
  const n = (v: number) => bn(String(+v.toFixed(3))).replace("-", "−");
  return (
    <LabStage subject="math" make={makeMatrix} cheer={cheer} label={`ম্যাট্রিক্সে বদলানো ছবি, ক্ষেত্রফল ${n(size)} গুণ`} p={{ m, set: setM }}>
      <div className="read"><b>{D === 0 ? "চ্যাপ্টা!" : `${n(size)} গুণ`}</b><span>{D === 0 ? "ক্ষেত্রফল ০, আর ফেরানো যাবে না" : D < 0 ? "ক্ষেত্রফল, আর ছবিটা উল্টে গেছে" : "আগের তুলনায় ক্ষেত্রফল"}</span></div>
      <div className="mat"><div role="group" aria-label="ম্যাট্রিক্স">{(["i কতটা ডানে", "j কতটা ডানে", "i কতটা ওপরে", "j কতটা ওপরে"] as const).map((name, i) => <input key={name} type="number" step="0.25" min="-2" max="2" aria-label={name} data-j={i % 2 || undefined} value={m[i]} onChange={(e) => { const v = e.target.valueAsNumber; if (Number.isFinite(v)) setM(m.map((o, k) => (k === i ? Math.min(2, Math.max(-2, v)) : o)) as Mat); }} />)}</div><p>প্রথম কলাম <b>i</b> কোথায় গেল, দ্বিতীয় কলাম <b>j</b> কোথায় গেল।</p></div>
      <div className="choices">{MOVES.map(([name, v]) => <button key={name} aria-pressed={v.every((q, i) => q === m[i])} onClick={() => setM(v)}>{name}</button>)}</div>
      {view}
      <p className="hint">নীল আর বেগুনি তীরের মাথা ধরে টানো। পুরো ঘরকাটা জায়গাটা ওই দুটোর সঙ্গেই চলে।</p>
    </LabStage>
  );
}

const ROOTS = [2, 10, 20];
function NewtonLab() {
  const [n, setN] = useState(2), [start, setStart] = useState(4), [d, setD] = useState([4 - Math.SQRT2]), cur = d[d.length - 1], ok = right(n, cur), x = Math.sqrt(n) + cur;
  const begin = (m: number, v: number) => { setN(m); setStart(v); setD([v - Math.sqrt(m)]); }, text = d.length > 1 ? x.toFixed(10) : x.toFixed(1), cut = d.length > 1 ? text.indexOf(".") + 1 + ok : text.length;
  const { cheer, view } = useGoals("newton", [
    { t: "√২-এর ৫টা দশমিক ঘর মেলাও", ok: n === 2 && ok >= 5 }, { t: "৬ থেকে শুরু করেও √২-এ পৌঁছাও", ok: n === 2 && start === 6 && ok >= 5 }, { t: "√১০-এর ৮টা দশমিক ঘর মেলাও", ok: n === 10 && ok >= 8 },
  ]);
  return (
    <LabStage subject="math" make={makeNewton} cheer={cheer} label={`বর্গমূল ${bn(n)}, এখনকার আন্দাজ ${bn(x.toFixed(6))}`} p={{ n, d, set: (v) => begin(n, v) }}>
      <div className="read"><b className="digits">{bn(text.slice(0, cut))}<i>{bn(text.slice(cut))}</i></b><span aria-live="polite">{d.length === 1 ? "প্রথম আন্দাজ" : `${bn(d.length - 1)} ধাপে দশমিকের পর ${bn(ok)} ঘর ঠিক`}</span></div>
      <div className="choices" role="group" aria-label="কার বর্গমূল">{ROOTS.map((m) => <button key={m} aria-pressed={n === m} onClick={() => begin(m, start)}>√{bn(m)}</button>)}</div>
      <label className="field"><span>প্রথম আন্দাজ: {bn(start)}</span><Range min="0.5" max="6" step="0.1" value={start} onChange={(e) => begin(n, +e.target.value)} /></label>
      <div className="pair choices"><button className="main" disabled={ok >= 10} onClick={() => setD([...d, next(n, cur)])}>আরেক ধাপ</button><div className="eq same"><LabTex id="newton" /></div></div>
      {view}
      <p className="hint">রেখা বরাবর সোজা নেমে যেখানে মাটি ছোঁয়, সেটাই পরের আন্দাজ।</p>
    </LabStage>
  );
}

function GaltonLab() {
  const calm = useQuiet(), [p, setP] = useState(50), [want, setWant] = useState(0), [wipe, setWipe] = useState(0), [bins, setBins] = useState<number[]>(Array(11).fill(0));
  useEffect(() => { if (calm) return; const w = setTimeout(() => setWant((o) => o || 60), 500); return () => clearTimeout(w); }, [calm]);
  const total = bins.reduce((a, b) => a + b, 0), top = bins.indexOf(Math.max(...bins)), drop = (n: number) => setWant((o) => o + n), clear = () => { setWant(0); setWipe((o) => o + 1); };
  const { cheer, view } = useGoals("galton", [
    { t: "৫০০টা বল ফেলো, পাহাড়টা দেখো", ok: total >= 500 && p === 50 }, { t: "পাহাড়টা ডান দিকে সরাও", ok: total >= 200 && top >= 7 }, { t: "একদম কিনারার ঘরে একটা বল ফেলো", ok: bins[0] + bins[10] > 0 },
  ]);
  return (
    <LabStage subject="math" make={makeGalton} cheer={cheer} label={`${bn(total)}টা বল পড়েছে, সবচেয়ে বেশি ${bn(top + 1)} নম্বর ঘরে`} p={{ p, want, wipe, tell: setBins }}>
      <div className="read"><b>{bn(total)}টা বল</b><span>{total ? `সবচেয়ে ভরা ঘরে ${bn(Math.round((bins[top] / total) * 100))}%` : "বল ফেলে শুরু করো"}</span></div>
      <label className="field"><span>ডানে যাওয়ার সম্ভাবনা: {bn(p)}%</span><Range min="10" max="90" step="5" value={p} onChange={(e) => { setP(+e.target.value); clear(); }} /></label>
      <div className="choices"><button className="main" onClick={() => drop(100)}>১০০টা বল</button><button onClick={() => drop(1)}>১টা বল</button><button onClick={clear}>মুছে ফেলো</button></div>
      <div className="eq same wide"><LabTex id="galton" /></div>
      {view}
      <p className="hint">প্রতি পেরেকে বল ডানে বা বাঁয়ে যায়। বেগুনি রেখাটা হিসাবে যা হওয়ার কথা।</p>
    </LabStage>
  );
}

function BoxLab() {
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

const BLOWS: [Blow, string, number, number][] = [["push", "ঠেলা দাও", 100, 1], ["hit", "ধাক্কা লাগাও", 4, 0], ["egg", "ডিম বাঁচাও", 1, 0]];
function ForceLab() {
  const calm = useQuiet(), [step, setStep] = useState<Blow>("push"), [at, setAt] = useState(100), [pick, setPick] = useState(1), [on, setOn] = useState<boolean | null>(null);
  const run = on ?? !calm, [low, high, by] = PUSH[step], one = (n: number) => bn(String(Math.round(n * 10) / 10)).replace("-", "−"), box = shove(at, CRATES[pick]), hit = crash(at, BUMPS[pick].e), egg = land(at, BEDS[pick].d), broke = egg.F > CRACK, lost = Math.round((1 - (hit.E1 + hit.E2) / hit.E) * 100);
  const { cheer, view } = useGoals("force", [
    { t: "৮০ কেজির বাক্স নড়াও", ok: step === "push" && pick === 2 && box.a > 0 },
    { t: "ধাক্কার পর বাঁ গাড়ি পুরো থামাও", ok: step === "hit" && Math.abs(hit.v1) < 0.001 },
    { t: "৩ মিটার থেকে ফেলেও ডিম বাঁচাও", ok: step === "egg" && at === 3 && !broke },
  ]);
  const [big, small, hint] = step === "push" ? [box.a ? `${one(box.a)} মি/সে²` : "নড়ছে না", `ঠেলা ${bn(at)}, ঘর্ষণ ${bn(Math.round(box.rub))}, বাকি ${bn(at - Math.round(box.rub))} নিউটন`, box.a ? "বাকি বলটুকুই বাক্সের বেগ বাড়ায়। নড়ে গেলে ঘর্ষণ কমে যায়, তাই শুরুটাই সবচেয়ে কঠিন।" : at ? `ঘর্ষণ ঠিক ঠেলার সমান হয়ে আটকে রাখে। এই বাক্স নড়াতে ${bn(Math.round(box.most))} নিউটনের বেশি লাগে।` : "কেউ ঠেলছে না, তাই ঘর্ষণও নেই। ঠেলা শুরু হলে তবেই ঘর্ষণ বাধা দেয়।"]
    : step === "hit" ? [`ভরবেগ ${one(hit.p)}`, `পরেও তাই: বাঁ ${one(hit.p1)}, ডান ${one(hit.p2)}`, hit.v1 === hit.v2 ? `দুটো একসঙ্গে ${one(hit.v1)} মি/সে যায়। গতিশক্তি ${bn(lost)}% কমেছে, ভরবেগ একটুও না।` : `বাঁ গাড়ি ${one(hit.v1)}, ডান গাড়ি ${one(hit.v2)} মি/সে। ${lost ? `গতিশক্তি ${bn(lost)}% কমেছে, ভরবেগ একটুও না।` : hit.v1 < 0 ? "ঋণাত্মক মানে উল্টো দিকে ফিরেছে।" : "ভরবেগ আর গতিশক্তি দুটোই অটুট।"}`]
    : [`${bn(Math.round(egg.F))} নিউটন`, `${one(egg.t * 1000)} মিলিসেকেন্ডে থামে, ${broke ? "ডিম ভাঙল" : "ডিম বাঁচল"}`, "থামতে যত বেশি সময়, ধাক্কা তত কম। ৪০ নিউটনে ভাঙে ধরা হয়েছে, আনুমানিক।"];
  const chips = step === "push" ? CRATES.map((m) => `${bn(m)} কেজি`) : (step === "hit" ? BUMPS : BEDS).map((b) => b.name), set = (v: number) => { setAt(v); setOn(true); };
  return (
    <LabStage subject="physics" make={makeForce} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, run, set }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{BLOWS.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "push" ? `ঠেলা: ${bn(at)} নিউটন` : step === "hit" ? `বাঁ গাড়ির ভর: ${bn(at)} কেজি` : `উচ্চতা: ${bn(at)} মিটার`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(e) => set(+e.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={step === "push" ? "বাক্সের ভর" : step === "hit" ? "কেমন ধাক্কা" : "কিসের ওপর পড়বে"}>{chips.map((n, i) => <button key={n} aria-pressed={pick === i} onClick={() => { setPick(i); setOn(true); }}>{n}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setOn(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`frc${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}

const FLIES: [Fly, string, number, number][] = [["wing", "ডানা", 4, 1], ["rise", "উড়াল দাও", 70, 1], ["glide", "ইঞ্জিন বন্ধ", 2, 0]];
function FlightLab() {
  const calm = useQuiet(), [step, setStep] = useState<Fly>("wing"), [at, setAt] = useState(4), [pick, setPick] = useState(1), [on, setOn] = useState<boolean | null>(null);
  const run = on ?? !calm, [low, high, by] = DIAL[step], wing = step === "wing", rise = step === "rise", kg = Math.round(liftOf(SPEEDS[pick], at) / DOWN / 10) * 10, dash = rise ? takeoff(at, LOADS[pick].m) : null, need = Math.round(leave(LOADS[pick].m) * 3.6), far = ratio(pick, at), deg = bn(at).replace("-", "−");
  const { cheer, view } = useGoals("flight", [
    { t: "সবচেয়ে বেশি লিফটের কোণ খোঁজো", ok: wing && at === STALL },
    { t: "বোঝাই প্লেনটা মাটি থেকে ওড়াও", ok: rise && pick === 2 && !!dash?.off },
    { t: "ছোট প্লেনে ৯ কিমি ভেসে যাও", ok: step === "glide" && pick === 0 && far >= 9 },
  ]);
  const [big, small, hint] = wing ? [`${bn(kg).replace("-", "−")} কেজি`, `ঘণ্টায় ${bn(SPEEDS[pick])} কিমিতে, ${kg >= 1000 ? "প্লেন ভেসে থাকে" : "প্লেনের জন্য কম"}`, at > STALL ? "কোণ বেশি হলে ওপরের বাতাস ডানা ছেড়ে ছিঁড়ে যায়, লিফট পড়ে যায়। এর নাম স্টল।" : "ওপরের বাতাস দ্রুত, চাপ কম। ডানা বাতাসকে নিচে ঠেলে, বাতাস ডানাকে ওপরে।"]
    : dash ? [dash.off ? `${bn(Math.round(dash.off))} মিটার` : "ওড়া হলো না", dash.off ? `${bn(Math.round(dash.took))} সেকেন্ড দৌড়, বেগ ${bn(need)} কিমি/ঘণ্টা` : `দরকার ছিল ${bn(need)} কিমি/ঘণ্টা`, "লিফট ওজনের সমান হলেই মাটি ছাড়ে। ওজন বেশি হলে বেগও বেশি লাগে।"]
    : [`${bn(far.toFixed(1))} কিমি`, "১ কিমি উঁচু থেকে, ইঞ্জিন ছাড়াই", "লিফট বাধার যত গুণ, উচ্চতার তত গুণ দূরে যায়। খুব কম বা খুব বেশি কোণ, দুটোই খারাপ।"];
  const chips = wing ? SPEEDS.map((v) => `${bn(v)} কিমি`) : rise ? LOADS.map((l) => l.name) : PLANES.map((q) => q.name), set = (v: number) => { setAt(v); setOn(true); };
  return (
    <LabStage subject="physics" make={makeFlight} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, run, set }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{FLIES.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{rise ? `ইঞ্জিনের জোর: ${bn(at)}%` : `ডানার কোণ: ${deg}°`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(e) => set(+e.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={wing ? "বাতাসের বেগ" : rise ? "কত ওজন" : "কোন প্লেন"}>{chips.map((n, i) => <button key={n} aria-pressed={pick === i} onClick={() => { setPick(i); setOn(true); }}>{n}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setOn(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`fly${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}

const WARMS: [Warm, string, number, number][] = [["mix", "তাপ মেশাও", 80, 0], ["mess", "এলোমেলো", 60, 1], ["engine", "ইঞ্জিন", 200, 1]];
/** সব কণা একসঙ্গে নিজের পাশে থাকার সম্ভাবনা, ২ⁿ বারে ১ বার, পড়ার মতো করে */
const odds = (n: number) => { const all = 2 ** n; return n <= 9 ? `${bn(all)} বারে ১ বার` : n <= 16 ? `${bn(Math.floor(all / 1e3))} হাজারে ১ বার` : n <= 23 ? `${bn(Math.floor(all / 1e5))} লাখে ১ বার` : n <= 30 ? `${bn(Math.floor(all / 1e7))} কোটিতে ১ বার` : `১-এর পর ${bn(Math.floor(n * Math.log10(2)))}টা শূন্য, তাতে ১`; };
function HeatLab() {
  const calm = useQuiet(), [step, setStep] = useState<Warm>("mix"), [at, setAt] = useState(80), [pick, setPick] = useState(0), [on, setOn] = useState<boolean | null>(null), [mess, setMess] = useState({ home: 1, back: false });
  const run = on ?? !calm, [low, high, by] = WARMTH[step], one = (n: number) => bn((Math.round(n * 10) / 10).toFixed(1)).replace("-", "−"), e = blend(at, pick), kj = one(Math.abs(e.Q) / 1000), work = carnot(at, SINKS[pick]) * 100, it = pick === 2 ? "থলে" : STUFF[pick].name;
  const { cheer, view } = useGoals("heat", [
    { t: "মিশিয়ে ঠিক ৪০° বানাও", ok: step === "mix" && Math.abs(e.T - 40) < 0.5 },
    { t: "সব কণা আবার নিজের ঘরে ফেরাও", ok: step === "mess" && mess.back },
    { t: "অর্ধেক তাপ কাজে লাগাও", ok: step === "engine" && work >= 50 },
  ]);
  const [big, small, hint] = step === "mix" ? [`${one(e.T)}°সে`, Math.abs(e.Q) < 1 ? "দুটোই ২০°, তাই তাপ নড়ে না" : e.Q > 0 ? `${it} থেকে পানিতে গেল ${kj} কিলোজুল` : `পানি থেকে ${["লোহায়", "কাচে", "থলেতে"][pick]} গেল ${kj} কিলোজুল`, Math.abs(e.Q) < 1 ? "তাপ যায় শুধু তাপমাত্রা আলাদা হলে। সমান হলেই সব থেমে যায়।" : `এনট্রপি একদিকে ${one(Math.min(Math.abs(e.own), Math.abs(e.pool)))} কমে, অন্যদিকে ${one(Math.max(e.own, e.pool))} বাড়ে। মোট বাড়ে, তাই উল্টোটা হয় না।`]
    : step === "mess" ? [`${bn(Math.round(mess.home * 100))}% ঘরে`, `সব ফেরা: ${odds(at)}`, "ফেরা নিষেধ না, শুধু এলোমেলো থাকার উপায় অনেক বেশি। কণা কমিয়ে দেখো।"]
    : [`${one(work)}%`, `১০০ জুল তাপে বড়জোর ${bn(Math.round(work))} জুল কাজ`, "এটা সবচেয়ে ভালো ইঞ্জিনের সীমা। আসল গাড়ির ইঞ্জিন পারে মোটামুটি ২০ থেকে ৩৫%।"];
  const chips = step === "mix" ? STUFF.map((q) => q.name) : step === "mess" ? ["এক পাশে", "দুই রং", "ধীর-দ্রুত"] : SINKS.map((q) => `${bn(q)}°সে`), fresh = () => setMess({ home: 1, back: false }), set = (v: number) => { setAt(v); setOn(true); fresh(); };
  return (
    <LabStage subject="physics" make={makeHeat} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, run, set, tell: (home, back) => setMess((o) => (Math.round(o.home * 100) === Math.round(home * 100) && (o.back || !back) ? o : { home, back: o.back || back })) }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{WARMS.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); fresh(); }}>{title}</button>)}</div>
      <div className="read"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "mix" ? `${it} শুরুতে: ${bn(at)}°সে` : step === "mess" ? `কণা: ${bn(at)}টা` : `আগুনের তাপমাত্রা: ${bn(at)}°সে`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(q) => set(+q.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={step === "mix" ? "কী ডোবাবে" : step === "mess" ? "শুরুতে কীভাবে সাজানো" : "ঠান্ডা দিকের তাপমাত্রা"}>{chips.map((n, i) => <button key={n} aria-pressed={pick === i} onClick={() => { setPick(i); setOn(true); fresh(); }}>{n}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setOn(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`heat${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}

const SHOVES: [Shove, string, number, number][] = [["throw", "ছুড়ে মারো", 3, 1], ["lift", "মাটি ছাড়ো", 1200, 1], ["orbit", "কক্ষপথে", 80, 0]];
function ThrustLab() {
  const calm = useQuiet(), [step, setStep] = useState<Shove>("throw"), [at, setAt] = useState(3), [pick, setPick] = useState(1), [on, setOn] = useState<boolean | null>(null);
  const run = on ?? !calm, [low, high, by] = PUSHES[step], v = recoil(at, pick), secs = AWAY / v, F = thrustOf(at, pick), W = MASS * FALLING, dv = gain(at, pick + 1), safe = v > 0 && secs <= BREATH;
  const { cheer, view } = useGoals("thrust", [
    { t: "২ কেজি ছুড়ে জাহাজে ফেরো", ok: step === "throw" && pick === 1 && safe },
    { t: "রকেট মাটি থেকে তোলো", ok: step === "lift" && F > W },
    { t: "কক্ষপথে পৌঁছাও", ok: step === "orbit" && dv >= NEED },
  ]);
  const [big, small, hint] = step === "throw" ? [`${bn(v.toFixed(2))} মি/সে`, `ফিরতে ${bn(Math.ceil(secs))} সেকেন্ড, অক্সিজেন ৬০-এর`, "একদিকে কিছু ছুড়লে নিজে উল্টো দিকে যাও। বাতাস বা মাটি লাগে না, রকেটেও তাই।"]
    : step === "lift" ? [`${bn(Math.round(F / FALLING / 1000))} টন ঠেলা`, F > W ? `ওজন ৫৫০ টন, ত্বরণ ${bn((F / MASS - FALLING).toFixed(1))} মি/সে²` : "ওজন ৫৫০ টন, তাই নড়ে না", "রকেট বাতাসকে না, নিজের গ্যাসকে ঠেলে। আসল ফ্যালকন ৯: ৫৪৯ টন, ঠেলা ৭৭৬ টন।"]
    : [`${bn(dv.toFixed(1))} কিমি/সে`, `আসল মাল মোট ভরের ${bn((cargo(at) * 100).toFixed(1))}%`, dv - WASTE >= ESCAPE ? "এত বেগে পৃথিবীর টান আর ধরে রাখতে পারে না।" : pick === 0 ? "এক ধাপে খালি ট্যাংকও শেষ পর্যন্ত বইতে হয়। এই হিসাবে তাই এক ধাপে কক্ষপথ হয় না।" : "খালি ট্যাংক ফেলে দিলে বাকিটা হালকা হয়, তাই একই জ্বালানিতে বেশি বেগ মেলে।"];
  const chips = step === "throw" ? TOOLS.map((q) => q.name) : step === "lift" ? FUELS.map((q) => q.name) : ["১ ধাপ", "২ ধাপ", "৩ ধাপ"], set = (q: number) => { setAt(q); setOn(true); };
  return (
    <LabStage subject="physics" make={makeThrust} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, run, set }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{SHOVES.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "throw" ? `ছোড়ার বেগ: ${bn(at)} মি/সে` : step === "lift" ? `সেকেন্ডে গ্যাস: ${bn(at)} কেজি` : `জ্বালানি: মোট ভরের ${bn(at)}%`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(q) => set(+q.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={step === "throw" ? "কী ছুড়বে" : step === "lift" ? "কোন জ্বালানি" : "কয় ধাপের রকেট"}>{chips.map((n, i) => <button key={n} aria-pressed={pick === i} onClick={() => { setPick(i); setOn(true); }}>{n}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setOn(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`thr${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}

const FLOWS: [Flow, string, number, number][] = [["deep", "গভীরে নামো", 4, 0], ["press", "গাড়ি তোলো", 100, 0], ["pipe", "সরু নল", 70, 1]];
function FluidLab() {
  const calm = useQuiet(), [step, setStep] = useState<Flow>("deep"), [at, setAt] = useState(4), [pick, setPick] = useState(0), [on, setOn] = useState<boolean | null>(null);
  const run = on ?? !calm, [low, high, by] = DEPTHS[step], P = under(at, pick), size = shrink(at, pick), out = at * TIMES[pick], fast = rush(INLET[pick], at), left = gauge(INLET[pick], at) / 1000;
  const { cheer, view } = useGoals("fluid", [
    { t: "বেলুনটা ঠিক অর্ধেক করো", ok: step === "deep" && Math.abs(size - 0.5) < 0.01 },
    { t: "২০০ নিউটনেই গাড়ি তোলো", ok: step === "press" && at <= 200 && out >= CAR },
    { t: "নলে বাইরের বাতাস টেনে আনো", ok: step === "pipe" && left < 0 },
  ]);
  const [big, small, hint] = step === "deep" ? [`চাপ ${bn((P / SKY).toFixed(1))} গুণ`, `${bn(Math.round(P / 1000))} কিলোপ্যাসকেল, বেলুন ${bn(Math.round(size * 100))}%`, "যত গভীরে, মাথার ওপর তত পানি। চাপ আসে সব দিক থেকে, তাই বেলুন ছোট হয়।"]
    : step === "press" ? [`${bn(out)} N`, `তোমার জোরের ${bn(TIMES[pick])} গুণ, গাড়ি ${out >= CAR ? "ওঠে" : "নড়ে না"}`, `জোর ${bn(TIMES[pick])} গুণ, কিন্তু ${bn(STROKE * 100)} সেমি চাপলে গাড়ি ওঠে মোটে ${bn((STROKE * 1000) / TIMES[pick])} মিমি। শক্তি বাড়ে না।`]
    : [`${bn(fast.toFixed(1))} মি/সে`, `বেগ ${bn((fast / INLET[pick]).toFixed(1))} গুণ, চাপ ${bn((gauge(INLET[pick], 100) / 1000 - left).toFixed(1))} কিলোপ্যাসকেল কম`, left < 0 ? "চাপ বাতাসের চেয়েও কম, তাই বাতাস ঢুকে পড়ছে। স্প্রে বোতল এভাবেই তরল টানে।" : "একই পানি সরু পথে যেতে জোরে ছোটে। বেগ যেখানে বেশি, চাপ সেখানে কম।"];
  const chips = step === "deep" ? SEAS.map((q) => q.name) : step === "press" ? TIMES.map((q) => `${bn(q)} গুণ বড়`) : ["আস্তে", "মাঝারি", "জোরে"], set = (v: number) => { setAt(v); setOn(true); };
  return (
    <LabStage subject="physics" make={makeFluid} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, run, set }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{FLOWS.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "deep" ? `গভীরতা: ${bn(at)} মিটার` : step === "press" ? `ঠেলা: ${bn(at)} নিউটন` : `সরু জায়গা: নলের ${bn(at)}% চওড়া`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(q) => set(+q.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={step === "deep" ? "কোন পানি" : step === "press" ? "বড় পিস্টন কত বড়" : "পানির বেগ"}>{chips.map((n, i) => <button key={n} aria-pressed={pick === i} onClick={() => { setPick(i); setOn(true); }}>{n}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setOn(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`flu${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}

const BLASTS: [Gust, string, number, number][] = [["drag", "বাতাসের বাধা", 80, 0], ["fall", "প্যারাস্যুট", 0, 1], ["kick", "ফ্রি কিক", 0, 1]];
const ENDS = { goal: "গোল!", wall: "দেয়ালে লাগে", wide: "বাইরে যায়", saved: "ধরা পড়ে" };
function AirLab() {
  const calm = useQuiet(), [step, setStep] = useState<Gust>("drag"), [at, setAt] = useState(80), [pick, setPick] = useState(0), [on, setOn] = useState<boolean | null>(null);
  const run = on ?? !calm, [low, high, by] = GUSTS[step], F = resist(at, pick), v = settle(at, pick), shot = step === "kick" ? kick(at, pick) : null, two = (n: number) => bn(n.toFixed(n < 1 ? 2 : 1));
  const { cheer, view } = useGoals("air", [
    { t: "১২০ বেগেও বাধা ১-এর নিচে রাখো", ok: step === "drag" && at >= 120 && F < 1 },
    { t: "১০০ কেজির মানুষকে নিরাপদে নামাও", ok: step === "fall" && pick === 2 && v < SAFE },
    { t: "দেয়াল ঘুরিয়ে গোল দাও", ok: shot?.end === "goal" },
  ]);
  const [big, small, hint] = step === "drag" ? [`${two(F)} নিউটন`, ["একই চওড়া বলের ২.৫ গুণ", "একই চওড়া থালার অর্ধেকেরও কম", "একই চওড়া বলের ৯ ভাগের ১ ভাগ"][pick], pick === 2 ? "লম্বা লেজের গায়ে লেগে বাতাস শান্তভাবে মেলে। মাছ আর প্লেনের গড়ন তাই এমন।" : "পেছনে বাতাস যত এলোমেলো, বাধা তত বেশি। বেগ দ্বিগুণ হলে বাধা চার গুণ।"]
    : step === "fall" ? [`${bn(v.toFixed(1))} মি/সে`, v < SAFE ? "এই বেগে নিরাপদে নামা যায়" : `ঘণ্টায় ${bn(Math.round(v * 3.6))} কিমি, নামার জন্য বেশি`, "বেগ বাড়লে বাধা বাড়ে। বাধা ওজনের সমান হলেই বেগ আর বাড়ে না, এটাই শেষ বেগ।"]
    : [ENDS[shot!.end], `বল বাঁকে ${bn(Math.abs(shot!.bend).toFixed(1))} মিটার`, at < 0 ? "উল্টো ঘূর্ণিতে বল গোল থেকে আরও দূরে যায়। অন্য দিকে ঘোরাও।" : "ঘূর্ণি বাতাসকে একদিকে ঠেলে, বাতাস বলকে উল্টো দিকে। এর নাম ম্যাগনাস প্রভাব।"];
  const chips = step === "drag" ? SHAPES.map((q) => q.name) : step === "fall" ? FOLKS.map((q) => `${bn(q)} কেজি`) : PACE.map((q) => `${bn(q)} কিমি`), set = (q: number) => { setAt(q); setOn(true); };
  return (
    <LabStage subject="physics" make={makeAir} cheer={cheer} label={`${big}। ${small}`} p={{ step, at, pick, run, set }}>
      <div className="choices thirds" role="group" aria-label="ধাপ">{BLASTS.map(([k, title, from, which]) => <button key={k} aria-pressed={step === k} onClick={() => { setStep(k); setAt(from); setPick(which); setOn(null); }}>{title}</button>)}</div>
      <div className="read" aria-live="polite"><b>{big}</b><span>{small}</span></div>
      <label className="field"><span>{step === "drag" ? `বেগ: ঘণ্টায় ${bn(at)} কিমি` : step === "fall" ? (at ? `প্যারাস্যুট: ${bn(at)} মিটার চওড়া` : "প্যারাস্যুট: নেই") : `ঘূর্ণি: সেকেন্ডে ${bn(at).replace("-", "−")} পাক`}</span><Range min={String(low)} max={high} step={String(by)} value={at} onChange={(q) => set(+q.target.value)} /></label>
      <div className="choices thirds" role="group" aria-label={step === "drag" ? "আকার" : step === "fall" ? "কত ওজনের মানুষ" : "কিকের বেগ, ঘণ্টায়"}>{chips.map((n, i) => <button key={n} aria-pressed={pick === i} onClick={() => { setPick(i); setOn(true); }}>{n}</button>)}</div>
      <div className="duo"><div className="choices"><button className="main" onClick={() => setOn(!run)}>{run ? "থামাও" : "চালাও"}</button></div><div className="eq same"><LabTex id={`air${step}`} /></div></div>
      {view}
      <p className="hint">{hint}</p>
    </LabStage>
  );
}

const MAP: Record<LabId, () => React.ReactElement> = { ph: PhLab, pendulum: PendulumLab, fraction: FractionLab, genes: GenesLab, atom: AtomLab, cannon: CannonLab, light: LightLab, gas: GasLab, doppler: DopplerLab, motion: MotionLab, force: ForceLab, flight: FlightLab, heat: HeatLab, thrust: ThrustLab, fluid: FluidLab, air: AirLab, magnet: MagnetLab, clock: ClockLab, wheel: WheelLab, coord: CoordLab, scale: ScaleLab, tea: TeaLab, matrix: MatrixLab, newton: NewtonLab, galton: GaltonLab, box: BoxLab, rocket: RocketLab, partial: PartialLab, fourier: FourierLab, signal: SignalLab, satellite: SatelliteLab, forest: ForestLab };
export function Lab({ id }: { id: LabId }) {
  const C = MAP[id];
  return <C />;
}
export function LabPlayground({ first = "ph" }: { first?: LabId }) {
  const [id, setId] = useState<LabId>(first), { goals } = useStore(), ready = useReady(), strip = useRef<HTMLDivElement>(null);
  // ফোনে সারিটা পাশে গড়ায়, তাই খোলা ল্যাবের কার্ডটা মাঝখানে এনে রাখে
  useEffect(() => { const row = strip.current, on = row?.querySelector<HTMLElement>("[aria-pressed=true]"); if (row && on) row.scrollTo({ left: on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2, behavior: "smooth" }); }, [id]);
  const now = LABS.find((l) => l.id === id)!.subject, shown = LABS.filter((l) => l.subject === now);
  return (
    <>
      <div className="seg labsubs" role="group" aria-label="বিষয় বাছাই">{SUBJECTS.map((s) => <button key={s.id} aria-pressed={s.id === now} onClick={() => setId(LABS.find((l) => l.subject === s.id)!.id)}>{s.name}<small>{bn(LABS.filter((l) => l.subject === s.id).length)}</small></button>)}</div>
      <div className="labtabs" data-many={shown.length > 6 || undefined} style={{ "--row": Math.ceil(shown.length / 2) } as React.CSSProperties} ref={strip} role="group" aria-label="ল্যাব বাছাই">
        {shown.map((l) => { const n = ready ? goals.filter((g) => g.startsWith(l.id + "/")).length : 0;
          return <button key={l.id} className={`labtab s-${l.subject}`} aria-pressed={l.id === id} onClick={() => setId(l.id)}><span className={`hero-bg bg-${l.subject}`} data-now /><SceneCanvas scene={`lab-${l.id}`} calm /><span className="hero-art" /><small>{l.branch}</small><strong>{l.name}</strong><span className="stars">{[0, 1, 2].map((k) => <i key={k} data-on={k < n || undefined} />)}<span className="sr">৩টার মধ্যে {bn(n)}টা চ্যালেঞ্জ শেষ</span></span></button>; })}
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
