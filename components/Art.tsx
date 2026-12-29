"use client";
import { useId } from "react";

/** প্রতিটি কোর্সের ছবি কোডে আঁকা। রং আসে বিষয়ের CSS ভ্যারিয়েবল (--c, --c2, --cs) থেকে। */
export function Art({ name }: { name: string }) {
  const id = "a" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const H = `url(#${id}h)`, G = `url(#${id}g)`, S = `url(#${id}s)`;
  const c = "var(--c)", c2 = "var(--c2)", cs = "var(--cs)";
  const line = { fill: "none", stroke: c, strokeWidth: 2 } as const;

  const scenes: Record<string, React.ReactNode> = {
    count: <>{[1, 2, 3, 4, 5].map((n, i) => Array.from({ length: n }, (_, k) =>
      <rect key={`${n}${k}`} x={62 + i * 41} y={138 - k * 25} width="33" height="21" rx="7" fill={i === 4 ? G : i % 2 ? H : cs} />))}</>,
    pie: <>
      <circle cx="152" cy="92" r="60" fill={cs} />
      {[0, 1, 2, 3, 4, 5].map((k) => { const a = (k * 60 * Math.PI) / 180, b = ((k + 1) * 60 * Math.PI) / 180, o = k === 5 ? 14 : 0, m = (a + b) / 2;
        const X = 152 + o * Math.cos(m), Y = 92 + o * Math.sin(m), f = (v: number) => v.toFixed(1);
        return <path key={k} d={`M${f(X)} ${f(Y)}L${f(X + 58 * Math.cos(a))} ${f(Y + 58 * Math.sin(a))}A58 58 0 0 1 ${f(X + 58 * Math.cos(b))} ${f(Y + 58 * Math.sin(b))}Z`} fill={k === 5 ? G : H} stroke="#fff" strokeWidth="3" />; })}</>,
    balance: <>
      <path d="M160 48v92M124 142h72" stroke={c2} strokeWidth="5" strokeLinecap="round" />
      <path d="M84 62L236 62" stroke={c} strokeWidth="5" strokeLinecap="round" /><circle cx="160" cy="50" r="8" fill={G} />
      <path d="M84 62l-26 44h52zM236 62l-26 44h52z" {...line} strokeWidth="1.5" />
      <path d="M54 106h60a30 20 0 0 1-60 0zM206 106h60a30 20 0 0 1-60 0z" fill={G} />
      <rect x="66" y="80" width="26" height="26" rx="6" fill={H} /><text x="79" y="99" textAnchor="middle" fontSize="19" fontStyle="italic" fill={c2} fontFamily="Georgia,serif" stroke="#fff" strokeWidth="4" paintOrder="stroke">x</text>
      {[0, 1, 2].map((k) => <circle key={k} cx={222 + k * 14} cy="99" r="7" fill={k === 1 ? c : cs} />)}</>,
    triangle: <>
      <path d="M70 140L250 140L250 44Z" fill={H} /><path d="M70 140L250 140L250 44Z" {...line} strokeWidth="3" strokeLinejoin="round" />
      <path d="M236 140v-14h14" {...line} /><path d="M116 140a46 46 0 0 0-5.5-21.7" {...line} strokeWidth="3" />
      <circle cx="250" cy="44" r="7" fill={G} /><circle cx="70" cy="140" r="7" fill={G} /></>,
    curve: <>
      <path d="M70 34v112h190" stroke={cs} strokeWidth="3" fill="none" />
      <path d="M74 140C140 138 176 118 244 42L244 144L74 144Z" fill={H} /><path d="M74 140C140 138 176 118 244 42" {...line} strokeWidth="4" strokeLinecap="round" />
      <path d="M112 152L244 66" stroke={c2} strokeWidth="2" strokeDasharray="5 5" /><circle cx="178" cy="109" r="8" fill={G} stroke="#fff" strokeWidth="3" /></>,
    primes: <>{Array.from({ length: 60 }, (_, i) => { const n = i + 1; const p = n > 1 && ![2, 3, 5, 7].some((d) => n !== d && n % d === 0);
      return <rect key={n} x={57 + (i % 12) * 17.5} y={46 + Math.floor(i / 12) * 19} width="13" height="13" rx="4.5" fill={p ? G : cs} />; })}</>,
    daynight: <>
      <circle cx="160" cy="90" r="54" fill={H} /><path d="M160 36a54 54 0 0 1 0 108z" fill={G} />
      <circle cx="62" cy="90" r="17" fill={c} />{[-60, -30, 0, 30, 60].map((a) => <path key={a} d="M86 90h12" stroke={c} strokeWidth="4" strokeLinecap="round" transform={`rotate(${a} 62 90)`} />)}
      <path d="M262 74a17 17 0 1 0 10 28 14 14 0 0 1-10-28z" fill={c2} /></>,
    magnet: <>
      {[34, 52, 70].map((r) => <path key={r} d={`M${160 - r} 66A${r} ${r * 0.62} 0 0 1 ${160 + r} 66`} {...line} strokeWidth="1.5" opacity=".6" />)}
      <path d="M110 66v36a50 50 0 0 0 100 0V66h-30v36a20 20 0 0 1-40 0V66z" fill={G} />
      <rect x="110" y="66" width="30" height="20" fill="#fff" stroke={c} strokeWidth="2" /><rect x="180" y="66" width="30" height="20" fill="#fff" stroke={c} strokeWidth="2" /></>,
    motion: <>
      <path d="M50 142h224" stroke={cs} strokeWidth="4" strokeLinecap="round" />
      <path d="M66 134Q150 -34 250 134Z" fill={H} opacity=".75" /><path d="M66 134Q150 -34 250 134" {...line} strokeDasharray="2 8" strokeWidth="3" strokeLinecap="round" />
      {[[66, 134, 6], [103, 76, 8], [156, 50, 11]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i === 2 ? G : c} opacity={0.4 + i * 0.3} />)}
      <path d="M170 50h34m-9-7l9 7-9 7" {...line} stroke={c2} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></>,
    quantum: <>
      <path d="M36 90C56 90 60 78 72 78S88 108 102 108 116 50 132 50 146 136 160 136 176 44 190 44 206 116 220 116 234 80 246 80 262 90 284 90" {...line} strokeWidth="4" />
      <path d="M36 90C90 88 116 26 160 26S230 88 284 90C230 92 204 154 160 154S90 92 36 90Z" fill={H} opacity=".45" /><circle cx="160" cy="90" r="11" fill={G} stroke="#fff" strokeWidth="3" /></>,
    colors: <g style={{ mixBlendMode: "multiply" }}><circle cx="136" cy="74" r="40" fill={c} opacity=".85" /><circle cx="184" cy="74" r="40" fill="#ffb81f" opacity=".85" /><circle cx="160" cy="114" r="40" fill="#1f7bff" opacity=".75" /></g>,
    atom: <>
      {[0, 60, 120].map((a) => <ellipse key={a} cx="160" cy="90" rx="86" ry="28" {...line} transform={`rotate(${a} 160 90)`} />)}
      <circle cx="152" cy="86" r="11" fill={G} /><circle cx="168" cy="86" r="11" fill={cs} stroke={c} /><circle cx="160" cy="99" r="11" fill={G} />
      <circle cx="246" cy="90" r="7" fill={c2} /><circle cx="117" cy="15.5" r="7" fill={c2} /><circle cx="117" cy="164.5" r="7" fill={c2} /></>,
    flask: <>
      <path d="M143 34h34M148 34v40l-40 62a10 10 0 0 0 9 15h86a10 10 0 0 0 9-15l-40-62V34" {...line} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M131 104h58l20 32a8 8 0 0 1-7 11h-84a8 8 0 0 1-7-11z" fill={G} /><circle cx="150" cy="124" r="5" fill="#fff" opacity=".7" /><circle cx="170" cy="133" r="7" fill="#fff" opacity=".5" /><circle cx="163" cy="84" r="5" fill={c} /><circle cx="157" cy="66" r="3.5" fill={c} />
      {[0, 1, 2, 3, 4].map((k) => <rect key={k} x="246" y={50 + k * 20} width="22" height="14" rx="5" fill={k === 3 ? G : k % 2 ? H : cs} />)}</>,
    benzene: <>{[[112, 90], [170.9, 90], [229.8, 90]].map(([x, y], i) => { const pts = Array.from({ length: 6 }, (_, k) => { const a = (Math.PI / 3) * k + Math.PI / 6; return `${(x + 34 * Math.cos(a)).toFixed(1)},${(y + 34 * Math.sin(a)).toFixed(1)}`; }).join(" ");
      return <g key={i}><polygon points={pts} fill={i === 1 ? G : H} stroke={c} strokeWidth="3" strokeLinejoin="round" /><circle cx={x} cy={y} r="17" fill="none" stroke={i === 1 ? "#fff" : c} strokeWidth="2.5" /></g>; })}</>,
    sprout: <>
      <path d="M40 116h240v40H40z" fill={H} opacity=".7" /><path d="M40 116h240" stroke={c} strokeWidth="3" />
      <path d="M160 124V64" stroke={c2} strokeWidth="5" strokeLinecap="round" /><path d="M160 80C130 82 112 66 110 42c28 0 48 12 50 38z" fill={G} /><path d="M160 68c0-22 16-36 44-36 0 24-16 38-44 36z" fill={c} opacity=".65" />
      <ellipse cx="160" cy="126" rx="13" ry="9" fill={c2} /><path d="M160 134v18M154 133l-13 14M166 133l13 14" {...line} stroke={c2} strokeLinecap="round" /></>,
    heart: <>
      <path d="M160 140S100 106 100 70a31 31 0 0 1 60-12 31 31 0 0 1 60 12c0 36-60 70-60 70z" fill={G} />
      <path d="M36 92h76l11-22 17 44 17-58 15 48 10-12h102" fill="none" stroke="#fff" strokeWidth="9" strokeLinejoin="round" /><path d="M36 92h76l11-22 17 44 17-58 15 48 10-12h102" {...line} stroke={c2} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" /></>,
    cell: <>
      <path d="M160 30c56 0 92 24 92 60s-34 62-92 62-92-26-92-62 36-60 92-60z" fill={H} stroke={c} strokeWidth="4" />
      <circle cx="146" cy="88" r="29" fill="#fff" /><circle cx="146" cy="88" r="25" fill={G} /><circle cx="152" cy="82" r="8" fill="#fff" opacity=".7" />
      {[[210, 72, 25], [204, 118, -20], [98, 116, 30]].map(([x, y, r], i) => <g key={i} transform={`rotate(${r} ${x} ${y})`}><rect x={x - 17} y={y - 9} width="34" height="18" rx="9" fill="#fff" stroke={c} strokeWidth="2.5" /><path d={`M${x - 9} ${y + 4}v-8M${x} ${y + 5}v-8M${x + 9} ${y + 4}v-8`} stroke={c} strokeWidth="2" /></g>)}</>,
    dna: <>{Array.from({ length: 15 }, (_, i) => { const x = 48 + i * 16, t = (i / 14) * Math.PI * 3, y1 = 90 + 38 * Math.sin(t), y2 = 90 - 38 * Math.sin(t), f = (v: number) => +v.toFixed(1);
      return <g key={i}><path d={`M${x} ${f(y1)}V${f(y2)}`} stroke={cs} strokeWidth="4" /><circle cx={x} cy={f(y1)} r="6.5" fill={G} /><circle cx={x} cy={f(y2)} r="6.5" fill={c} opacity=".45" /></g>; })}</>,
  };
  return (
    <svg className="art" viewBox="0 0 320 180" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={id + "h"} x1="0" y1="0" x2="1" y2="1"><stop stopColor={cs} /><stop offset="1" stopColor={c} stopOpacity=".55" /></linearGradient>
        <linearGradient id={id + "g"} x1="0" y1="0" x2="1" y2="1"><stop stopColor={c} /><stop offset="1" stopColor={c2} /></linearGradient>
        <radialGradient id={id + "s"} cx=".5" cy="1" r=".9"><stop stopColor={cs} stopOpacity=".9" /><stop offset="1" stopColor={cs} stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="320" height="180" fill={S} />
      {scenes[name] ?? scenes.atom}
    </svg>
  );
}
