"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { bn } from "@/lib/format";
import { LabTex } from "./LabTex";
import { LABS, subjectOf, type LabId } from "@/lib/site";

const PH = [
  { n: "লেবুর রস", v: 2.2 }, { n: "ভিনেগার", v: 2.8 }, { n: "কলা", v: 5 }, { n: "দুধ", v: 6.6 }, { n: "বিশুদ্ধ পানি", v: 7 },
  { n: "বেকিং সোডা", v: 8.3 }, { n: "সাবান পানি", v: 10 }, { n: "চুনের পানি", v: 12.4 },
];
const STOPS: [number, number[]][] = [[0, [217, 43, 43]], [2.5, [240, 99, 43]], [4.2, [245, 166, 35]], [5.6, [243, 212, 59]], [7, [75, 174, 79]], [8.7, [31, 154, 134]], [10.6, [43, 111, 208]], [12.6, [90, 63, 176]], [14, [74, 42, 148]]];
const phColor = (v: number) => {
  const i = Math.max(1, STOPS.findIndex(([p]) => p >= v));
  const [a, x] = STOPS[i - 1], [b, y] = STOPS[i], t = (v - a) / (b - a);
  return `rgb(${x.map((n, k) => Math.round(n + (y[k] - n) * t)).join(" ")})`;
};
function PhLab() {
  const [i, setI] = useState(0);
  const { n, v } = PH[i], col = phColor(v);
  return (
    <div className="lab">
      <div className="view">
        <svg viewBox="0 0 320 260" role="img" aria-label={`${n}, pH ${bn(v)}`}>
          <path d="M96 40v166a20 20 0 0 0 20 20h88a20 20 0 0 0 20-20V40" fill="var(--sf)" />
          <path d="M100 104q30 -9 60 0t60 0v102a16 16 0 0 1-16 16h-88a16 16 0 0 1-16-16z" style={{ fill: col, transition: "fill .5s" }} />
          <g fill="#fff" opacity=".55"><circle cx="130" cy="180" r="6" /><circle cx="150" cy="150" r="4" /><circle cx="186" cy="190" r="8" /><circle cx="196" cy="140" r="4" /></g>
          <path d="M88 40h12v166a16 16 0 0 0 16 16h88a16 16 0 0 0 16-16V40h12" fill="none" stroke="#9aa0ab" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
          {[80, 110, 140, 170].map((y) => <path key={y} d={`M204 ${y}h14`} stroke="#9aa0ab" strokeWidth="2.5" />)}
        </svg>
      </div>
      <div className="ctrl">
        <div className="choices" role="group" aria-label="কোনটা মেশাবে">{PH.map((p, k) => <button key={p.n} aria-pressed={k === i} onClick={() => setI(k)}>{p.n}</button>)}</div>
        <div className="read" aria-live="polite"><b>pH {bn(v)}</b><span className="mute">{v < 7 ? (v < 4 ? "বেশ অম্লীয়" : "হালকা অম্লীয়") : v === 7 ? "নিরপেক্ষ" : v < 9 ? "হালকা ক্ষারীয়" : "বেশ ক্ষারীয়"}</span></div>
        <div className="phscale"><i style={{ left: `${(v / 14) * 100}%` }} /></div>
        <p className="mute small">মানগুলো আনুমানিক, আসল জিনিসে একটু কমবেশি হয়। ৭-এর নিচে অ্যাসিড, ওপরে ক্ষার।</p>
      </div>
    </div>
  );
}

const G = [{ n: "পৃথিবী", g: 9.81 }, { n: "মঙ্গল", g: 3.71 }, { n: "চাঁদ", g: 1.62 }];
function PendulumLab() {
  const [L, setL] = useState(100);
  const [w, setW] = useState(0);
  const [run, setRun] = useState(true);
  const T = 2 * Math.PI * Math.sqrt(L / 100 / G[w].g), y = 20 + 45 + L * 0.8;
  return (
    <div className="lab">
      <div className="view">
        <svg viewBox="0 0 320 270" role="img" aria-label="দুলতে থাকা দোলক">
          <path d="M110 18h100" stroke="var(--ink)" strokeWidth="6" strokeLinecap="round" />
          <path d="M160 20V262" stroke="var(--c)" strokeWidth="1.5" strokeDasharray="4 6" opacity=".6" />
          <g className="swing" key={`${w}`} style={{ "--t": `${T / 2}s`, animationPlayState: run ? "running" : "paused" } as React.CSSProperties}>
            <path d={`M160 20V${y}`} stroke="var(--mute)" strokeWidth="2.5" /><circle cx="160" cy={y} r="19" fill="var(--c)" /><circle cx="153" cy={y - 7} r="5" fill="#fff" opacity=".6" />
          </g>
        </svg>
      </div>
      <div className="ctrl">
        <label className="field">সুতার দৈর্ঘ্য: {bn(L)} সেমি<input type="range" min="25" max="200" step="5" value={L} onChange={(e) => setL(+e.target.value)} /></label>
        <div className="choices" role="group" aria-label="কোথায়">{G.map((x, i) => <button key={x.n} aria-pressed={i === w} onClick={() => setW(i)}>{x.n}</button>)}</div>
        <div className="read" aria-live="polite"><b>{bn(T.toFixed(2))} সে.</b><span className="mute">একবার দুলে ফিরে আসার সময়</span></div>
        <div className="eq"><LabTex id="pendulum" /></div>
        <div className="choices"><button onClick={() => setRun(!run)}>{run ? "থামাও" : "চালাও"}</button><button onClick={() => { setL(50); setW(0); }}>৫০ সেমি</button><button onClick={() => { setL(200); setW(0); }}>২০০ সেমি</button></div>
        <p className="mute small">দৈর্ঘ্য চার গুণ করলে দোলনকাল হয় দুই গুণ</p>
      </div>
    </div>
  );
}

const Frac = ({ n, d }: { n: number; d: number }) => <span className="fr"><span>{bn(n)}</span><span className="sr">/</span><span>{bn(d)}</span></span>;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
function FractionLab() {
  const [d, setD] = useState(4);
  const [on, setOn] = useState<number[]>([0]);
  const n = on.length, g = gcd(n, d) || 1;
  const flip = (k: number) => setOn(on.includes(k) ? on.filter((x) => x !== k) : [...on, k]);
  const p = (a: number) => `${(160 + 112 * Math.cos(a)).toFixed(2)} ${(130 + 112 * Math.sin(a)).toFixed(2)}`;
  return (
    <div className="lab">
      <div className="view">
        <svg viewBox="0 0 320 260" role="group" aria-label="পিৎজার টুকরো, চাপ দিয়ে বেছে নাও">
          <circle cx="160" cy="130" r="122" fill="#e0a458" />
          {Array.from({ length: d }, (_, k) => { const a = (k / d) * 2 * Math.PI - Math.PI / 2, b = ((k + 1) / d) * 2 * Math.PI - Math.PI / 2, m = (a + b) / 2, hit = on.includes(k);
            return <g key={k}><path className="slice" role="button" tabIndex={0} aria-pressed={hit} aria-label={`টুকরো ${bn(k + 1)}`} onClick={() => flip(k)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(k); } }}
              d={`M160 130L${p(a)}A112 112 0 0 1 ${p(b)}Z`} fill={hit ? "var(--c)" : "#ffe08a"} stroke="var(--halo)" strokeWidth="4" strokeLinejoin="round" />
              <circle cx={(160 + 74 * Math.cos(m)).toFixed(2)} cy={(130 + 74 * Math.sin(m)).toFixed(2)} r="8" fill={hit ? "#fff" : "#dd4a22"} opacity=".85" pointerEvents="none" /></g>; })}
        </svg>
      </div>
      <div className="ctrl">
        <label className="field">মোট কত টুকরো: {bn(d)}<input type="range" min="2" max="12" value={d} onChange={(e) => { const v = +e.target.value; setD(v); setOn(on.filter((k) => k < v)); }} /></label>
        <div className="read" aria-live="polite"><b><Frac n={n} d={d} /></b><span className="mute">{n === 0 ? "এখনো কিছু নাওনি" : n === d ? "পুরো পিৎজা!" : <>শতকরা {bn(Math.round((n / d) * 100))} ভাগ{g > 1 && <>, মানে <Frac n={n / g} d={d / g} /></>}</>}</span></div>
        <div className="choices"><button onClick={() => { setD(4); setOn([0, 1]); }}>২/৪ বানাও</button><button onClick={() => { setD(8); setOn([0, 1, 2, 3]); }}>৪/৮ বানাও</button><button onClick={() => setOn([])}>মুছে দাও</button></div>
        <p className="mute small">পিৎজার টুকরোয় চাপ দাও, নীল টুকরোগুলো তোমার।</p>
      </div>
    </div>
  );
}

const Pea = ({ tall }: { tall: boolean }) => (
  <svg viewBox="0 0 40 60" aria-hidden="true"><path d={`M20 58V${tall ? 6 : 34}`} stroke="var(--c2)" strokeWidth="4" strokeLinecap="round" />
    {(tall ? [14, 28, 42] : [42]).map((y) => <g key={y} fill="var(--c)"><ellipse cx="12" cy={y} rx="8" ry="4.5" transform={`rotate(25 12 ${y})`} /><ellipse cx="28" cy={y} rx="8" ry="4.5" transform={`rotate(-25 28 ${y})`} /></g>)}</svg>
);
function GenesLab() {
  const [a, setA] = useState("Tt");
  const [b, setB] = useState("Tt");
  const kids = [...a].flatMap((x) => [...b].map((y) => [x, y].sort().join("")));
  const tall = kids.filter((k) => k.includes("T")).length;
  const pick = (label: string, v: string, set: (s: string) => void) => (
    <div><p style={{ fontWeight: 500, marginBottom: 6 }}>{label}</p><div className="choices" role="group" aria-label={label}>{["TT", "Tt", "tt"].map((x) => <button key={x} aria-pressed={v === x} onClick={() => set(x)}>{x}</button>)}</div></div>
  );
  return (
    <div className="lab">
      <div className="view"><div className="punnett"><span />{[...b].map((x, i) => <b key={i}>{x}</b>)}{[...a].map((x, r) => [<b key={`h${r}`}>{x}</b>, ...[0, 1].map((k) => { const g = kids[r * 2 + k]; return <div key={`${r}${k}`}><Pea tall={g.includes("T")} />{g}, {g.includes("T") ? "লম্বা" : "খাটো"}</div>; })])}</div></div>
      <div className="ctrl">
        {pick("প্রথম গাছ (পাশের সারি)", a, setA)}{pick("দ্বিতীয় গাছ (ওপরের সারি)", b, setB)}
        <div className="read" aria-live="polite"><b>{bn(tall * 25)}%</b><span className="mute">লম্বা হওয়ার সম্ভাবনা</span></div>
        <p className="mute small">T (লম্বা) প্রকট, t (খাটো) প্রচ্ছন্ন। একটা T থাকলেই গাছ লম্বা হয়।</p>
      </div>
    </div>
  );
}

const MAP: Record<LabId, () => React.ReactElement> = { ph: PhLab, pendulum: PendulumLab, fraction: FractionLab, genes: GenesLab };
export function Lab({ id }: { id: LabId }) {
  const C = MAP[id];
  return <C />;
}
export function LabPlayground({ first = "ph" }: { first?: LabId }) {
  const [id, setId] = useState<LabId>(first);
  const cur = LABS.find((l) => l.id === id)!;
  return (
    <>
      <div className="labtabs" role="group" aria-label="ল্যাব বাছাই">
        {LABS.map((l) => <button key={l.id} className={`card s-${l.subject}`} aria-pressed={l.id === id} onClick={() => setId(l.id)}><span className="tag">{subjectOf(l.subject).name}</span><strong>{l.name}</strong><span className="mute small">{l.blurb}</span></button>)}
      </div>
      <div className={`card s-${cur.subject}`}><Lab id={id} /></div>
    </>
  );
}
/** ল্যাবের পাতা: ঠিকানায় ?lab=ph থাকলে সেই ল্যাবটাই আগে খোলে */
export function LabsPage() {
  const want = useSearchParams().get("lab");
  const id = LABS.find((l) => l.id === want)?.id ?? "pendulum";
  return <LabPlayground key={id} first={id} />;
}
