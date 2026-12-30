import { arrow, dot, glow, line, poly, put, seg, starsBack, TAU, type C, type Stage } from "../draw";
import { bn } from "../format";
import { box, clamp, knob, label, left, mini, near, tall, no, tile, type Sim } from "./sim";

export type Wire = "charge" | "bend" | "talk";
/** at: চার্জের দূরত্ব (cm), চুম্বক কত মিলিটেসলা, বা প্লেন কত কিমি ওপরে; pick: তিন বোতামের কোনটা */
export type RadioP = { step: Wire; at: number; pick: number; run: boolean; set: (v: number) => void };
export const WIRES: Record<Wire, [number, number, number]> = { charge: [5, 20, 0.5], bend: [0, 3, 0.02], talk: [0.1, 12, 0.1] };
type P2 = [number, number];

// ---- চার্জের জোর (কুলম্ব)। দুটো বলের চার্জ ন্যানোকুলম্বে, পরীক্ষার চার্জ +১ ন্যানোকুলম্ব ----
export const K = 8.98755e9, PAIRS: P2[] = [[50, -50], [50, 50], [50, -100]];
/** cm দূরে থাকা দুই বলের একে অন্যের ওপর জোর, মিলিনিউটন */
export const force = (cm: number, i: number) => (K * Math.abs(PAIRS[i][0] * PAIRS[i][1]) * 1e-18 * 1e3) / (cm / 100) ** 2;
/** মাঝখান থেকে (x, y) সেমি দূরে তড়িৎ ক্ষেত্র, N/C। বল দুটো x অক্ষে */
export const field = (x: number, y: number, cm: number, i: number): P2 => { let a = 0, b = 0; PAIRS[i].forEach((q, k) => { const dx = (x - (k ? cm : -cm) / 2) / 100, dy = y / 100, r = Math.hypot(dx, dy) || 1e-6, e = (K * q * 1e-9) / r ** 3; a += e * dx; b += e * dy; }); return [a, b]; };
// ---- চুম্বকে ইলেকট্রনের পাক ----
export const ME = 9.10938e-31, QE = 1.602177e-19, VOLTS = [100, 200, 300], MARKS = [4, 6, 8, 10], GLASS = 8.5, GUN = -6;
/** V ভোল্টে ছোড়া ইলেকট্রনের বেগ (m/s) */
export const quick = (i: number) => Math.sqrt((2 * QE * VOLTS[i]) / ME);
/** বৃত্তের ব্যাস (cm), B মিলিটেসলায় */
export const wide = (B: number, i: number) => (B > 0 ? (200 * ME * quick(i)) / (QE * B * 1e-3) : Infinity);
/** এক পাকের সময় (ন্যানোসেকেন্ড), বেগের ওপর নির্ভর করে না */
export const lap = (B: number) => (TAU * ME * 1e9) / (QE * B * 1e-3);
/** বৃত্তটা কাচের ভেতরে পুরো আঁটে কি না */
export const fits = (d: number) => Math.abs(GUN + d / 2) + d / 2 < GLASS - 0.1;
// ---- বেতার: বাতাসে আলো একটু বাঁকে, তাই পৃথিবীর ব্যাসার্ধ ৪/৩ গুণ ধরা হয় ----
export const LIGHT = 2.99792e8, ROUND = (4 / 3) * 6371, MAST = 0.01, PLACE = 300, BANDS = [{ name: "এফএম", mhz: 100, w: 10000 }, { name: "পাইলট", mhz: 125, w: 10 }, { name: "ট্র্যাকার", mhz: 1090, w: 200 }];
export const wave = (i: number) => LIGHT / (BANDS[i].mhz * 1e6);
/** h কিমি ওপরের প্লেন আর ১০ মিটার উঁচু টাওয়ারের মধ্যে রেডিও কত কিমি পর্যন্ত যায় */
export const reach = (h: number) => Math.sqrt(2 * ROUND * MAST) + Math.sqrt(2 * ROUND * h);
/** খোলা জায়গায় km দূরে কত ওয়াট পৌঁছায় (ফ্রিস, দুদিকেই সরল অ্যান্টেনা) */
export const arrive = (km: number, i: number) => BANDS[i].w * (wave(i) / (4 * Math.PI * km * 1000)) ** 2;

// ---- ছবি ----
const INK = "rgb(26 9 2 / .92)", SOFT = "rgb(255 238 216 / .9)", FAINT = "rgb(255 238 216 / .64)", CREAM = "#ffe3bd", HOT = "#ff7a30", num = (v: number, k = 0) => bn(v.toFixed(k)).replace("-", "−");
/** ওয়াটকে পড়ার মতো একক দেয় */
export const watts = (w: number) => (w >= 1000 ? `${bn(w / 1000)} কিলোওয়াট` : w >= 1 ? `${bn(w)} ওয়াট` : w > 1e-9 ? `${num(w * 1e9, 1)} ন্যানোওয়াট` : `${num(w * 1e12, 1)} পিকোওয়াট`);
export const metres = (m: number) => (m >= 1 ? `${num(m, 1)} মিটার` : `${num(m * 100)} সেমি`);

/** চার্জ থেকে বেরোনো দাগ: প্রতিটা ধাপে ক্ষেত্রের দিকে একটু করে এগোনো */
type Thread = { pts: P2[]; len: number[] };
function threads(cm: number, i: number): Thread[] {
  const all: Thread[] = [], both = i === 1;
  for (const k of [1, 0]) { const q = PAIRS[i][k], way = Math.sign(q), n = (16 * Math.abs(q)) / 50; for (let j = 0; j < n; j++) { const a = ((j + 0.5) / n) * TAU, x0 = (k ? cm : -cm) / 2; let x = x0 + Math.cos(a) * 0.6, y = Math.sin(a) * 0.6; const pts: P2[] = [[x, y]]; let met = false; for (let s = 0; s < 420; s++) { const h = 0.16 + 0.018 * Math.hypot(x, y), e = field(x, y, cm, i), m = Math.hypot(...e) || 1, u = x + (way * e[0] * h) / m / 2, w = y + (way * e[1] * h) / m / 2, g = field(u, w, cm, i), o = Math.hypot(...g) || 1; x += (way * g[0] * h) / o; y += (way * g[1] * h) / o; pts.push([x, y]); if (Math.abs(x) > 27 || Math.abs(y) > 17 || (met = Math.hypot(x + x0, y) < 0.6)) break; } if (met && !k && !both) continue; /* এই দাগটা আগেই অন্য চার্জ থেকে আঁকা হয়েছে */ if (way < 0) pts.reverse(); const len = [0]; for (let s = 1; s < pts.length; s++) len.push(len[s - 1] + Math.hypot(pts[s][0] - pts[s - 1][0], pts[s][1] - pts[s - 1][1])); all.push({ pts, len }); } }
  return all;
}
const along = (q: Thread, d: number): P2 => { let a = 0, b = q.len.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (q.len[m] > d) b = m; else a = m; } const k = clamp((d - q.len[a]) / (q.len[b] - q.len[a] || 1)); return [q.pts[a][0] + (q.pts[b][0] - q.pts[a][0]) * k, q.pts[a][1] + (q.pts[b][1] - q.pts[a][1]) * k]; };

function plane(c: C, x: number, y: number, k: number, lit: number) {
  c.save(); c.translate(x, y); c.lineJoin = "round"; const g = c.createLinearGradient(0, -k * 0.1, 0, k * 0.1); g.addColorStop(0, "#fff6e8"); g.addColorStop(1, "#d98a50");
  c.fillStyle = "#b8521c"; poly(c, [[k * 0.02, -k * 0.02], [k * 0.2, -k * 0.2], [k * 0.27, -k * 0.2], [k * 0.17, -k * 0.02]]); c.fill();
  c.fillStyle = "#ef7a35"; poly(c, [[k * 0.3, -k * 0.04], [k * 0.44, -k * 0.27], [k * 0.52, -k * 0.27], [k * 0.47, -k * 0.02]]); c.fill();
  c.fillStyle = g; c.beginPath(); c.moveTo(-k * 0.5, k * 0.015); c.quadraticCurveTo(-k * 0.45, -k * 0.075, -k * 0.3, -k * 0.08); c.lineTo(k * 0.36, -k * 0.075); c.lineTo(k * 0.52, -k * 0.045); c.quadraticCurveTo(k * 0.35, k * 0.06, k * 0.1, k * 0.07); c.lineTo(-k * 0.34, k * 0.07); c.quadraticCurveTo(-k * 0.46, k * 0.06, -k * 0.5, k * 0.015); c.fill();
  c.fillStyle = "#6a2a0c"; for (let i = 0; i < 9; i++) { c.beginPath(); c.roundRect(-k * 0.28 + i * k * 0.065, -k * 0.035, k * 0.03, k * 0.032, k * 0.01); c.fill(); } poly(c, [[-k * 0.44, -k * 0.045], [-k * 0.37, -k * 0.06], [-k * 0.36, -k * 0.03], [-k * 0.45, -k * 0.02]]); c.fill();
  c.fillStyle = "#c4591c"; poly(c, [[-k * 0.08, k * 0.03], [k * 0.12, k * 0.03], [k * 0.34, k * 0.2], [k * 0.24, k * 0.2]]); c.fill(); c.fillStyle = "#8a3a10"; c.beginPath(); c.roundRect(-k * 0.01, k * 0.085, k * 0.13, k * 0.055, k * 0.025); c.fill();
  line(c, lit > 0.5 ? "#fff3d6" : "#c98a5c", Math.max(1.5, k * 0.018)); c.lineCap = "round"; seg(c, -k * 0.2, k * 0.07, -k * 0.18, k * 0.125); c.restore();
}
function person(c: C, x: number, y: number, h: number) { c.fillStyle = "#ef7a35"; c.lineCap = "round"; dot(c, x, y - h * 0.92, h * 0.08, "#ffd9ae"); line(c, "#c4591c", h * 0.085); seg(c, x - h * 0.05, y - h * 0.42, x - h * 0.06, y - h * 0.04); seg(c, x + h * 0.05, y - h * 0.42, x + h * 0.06, y - h * 0.04); line(c, "#ffc98a", h * 0.06); seg(c, x - h * 0.12, y - h * 0.74, x - h * 0.15, y - h * 0.46); seg(c, x + h * 0.12, y - h * 0.74, x + h * 0.15, y - h * 0.46); c.fillStyle = "#ef7a35"; box(c, x - h * 0.12, y - h * 0.82, h * 0.24, h * 0.42, h * 0.07); c.fill(); }

export function makeRadio(): Sim<RadioP> {
  let key = "", clock = 0, hot = "", held = "", seen = -1, probe: P2 = [-1, 4.8], touched = false, web: Thread[] = [], spun = "", glowed = 0;
  const lay = (f: Stage) => { const v = tall(f), u = mini(); return { v, mid: f.y - v * (u ? 0 : 0.39), g1: f.y + v * 0.36, g0: f.y + v * 0.8 }; };
  const gx = (f: Stage, q: number) => f.x - f.s * 0.78 + q * f.s * 1.74, part = (p: RadioP) => (p.at - WIRES[p.step][0]) / (WIRES[p.step][1] - WIRES[p.step][0]);
  const ONE = (f: Stage) => f.s * 0.082, bulb = (f: Stage) => { const l = lay(f), R = l.v * (mini() ? 0.62 : 0.48); return { R, one: R / GLASS, cx: f.x, cy: l.mid }; };
  /* বেতারের দৃশ্য: পাশে ৩০০ কিমি, ওপরে ১২ কিমি। খাড়া মাপটা প্রায় ১৫ গুণ বড় করে দেখানো */
  const sky = (f: Stage) => { const l = lay(f), up = l.v * 0.075, x0 = f.x - f.s * (mini() ? 0.8 : 0.86), side = (f.s * (mini() ? 1.35 : 1.5)) / PLACE, y0 = l.mid + l.v * 0.1; return { up, x0, side, y0, ground: (x: number) => y0 + (((x - x0) / side) ** 2 / (2 * ROUND)) * up, px: x0 + PLACE * side }; };
  const over = (x: number, y: number, f: Stage, p: RadioP) => {
    const l = lay(f), { s } = f; if (p.step !== "talk" && y > l.g1 - 14 && y < l.g0 + 14 && Math.abs(x - gx(f, part(p))) < 34) return "graph";
    if (p.step === "charge") { const o = ONE(f), r = Math.max(26, s * 0.11); if (Math.hypot(x - f.x - probe[0] * o, y - l.mid + probe[1] * o) < Math.max(24, s * 0.09)) return "probe"; for (const k of [-1, 1]) if (Math.hypot(x - f.x - (k * p.at * o) / 2, y - l.mid) < r) return k < 0 ? "one" : "two"; return ""; }
    if (p.step === "bend") { const b = bulb(f), d = wide(p.at, p.pick); return fits(d) && Math.hypot(x - b.cx, y - b.cy + (GUN + d) * b.one) < Math.max(26, s * 0.1) ? "ring" : ""; }
    const k = sky(f); return Math.abs(x - k.px) < s * 0.24 && Math.abs(y - k.ground(k.px) + p.at * k.up) < Math.max(26, s * 0.13) ? "plane" : "";
  };
  const snap = (v: number, p: RadioP) => { const [a, b, q] = WIRES[p.step]; p.set(+clamp(Math.round(v / q) * q, a, b).toFixed(2)); };
  const pull = (x: number, y: number, f: Stage, p: RadioP) => {
    const l = lay(f), o = ONE(f), [a, b] = WIRES[p.step];
    if (held === "graph") snap(a + ((x - gx(f, 0)) / (f.s * 1.74)) * (b - a), p); else if (held === "one" || held === "two") snap((2 * (held === "two" ? x - f.x : f.x - x)) / o, p);
    else if (held === "probe") { touched = true; probe = [clamp((x - f.x) / o, -12, 12), clamp((l.mid - y) / o, -(l.g1 - f.s * 0.24 - l.mid) / o, (l.mid - f.y + l.v * 0.94) / o)]; }
    else if (held === "ring") { const u = bulb(f), d = clamp((u.cy - y) / u.one - GUN, 3, 14.4); snap(wide(1, p.pick) / d, p); } else if (held === "plane") { const k = sky(f); snap((k.ground(k.px) - y) / k.up, p); }
  };
  return {
    over: (x, y, f, p) => { hot = over(x, y, f, p); return hot ? "grab" : ""; }, grab: (x, y, f, p) => { held = over(x, y, f, p); return !!held; }, drop: () => { held = ""; }, drag: pull,
    tap: (x, y, f, p) => { const l = lay(f); if (p.step !== "talk" && y > l.g1 - 14 && y < l.g0 + 14) { held = "graph"; pull(x, y, f, p); held = ""; } else if (p.step === "charge" && y < l.g1 - f.s * 0.2) { held = "probe"; pull(x, y, f, p); held = ""; } },
    draw(c, f, t, dt, p) {
      const { s } = f, l = lay(f), small = mini(), d = p.run ? dt : 0; if (p.step !== key) { key = p.step; clock = 0; seen = p.at; glowed = 0; } seen = near(seen, p.at, dt || 1, held ? 30 : 9); if (Math.abs(seen - p.at) < 1e-3) seen = p.at; clock += d; starsBack(c, f, t, p.step === "talk" ? 70 : 40);
      const plate = () => { c.fillStyle = "rgb(18 6 2 / .72)"; box(c, f.x - s * 1.04, l.g1 - s * 0.125, s * 2.08, l.g0 - l.g1 + s * 0.225, s * 0.05); c.fill(); }, name = (w: string) => label(c, w, f.x + s * 0.97 - s * 0.018 * w.length, l.g1 - s * 0.062, s * 0.046, SOFT, INK), ringed = (x: number, y: number, r: number) => { line(c, "rgb(255 250 238 / .8)", 1.8); c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); };
      const grid = (top: number, ticks: number[], Y: (q: number) => number) => { for (const q of ticks) { line(c, `rgb(255 236 212 / ${q ? 0.13 : 0.42})`, 1); seg(c, gx(f, 0), Y(q), gx(f, 1), Y(q)); label(c, bn(q), f.x - s * 0.91, Y(q), s * 0.044, FAINT); } }, foot = (q: number, a: number, w: string, last = false) => label(c, w, gx(f, a) - (last ? s * 0.012 * w.length : 0), l.g0 + s * 0.055, s * 0.044, FAINT);

      if (p.step === "charge") {
        const o = ONE(f), i = p.pick, now = `${seen.toFixed(2)}/${i}`, F = force(seen, i), at = ([x, y]: P2): P2 => [f.x + x * o, l.mid - y * o]; if (now !== spun) { spun = now; web = threads(seen, i); }
        c.save(); c.beginPath(); c.rect(0, 0, f.w, small ? f.h : l.g1 - s * 0.145); c.clip(); line(c, "rgb(255 190 124 / .3)", 1.3); c.beginPath(); for (const q of web) q.pts.forEach((z, k) => { if (k % 2 && k < q.pts.length - 1) return; const [X, Y] = at(z); if (k) c.lineTo(X, Y); else c.moveTo(X, Y); }); c.stroke();
        // দাগ বেয়ে চলা ছোট তীর: + চার্জকে কোন দিকে ঠেলে
        c.lineCap = "round"; const GAP = 3.4; web.forEach((q, j) => { const all = q.len[q.len.length - 1]; for (let u = (clock * 2.4 + j * 1.31) % GAP; u < all - 0.5; u += GAP) { const [X, Y] = at(along(q, u)), [x1, y1] = at(along(q, u + 0.42)), k = clamp(Math.min(u, all - u) / 1.2); line(c, `rgb(255 226 184 / ${0.85 * k})`, Math.max(1.6, s * 0.0085)); seg(c, X, Y, x1, y1); } }); c.restore();
        PAIRS[i].forEach((q, k) => { const X = f.x + ((k ? 1 : -1) * seen * o) / 2, r = s * 0.088 * Math.sqrt(Math.abs(q) / 50), plus = q > 0, g = c.createRadialGradient(X - r * 0.35, l.mid - r * 0.4, 0, X, l.mid, r); put(c, glow(plus ? "255 120 44" : "255 214 160"), X, l.mid, r * 2.7, 0.75); g.addColorStop(0, plus ? "#ffd9ae" : "#ffffff"); g.addColorStop(0.45, plus ? "#ff8136" : "#ffdfb4"); g.addColorStop(1, plus ? "#b63c08" : "#c98a52"); dot(c, X, l.mid, r, "#fff"); c.fillStyle = g; c.fill(); line(c, plus ? "#fff8ec" : "#5b230c", r * 0.17); c.lineCap = "round"; seg(c, X - r * 0.36, l.mid, X + r * 0.36, l.mid); if (plus) seg(c, X, l.mid - r * 0.36, X, l.mid + r * 0.36); if (small) return; const z = k ? "two" : "one"; if (hot === z || held === z) ringed(X, l.mid, r * 1.3); label(c, `${q > 0 ? "+" : "−"}${bn(Math.abs(q))} nC`, X, l.mid + r + s * 0.075, s * 0.052, SOFT, INK); const way = (i === 1 ? 1 : -1) * (k ? 1 : -1), len = s * (0.1 + 0.16 * Math.sqrt(F / 18)); arrow(c, X - (way * len) / 2, l.mid + r + s * 0.155, way * len, 0, HOT, s * (0.013 + 0.013 * Math.sqrt(F / 18))); });
        if (small) return;
        { let [x, y] = probe; for (const k of [-1, 1]) { const dx = x - (k * seen) / 2, r = Math.hypot(dx, y); if (r < 2.4) { x = (k * seen) / 2 + (dx / (r || 1)) * 2.4; y = r ? (y / r) * 2.4 : 2.4; } } const e = field(x, y, seen, i), m = Math.hypot(...e) * 1e-6, [X, Y] = at([x, y]), len = s * 0.4 * (m / (m + 0.35)), a = Math.atan2(-e[1], e[0]); if (len > s * 0.03) arrow(c, X + Math.cos(a) * s * 0.045, Y + Math.sin(a) * s * 0.045, Math.cos(a) * len, Math.sin(a) * len, CREAM, Math.min(s * 0.018, len / 4)); put(c, glow("255 236 206"), X, Y, s * 0.12, 0.7); dot(c, X, Y, s * 0.036, "#fff6e6"); line(c, "#a53f0d", s * 0.011); seg(c, X - s * 0.017, Y, X + s * 0.017, Y); seg(c, X, Y - s * 0.017, X, Y + s * 0.017); if (hot === "probe" || held === "probe") ringed(X, Y, s * 0.065);
          const down = Math.sin(a) < -0.35 || (Y < l.mid - l.v * 0.42), side = clamp(X, f.x - s * 0.86, f.x + s * 0.86), Y1 = Y + s * (down ? 0.09 : -0.09); label(c, m < 0.02 ? "জোর শূন্য!" : `${num(m, 2)} mN`, side, Y1, s * 0.058, "#ffe1b8", INK); if (!touched) label(c, "টেনে দেখো", side, Y1 + s * (down ? 0.07 : -0.07), s * 0.046, FAINT, INK); }
        const Y = (q: number) => l.g0 - clamp(q / 18) * (l.g0 - l.g1), curve = (k: number) => Array.from({ length: 76 }, (_, j): P2 => [gx(f, j / 75), Y(force(5 + j * 0.2, k))]); plate(); name("জোর, মিলিনিউটন"); grid(18, [0, 6, 12, 18], Y); for (const q of [5, 10, 15, 20]) foot(q, (q - 5) / 15, q === 20 ? "২০ সেমি" : bn(q), q === 20); c.lineJoin = "round"; line(c, "rgb(255 190 120 / .3)", 1.6); poly(c, curve(i === 2 ? 0 : 2), false); c.stroke(); line(c, "#ffd9a6", 2.8); poly(c, curve(i), false); c.stroke(); knob(c, gx(f, (seen - 5) / 15), Y(F), s * 0.026, t, hot === "graph" || held === "graph", "255 200 130", "#ffc98a", "#c4570f"); return;
      }

      if (p.step === "bend") {
        const { R, one, cx, cy } = bulb(f), i = p.pick, D = wide(seen, i), r = D / 2, whole = fits(D), pw = clamp(seen / 3), at = (x: number, y: number): P2 => [cx + x * one, cy - y * one];
        // কয়েল আর কাচের গোলক
        put(c, glow("255 140 60"), cx, cy, R * 1.9, 0.16 + 0.28 * pw); const ring = R * 1.13; for (const [q, col, w] of [[0, "#5b230c", 0.12], [0, "#c4591c", 0.085], [-0.022, "#ffb271", 0.012], [0.01, "#8a3a10", 0.01], [0.03, "#ffcf9c", 0.008]] as [number, string, number][]) { line(c, col, R * w); c.beginPath(); c.arc(cx, cy, ring + q * R, 0, TAU); c.stroke(); }
        const g = c.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R); g.addColorStop(0, "rgb(70 28 10 / .92)"); g.addColorStop(0.75, "rgb(40 14 5 / .94)"); g.addColorStop(1, "rgb(92 38 14 / .95)"); dot(c, cx, cy, R, "#2a0f05"); c.fillStyle = g; c.fill();
        c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip(); for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const [X, Y] = at(a * 2.5, b * 2.5), k = R * (0.018 + 0.016 * pw); line(c, `rgb(255 190 124 / ${0.08 + 0.34 * pw})`, 1.2); c.beginPath(); c.arc(X, Y, k * 1.5, 0, TAU); c.stroke(); dot(c, X, Y, k * 0.55, `rgb(255 190 124 / ${0.1 + 0.4 * pw})`); }
        if (!small) { const [X, y0] = at(0, GUN), Yt = at(0, GUN + 10)[1]; line(c, "rgb(255 236 212 / .45)", 1.4); seg(c, X, y0, X, Yt); for (const q of MARKS) { const Y = at(0, GUN + q)[1]; line(c, q === 10 ? "#ffe1b8" : "rgb(255 236 212 / .6)", q === 10 ? 2.4 : 1.6); seg(c, X - R * 0.05, Y, X + R * 0.05, Y); label(c, bn(q), X - R * 0.13, Y, s * 0.048, q === 10 ? "#ffe1b8" : FAINT, INK); } }
        // রশ্মি: বৃত্তের চাপ, কাচে লাগলে সেখানেই শেষ
        const span = whole ? TAU * r : (() => { for (let q = 0; q < 40; q += 0.05) { const [x, y] = Number.isFinite(r) ? [r * Math.sin(q / r), GUN + r * (1 - Math.cos(q / r))] : [q, GUN]; if (Math.hypot(x, y) > GLASS - 0.12) return q; } return 12; })(), spotAt = (q: number): P2 => (Number.isFinite(r) ? at(r * Math.sin(q / r), GUN + r * (1 - Math.cos(q / r))) : at(q, GUN)), path = Array.from({ length: 91 }, (_, j) => spotAt((j / 90) * span)); c.lineCap = "round"; c.lineJoin = "round"; for (const [w, col] of [[0.13, "rgb(255 120 40 / .16)"], [0.06, "rgb(255 150 70 / .38)"], [0.024, "rgb(255 220 170 / .85)"]] as [number, string][]) { line(c, col, R * w); poly(c, path, false); c.stroke(); }
        const pace = 5 * Math.sqrt(VOLTS[i] / 100), GAP = 1.5; for (let q = (clock * pace) % GAP; q < span; q += GAP) { const [X, Y] = spotAt(q); dot(c, X, Y, Math.max(1.6, R * 0.016), "#fffaf0"); } if (!whole) { const [X, Y] = spotAt(span); put(c, glow("255 190 110"), X, Y, R * (0.2 + 0.03 * Math.sin(t * 9)), 0.95); } c.restore();
        { const [X, Y] = at(0, GUN); c.fillStyle = "#ffd3a0"; poly(c, [[X - R * 0.02, Y - R * 0.035], [X - R * 0.2, Y - R * 0.07], [X - R * 0.2, Y + R * 0.07], [X - R * 0.02, Y + R * 0.035]]); c.fill(); c.fillStyle = "#8a3a10"; box(c, X - R * 0.34, Y - R * 0.085, R * 0.16, R * 0.17, R * 0.03); c.fill(); put(c, glow("255 190 110"), X, Y, R * 0.13, 0.9); }
        line(c, "rgb(255 236 212 / .6)", 1.8); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke(); line(c, "rgb(255 250 240 / .4)", R * 0.022); c.lineCap = "round"; c.beginPath(); c.arc(cx, cy, R * 0.9, Math.PI * 1.12, Math.PI * 1.36); c.stroke(); if (small) return;
        if (whole) { const [X, Y] = at(0, GUN + D); knob(c, X, Y, s * 0.024, t, hot === "ring" || held === "ring", "255 200 130", "#ffc98a", "#c4570f"); }
        const ly = f.y - l.v * 0.9, lx = f.x - s * 0.76, rx = f.x + s * 0.78; label(c, "ইলেকট্রন", lx, ly, s * 0.05, SOFT, INK); label(c, `${num(Math.round(quick(i) / 1e5) * 100)} কিমি/সে`, lx, ly + s * 0.075, s * 0.05, "#ffe1b8", INK); label(c, seen > 0.01 ? "চুম্বক চালু" : "চুম্বক বন্ধ", rx, ly, s * 0.05, SOFT, INK); label(c, "ক্ষেত্র তোমার দিকে", rx, ly + s * 0.075, s * 0.046, seen > 0.01 ? FAINT : "transparent"); label(c, "অনেক ধীর করে দেখানো", f.x + s * 0.68, l.g1 - s * 0.185, s * 0.044, FAINT, INK);
        const Y = (q: number) => l.g0 - clamp(q / 15) * (l.g0 - l.g1); plate(); name("ব্যাস, সেমি"); grid(15, [0, 5, 10, 15], Y); for (const q of [0, 1, 2, 3]) foot(q, q / 3, q === 3 ? "৩ mT" : bn(q), q === 3); c.save(); c.beginPath(); c.rect(gx(f, 0), l.g1 - 2, s * 1.74 + 2, l.g0 - l.g1 + 4); c.clip(); c.lineJoin = "round"; VOLTS.forEach((_, k) => { line(c, k === i ? "#ffd9a6" : "rgb(255 190 120 / .28)", k === i ? 2.8 : 1.6); poly(c, Array.from({ length: 91 }, (_, j): P2 => { const b = 0.4 + (j / 90) * 2.6; return [gx(f, b / 3), l.g0 - (wide(b, k) / 15) * (l.g0 - l.g1)]; }), false); c.stroke(); }); c.restore(); line(c, "#ffd0a0", 1.4); c.setLineDash([5, 5]); seg(c, gx(f, 0), Y(10), gx(f, 1), Y(10)); c.setLineDash([]); label(c, "শেষ দাগ", gx(f, 0.86), Y(10) - s * 0.045, s * 0.044, "#ffd0a0", INK); knob(c, gx(f, seen / 3), Y(D), s * 0.026, t, hot === "graph" || held === "graph", "255 200 130", "#ffc98a", "#c4570f"); return;
      }

      // বেতার: টাওয়ার, গোল পৃথিবী আর ৩০০ কিমি দূরের প্লেন
      const k = sky(f), i = p.pick, need = (PLACE - Math.sqrt(2 * ROUND * MAST)) ** 2 / (2 * ROUND), h = seen, ok = h >= need, py = k.ground(k.px) - h * k.up, tip = k.y0 - s * 0.075, end = f.h, line0 = k.ground(k.px) - need * k.up, slope = (line0 - tip) / (k.px - k.x0), low = (x: number) => tip + (x - k.x0) * slope, right = f.w + 4, send = i === 2; glowed = near(glowed, ok ? 1 : 0, dt || 1, 5);
      // আলো পড়া আকাশ আর পৃথিবীর ছায়া
      { const g = c.createRadialGradient(k.x0, tip, 0, k.x0, tip, s * 2); g.addColorStop(0, "rgb(255 160 80 / .26)"); g.addColorStop(1, "rgb(255 160 80 / .05)"); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(right, 0); c.lineTo(right, low(right)); c.lineTo(k.x0, tip); c.lineTo(0, tip); c.fill(); c.fillStyle = "rgb(10 3 1 / .5)"; poly(c, [[k.x0, tip], [right, low(right)], [right, end], [k.x0, end]]); c.fill(); }
      const X0 = send ? k.px - s * 0.06 : k.x0, Y0 = send ? py + s * 0.04 : tip, GAP = s * [0.17, 0.14, 0.07][i], far = s * 2.1; c.save(); c.beginPath(); if (send) { c.moveTo(0, 0); c.lineTo(right, 0); c.lineTo(right, end); c.lineTo(0, end); } else { c.moveTo(0, 0); c.lineTo(right, 0); c.lineTo(right, low(right)); c.lineTo(k.x0, tip); c.lineTo(0, tip + (k.x0 - 0) * 0.15); } c.clip(); for (let r = (clock * s * 0.42) % GAP; r < far; r += GAP) { line(c, `rgb(255 214 160 / ${0.62 * (1 - r / far) ** 1.6})`, 1.7); c.beginPath(); c.arc(X0, Y0, r + 1, 0, TAU); c.stroke(); } c.restore();
      // পৃথিবী, ঘরবাড়ি, টাওয়ার
      { const g = c.createLinearGradient(0, k.y0, 0, k.y0 + s * 0.6); g.addColorStop(0, "#8a3f16"); g.addColorStop(0.3, "#4c1d09"); g.addColorStop(1, "#1d0903"); c.fillStyle = g; c.beginPath(); c.moveTo(0, end); for (let j = 0; j <= 60; j++) { const X = (j / 60) * right; c.lineTo(X, k.ground(X)); } c.lineTo(right, end); c.fill(); line(c, "rgb(255 190 124 / .75)", 2); c.beginPath(); for (let j = 0; j <= 60; j++) { const X = (j / 60) * right; if (j) c.lineTo(X, k.ground(X)); else c.moveTo(X, k.ground(X)); } c.stroke(); }
      [0.1, 0.16, 0.37, 0.43, 0.48, 0.74, 0.79].forEach((q, j) => { const X = k.x0 + q * s * (small ? 1.2 : 1.4), Y = k.ground(X), a = s * 0.03; if (X > right) return; if (j % 3 === 1) { line(c, "#5b260c", s * 0.007); seg(c, X, Y, X, Y - a * 1.2); dot(c, X, Y - a * 1.35, a * 0.55, "#a5501c"); return; } c.fillStyle = "#c4692e"; c.fillRect(X - a * 0.6, Y - a, a * 1.2, a); c.fillStyle = "#7a3210"; poly(c, [[X - a * 0.85, Y - a], [X, Y - a * 1.7], [X + a * 0.85, Y - a]]); c.fill(); dot(c, X, Y - a * 0.45, a * 0.17, "#ffe1a8"); });
      { const X = k.x0, Y = k.y0, w = s * 0.03; line(c, "#ffd3a0", Math.max(1.5, s * 0.009)); c.lineCap = "round"; seg(c, X - w, Y, X, tip); seg(c, X + w, Y, X, tip); line(c, "#ffd3a0", Math.max(1, s * 0.005)); for (const q of [0.25, 0.5, 0.75]) seg(c, X - w * (1 - q), Y + (tip - Y) * q, X + w * (1 - q), Y + (tip - Y) * q); put(c, glow("255 190 110"), X, tip, s * (0.09 + 0.012 * Math.sin(t * 6)), 0.95); dot(c, X, tip, s * 0.013, "#fff6e6"); }
      if (glowed > 0.02 || !ok) { line(c, ok ? `rgb(255 236 206 / ${0.9 * glowed})` : "rgb(255 190 124 / .35)", ok ? 2 : 1.4); c.setLineDash([5, 6]); c.lineDashOffset = (send ? 1 : -1) * clock * s * 0.2; seg(c, k.x0, tip, ok ? k.px - s * 0.08 : right, ok ? py : low(right)); c.setLineDash([]); }
      if (ok) put(c, glow("255 190 110"), k.px, py, s * 0.32, 0.6 * glowed); plane(c, k.px, py, s * (small ? 0.42 : 0.34), ok ? 1 : 0); if (small) return; if (hot === "plane" || held === "plane") ringed(k.px, py, s * 0.21);
      line(c, "rgb(255 238 216 / .35)", 1.3); c.setLineDash([3, 5]); if (h * k.up > s * 0.1) seg(c, k.px, py + s * 0.08, k.px, k.ground(k.px)); c.setLineDash([]); label(c, `${num(h, 1)} কিমি ওপরে`, k.px + s * 0.06, py - s * 0.15, s * 0.054, SOFT, INK);
      label(c, send ? "প্লেন পাঠায়" : "টাওয়ার পাঠায়", f.x - s * 0.7, f.y - l.v * 0.9, s * 0.05, FAINT, INK); label(c, watts(BANDS[i].w), f.x - s * 0.7, f.y - l.v * 0.9 + s * 0.075, s * 0.06, "#ffe1b8", INK); label(c, ok ? (send ? "টাওয়ারে পৌঁছায়" : "প্লেনে পৌঁছায়") : "পৃথিবীর আড়ালে", f.x + s * 0.02, f.y - l.v * 0.9, s * 0.05, FAINT, INK); label(c, ok ? watts(arrive(PLACE, i)) : "কিছুই না", f.x + s * 0.02, f.y - l.v * 0.9 + s * 0.075, s * 0.06, ok ? "#ffe1b8" : "#ffb08a", INK);
      { const y = l.g1 - s * 0.185, a = k.x0, b = k.px; line(c, "rgb(255 238 216 / .4)", 1.3); seg(c, a, y, f.x - s * 0.56, y); seg(c, f.x + s * 0.32, y, b, y); seg(c, a, y - s * 0.02, a, y + s * 0.02); seg(c, b, y - s * 0.02, b, y + s * 0.02); label(c, "৩০০ কিমি, উচ্চতা বড় করে আঁকা", f.x - s * 0.12, y, s * 0.047, SOFT, INK); }
      // আসল মাপে: মানুষ, অ্যান্টেনা আর একটা ঢেউ
      plate(); name("মানুষের পাশে আসল মাপে"); const M = Math.min((l.g0 - l.g1 - s * 0.02) / 1.78, s * 0.26), base = l.g0 + s * 0.03, L = wave(i), ax = f.x - s * 0.7, wx = f.x - s * 0.27, my = l.g1 + (l.g0 - l.g1) * 0.4, A = s * 0.075, till = f.x + s * 0.96; line(c, "rgb(255 236 212 / .42)", 1); seg(c, f.x - s * 0.98, base, f.x + s * 0.98, base); person(c, f.x - s * 0.87, base, 1.7 * M); line(c, "#fff1dc", Math.max(3, s * 0.015)); c.lineCap = "round"; put(c, glow("255 190 110"), ax, base - (L / 8) * M, Math.max(s * 0.07, (L / 4) * M), 0.55); seg(c, ax, base - 1, ax, base - (L / 4) * M); left(c, "অ্যান্টেনা", ax + s * 0.06, base - s * 0.15, s * 0.046, FAINT); left(c, metres(L / 4), ax + s * 0.06, base - s * 0.07, s * 0.056, "#ffe1b8");
      line(c, "#ffb066", 2.4); c.lineJoin = "round"; c.beginPath(); for (let j = 0; j <= 240; j++) { const X = wx + (j / 240) * (till - wx), Y = my - A * Math.sin((TAU * (X - wx)) / (L * M)); if (j) c.lineTo(X, Y); else c.moveTo(X, Y); } c.stroke(); const by = base - s * 0.085; line(c, "#ffe1b8", 1.8); seg(c, wx, by, wx + L * M, by); seg(c, wx, by - s * 0.025, wx, by + s * 0.025); seg(c, wx + L * M, by - s * 0.025, wx + L * M, by + s * 0.025); left(c, `ঢেউ ${metres(L)}`, wx + L * M + s * 0.05, by, s * 0.056, "#ffe1b8");
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile<RadioP>(makeRadio, (t) => ({ step: "talk", at: 7 - 1.6 * Math.cos(t * 0.6), pick: 1, run: true, set: no }), 1.1, 0);
