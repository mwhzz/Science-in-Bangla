import { dot, glow, line, poly, put, seg, starsBack, TAU, type C, type Stage } from "../draw";
import { bn } from "../format";
import { box, clamp, label, mini, near, tall, no, tile, type Sim } from "./sim";

export type Make = "shake" | "spin" | "drop";
export type Volt = { peak: number; moving: boolean };
export type MagnetP = { step: Make; at: number; n: number; metal: number; run: boolean; kick: number; hold: () => void; tell: (v: Volt) => void };
export const TURNS = [200, 400, 600], METALS = [{ name: "পিতল", of: "পিতলের", s: 1.6e7 }, { name: "অ্যালুমিনিয়াম", of: "অ্যালুমিনিয়ামের", s: 3.77e7 }, { name: "তামা", of: "তামার", s: 5.96e7 }];
export const RANGE: Record<Make, [number, number, number]> = { shake: [0.5, 3, 0.5], spin: [0.5, 6, 0.5], drop: [0.5, 3, 0.5] };
/** এত ভোল্টে বাতি পুরো জ্বলে */
export const BRIGHT = 3;

// ---- কয়েল আর চুম্বক (সব মাপ মিটারে, টেসলায়) ----
// লম্বা চুম্বক: শক্তি ১.২ T, ব্যাসার্ধ ১.২৫ সেমি, লম্বা ৮ সেমি। কয়েল: ব্যাসার্ধ ২.৬ সেমি, লম্বা ৫ সেমি।
const POLE = 1.2 * Math.PI * 0.0125 ** 2, RC = 0.026, H = 0.04, L2 = 0.025, G = (q: number) => Math.hypot(RC, q), F = (q: number) => q / Math.hypot(RC, q);
/** চুম্বকের মাঝখান কয়েলের মাঝ থেকে z দূরে থাকলে এক প্যাঁচের ভেতর গড় ফ্লাক্স (Wb) */
export const flux = (z: number) => (POLE / (4 * L2)) * (G(L2 - z + H) - G(-L2 - z + H) - G(L2 - z - H) + G(-L2 - z - H));
/** ওই ফ্লাক্স দূরত্বের সঙ্গে কত দ্রুত বদলায় (Wb/m) */
export const slope = (z: number) => (POLE / (4 * L2)) * (-F(L2 - z + H) + F(-L2 - z + H) + F(L2 - z - H) - F(-L2 - z - H));
/** নাড়ার পাল্লা (m), আর ঘোরানোর জেনারেটরে এক প্যাঁচের সর্বোচ্চ ফ্লাক্স (Wb) */
export const AMP = 0.085, CORE = 3e-4;
const TOP = (() => { let m = 0; for (let i = 0; i < 720; i++) { const a = (i / 720) * TAU; m = Math.max(m, Math.abs(slope(AMP * Math.sin(a)) * AMP * TAU * Math.cos(a))); } return m; })();
/** নিজে নিজে চললে ভোল্টেজের চূড়া: f বার প্রতি সেকেন্ডে, n প্যাঁচ */
export const peak = (step: Make, f: number, n: number) => n * f * (step === "spin" ? CORE * TAU : TOP);

// ---- ধাতুর নলে পড়া ----
// ছোট চুম্বক (৬ মিমি ব্যাসার্ধ, ১০ মিমি লম্বা), নল ৩০ সেমি, ভেতরের ব্যাসার্ধ ৮.৫ মিমি। নলের ঘূর্ণি স্রোত বাধা দেয় বেগের সমানুপাতে: F = kv
export const g = 9.81, PIPE = 0.3, BORE = 0.0085, MU = 4e-7 * Math.PI, VOL = Math.PI * 0.006 ** 2 * 0.01, DIPOLE = (1.2 * VOL) / MU, MASS = VOL * 7500;
/** সূত্রটা চুম্বককে বিন্দু ধরে। আসল আকারের চুম্বকের পুরো হিসাব থেকে পাওয়া সংশোধন: দেয়াল ০.৫, ১, … ৩ মিমি */
const FIT = [0.953, 0.957, 0.96, 0.963, 0.965, 0.966];
export const drag = (metal: number, mm: number) => (45 / 1024) * (MU * DIPOLE) ** 2 * METALS[metal].s * ((BORE ** -3 - (BORE + mm / 1000) ** -3) / 3) * FIT[Math.round(mm * 2) - 1];
/** t সেকেন্ডে কতটা পড়ল (m) */
export const fallen = (t: number, k: number) => { if (!k) return (g * t * t) / 2; const v = (MASS * g) / k, q = MASS / k; return v * (t - q * (1 - Math.exp(-t / q))); };
/** নল পেরোতে কত সেকেন্ড */
export const passing = (k: number) => { let a = 0, b = 60; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (fallen(m, k) < PIPE) a = m; else b = m; } return b; };

// ---- ছবি ----
const INK = "rgb(26 9 2 / .92)", SOFT = "rgb(255 238 216 / .88)", UNIT = 0.125, HALF = H / UNIT, REACH = 0.74, SPAN = 3, WAIT = 0.6;
type P2 = [number, number];
/** চুম্বকের ক্ষেত্ররেখা: দুই মেরু থেকে হিসাব করে একবারই আঁকা পথ */
let paths: P2[][] | null = null;
const lines = () => (paths ??= [18, 40, 66, 95, 126].map((deg) => {
  const q = HALF * 0.92, out: P2[] = []; let x = q + 0.03 * Math.cos((deg * Math.PI) / 180), y = 0.03 * Math.sin((deg * Math.PI) / 180);
  for (let i = 0; i < 500; i++) { out.push([x, y]); const a = Math.hypot(x - q, y) ** 3, b = Math.hypot(x + q, y) ** 3, u = (x - q) / a - (x + q) / b, v = y / a - y / b, m = Math.hypot(u, v); x += (u / m) * 0.012; y += (v / m) * 0.012; if (Math.hypot(x + q, y) < 0.03 || Math.hypot(x, y) > 3) break; } return out;
}));
function bar(c: C, x: number, y: number, s: number, a: number, k = 1) {
  const w = HALF * s * k, h = 0.1 * s * k; c.save(); c.translate(x, y); c.rotate(a); c.shadowColor = "rgb(0 0 0 / .5)"; c.shadowBlur = s * 0.05; c.shadowOffsetY = s * 0.02;
  const n = c.createLinearGradient(0, -h, 0, h), z = c.createLinearGradient(0, -h, 0, h); n.addColorStop(0, "#ff9a5c"); n.addColorStop(0.35, "#ea5a1c"); n.addColorStop(1, "#8f2c08"); z.addColorStop(0, "#fffaf2"); z.addColorStop(0.4, "#f2d8b8"); z.addColorStop(1, "#a9825c");
  c.fillStyle = z; box(c, -w, -h, w * 2, h * 2, h * 0.3); c.fill(); c.shadowColor = "transparent"; c.save(); c.beginPath(); c.rect(0, -h, w + 2, h * 2); c.clip(); c.fillStyle = n; box(c, -w, -h, w * 2, h * 2, h * 0.3); c.fill(); c.restore();
  for (const [q, t, col] of [[0.62, "N", "#fff3e4"], [-0.62, "S", "#7a3510"]] as const) { c.save(); c.translate(q * w, 0); c.rotate(-a); label(c, t, 0, h * 0.06, h * 1.15, col); c.restore(); } c.restore();
}
/** কয়েলের পেছনের বা সামনের অর্ধেক। flow: স্রোতের বিন্দু কতটা এগিয়েছে, live: স্রোত কত জোরে */
function coil(c: C, x: number, y: number, s: number, len: number, n: number, front: boolean, flow: number, live: number, r = 0.208) {
  const rx = 0.055 * s, ry = r * s, a = front ? -Math.PI / 2 : Math.PI / 2; for (let i = 0; i < n; i++) {
    const X = x - (len * s) / 2 + (len * s * i) / (n - 1); if (live > 0.05) { line(c, `rgb(255 190 100 / ${0.28 * live * (front ? 1 : 0.6)})`, s * 0.034); c.beginPath(); c.ellipse(X, y, rx, ry, 0, a, a + Math.PI); c.stroke(); }
    line(c, front ? `rgb(${Math.round(224 + 31 * live)} ${Math.round(134 + 80 * live)} ${Math.round(66 + 90 * live)})` : "#7c3f18", Math.max(1.6, s * (n > 12 ? 0.0125 : 0.016))); c.beginPath(); c.ellipse(X, y, rx, ry, 0, a, a + Math.PI); c.stroke();
    if (live > 0.03) for (const q of [0, Math.PI]) { const u = flow + q + i * 0.7, k = Math.cos(u); if (k > 0 === front) dot(c, X + rx * k, y + ry * Math.sin(u), s * 0.013, `rgb(255 246 226 / ${clamp(live * 2.4) * (front ? 1 : 0.45)})`); }
  }
}
function bulb(c: C, x: number, y: number, s: number, heat: number) {
  const r = 0.1 * s, k = clamp(heat, 0, 1.4); put(c, glow("255 176 74"), x, y, s * (0.24 + 0.62 * k), 0.12 + 0.88 * clamp(k)); if (k > 0.5) put(c, glow("255 236 190"), x, y, s * 0.3 * k, clamp(k) * 0.9);
  c.fillStyle = "#6e4526"; box(c, x - r * 0.42, y + r * 0.82, r * 0.84, r * 0.72, r * 0.12); c.fill(); line(c, "#c99a6c", Math.max(1, s * 0.009)); for (const q of [1, 1.2, 1.4]) seg(c, x - r * 0.42, y + r * q, x + r * 0.42, y + r * q);
  const p = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); p.addColorStop(0, `rgb(255 250 236 / ${0.4 + 0.6 * clamp(k)})`); p.addColorStop(1, `rgb(255 ${Math.round(196 + 30 * clamp(k))} 120 / ${0.16 + 0.7 * clamp(k)})`); c.fillStyle = p; c.beginPath(); c.arc(x, y, r, 0.72 * Math.PI, 0.28 * Math.PI); c.lineTo(x + r * 0.4, y + r * 0.9); c.lineTo(x - r * 0.4, y + r * 0.9); c.closePath(); c.fill(); line(c, "rgb(255 240 220 / .55)", 1.3); c.stroke();
  line(c, k > 0.08 ? `rgb(255 ${Math.round(150 + 100 * clamp(k))} ${Math.round(60 + 170 * clamp(k))})` : "#8a5a34", Math.max(1.2, s * 0.011)); c.lineJoin = "round"; poly(c, [[x - r * 0.2, y + r * 0.8], [x - r * 0.34, y], [x - r * 0.17, y - r * 0.22], [x, y], [x + r * 0.17, y - r * 0.22], [x + r * 0.34, y], [x + r * 0.2, y + r * 0.8]], false); c.stroke();
}
/** তারের পথ ধরে চলা স্রোতের বিন্দু */
function wire(c: C, pts: P2[], s: number, flow: number, live: number) {
  line(c, "#7c3f18", s * 0.024); c.lineJoin = "round"; c.lineCap = "round"; poly(c, pts, false); c.stroke(); line(c, `rgb(255 ${Math.round(170 + 60 * live)} ${Math.round(96 + 80 * live)})`, s * 0.011); poly(c, pts, false); c.stroke(); if (live < 0.03) return;
  let all = 0; const legs = pts.slice(1).map((p, i) => { const d = Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]); all += d; return d; }), gap = s * 0.11;
  for (let d = (((flow * s * 0.055) % gap) + gap) % gap; d < all; d += gap) { let q = d, i = 0; while (i < legs.length - 1 && q > legs[i]) q -= legs[i++]; const u = q / legs[i]; dot(c, pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u, s * 0.014, `rgb(255 246 226 / ${clamp(live * 2.4)})`); }
}

export function makeMagnet(): Sim<MagnetP> {
  let was: Make | "" = "", ph = -0.6, x = 0, a = 0, held = false, hot = false, grip = 0, to = 0, heat = 0, flow = 0, clock = 0, told = 0, fall = 0, kick = -1, sort = ""; const past: [number, number][] = [], hand: [number, number][] = [];
  const mid = (f: Stage) => f.y - tall(f) * (mini() ? -0.12 : 0.2);
  const over = (px: number, py: number, f: Stage, p: MagnetP) => { if (p.step === "drop") return false; const X = px - f.x, Y = py - mid(f); if (p.step === "spin") return Math.hypot(X, Y) < f.s * 0.42; return Math.abs(X - x * f.s) < f.s * 0.42 && Math.abs(Y) < Math.max(30, f.s * 0.18); };
  return {
    over: (px, py, f, p) => { hot = over(px, py, f, p); return hot ? "grab" : ""; },
    grab: (px, py, f, p) => { held = over(px, py, f, p); if (held) { if (p.step === "spin") { grip = Math.atan2(py - mid(f), px - f.x) - a; to = a; } else { grip = px - f.x - x * f.s; to = x; } } return held; },
    drag: (px, py, f, p) => { if (p.step === "spin") { const q = Math.atan2(py - mid(f), px - f.x) - grip; to += Math.atan2(Math.sin(q - to), Math.cos(q - to)); } else to = clamp((px - grip - f.x) / f.s, -REACH, REACH); },
    drop: (p) => { held = false; p.hold(); }, tap: (_, __, ___, p) => { if (p.step === "drop") fall = 0; },
    draw(c, f, t, dt, p) {
      const { s } = f, v = tall(f), small = mini(), y = mid(f), spin = p.step === "spin";
      if (was !== p.step) { was = p.step; ph = -0.6; x = 0; a = 0; held = false; past.length = hand.length = 0; heat = 0; fall = 0; } if (kick !== p.kick) { if (kick >= 0) fall = 0; kick = p.kick; }
      starsBack(c, f, t, 60);
      if (p.step === "drop") { const key = `${p.metal}/${p.at}`; if (key !== sort) { sort = key; fall = 0; } fall += dt; pipes(c, f, v, p, t); if (fall > passing(drag(p.metal, p.at)) + WAIT + 1.8 && p.run) fall = 0; return; }

      // চুম্বক কোথায়, আর তাতে এই মুহূর্তে কত ভোল্ট
      let V = 0; const w = TAU * p.at; clock += dt;
      if (held) { const old = spin ? a : x, now = near(old, to, dt, 24), rate = dt ? (now - old) / dt : 0; if (spin) { a = now; V = p.n * CORE * Math.sin(a) * rate; } else { x = now; V = -p.n * slope(x * UNIT) * rate * UNIT; } if (!dt) V = 0; }
      else if (p.run) { if (spin) { a += w * dt; V = p.n * CORE * w * Math.sin(a); } else { const want = AMP / UNIT; if (ph === -9) { ph = Math.asin(clamp(x / want, -1, 1)); } ph += w * dt; x = want * Math.sin(ph); V = -p.n * slope(x * UNIT) * AMP * w * Math.cos(ph); } }
      if (held || !p.run) ph = -9;
      if (dt) { hand.push([clock, Math.abs(V)]); past.push([clock, V]); } while (hand.length && hand[0][0] < clock - 0.9) hand.shift(); while (past.length && past[0][0] < clock - SPAN) past.shift();
      heat = near(heat, (V / BRIGHT) ** 2, dt, 9); flow += clamp(V, -9, 9) * dt * 3.2; const live = clamp(Math.abs(V) / 3.4), most = p.run && !held ? peak(p.step, p.at, p.n) : Math.max(0, ...hand.map((q) => q[1]));
      told += dt; if (told > 0.12 || !dt) { told = 0; p.tell({ peak: most, moving: held || p.run }); }

      const count = p.n / 100 + (small ? 4 : 5) + (p.n === 600 ? 2 : 0), by = y - (small ? s * 0.56 : v * 0.5), cx = f.x + x * s; put(c, glow("255 140 60"), f.x, y, s * 1.2, 0.2);
      if (spin) {
        const X = 0.6 * s, core = Math.cos(a), low = y + s * 0.34; line(c, "#4a2714", s * 0.12); c.lineJoin = "round"; c.lineCap = "butt"; poly(c, [[f.x - s * 0.43, y], [f.x - s * 0.86, y], [f.x - s * 0.86, low], [f.x + s * 0.86, low], [f.x + s * 0.86, y], [f.x + s * 0.43, y]], false); c.stroke(); line(c, `rgb(255 170 90 / ${0.1 + 0.6 * Math.abs(core)})`, s * 0.05); c.stroke();
        for (const q of [-1, 1]) { coil(c, f.x + q * X, y, s, 0.2, Math.round(count * 0.6), false, flow, live, 0.16); line(c, "#5d3218", s * 0.12); seg(c, f.x + q * s * 0.44, y, f.x + q * s * 0.8, y); line(c, `rgb(255 170 90 / ${0.1 + 0.6 * Math.abs(core)})`, s * 0.05); seg(c, f.x + q * s * 0.44, y, f.x + q * s * 0.8, y); coil(c, f.x + q * X, y, s, 0.2, Math.round(count * 0.6), true, flow, live, 0.16); }
        const wy = by + s * 0.13; wire(c, [[f.x - X - s * 0.1, y - s * 0.16], [f.x - X - s * 0.1, wy], [f.x - s * 0.02, wy]], s, flow, live); wire(c, [[f.x + s * 0.02, wy], [f.x + X + s * 0.1, wy], [f.x + X + s * 0.1, y - s * 0.16]], s, flow, live);
        line(c, `rgb(255 244 228 / ${hot || held ? 0.9 : 0.2 + 0.25 * (0.5 + 0.5 * Math.sin(t * 4))})`, 1.6); c.setLineDash([4, 7]); c.beginPath(); c.arc(f.x, y, s * 0.365, 0, TAU); c.stroke(); c.setLineDash([]); bar(c, f.x, y, s, a, 0.98); dot(c, f.x, y, s * 0.026, "#3c1c0c"); dot(c, f.x, y, s * 0.012, "#ffe2bf");
      } else {
        for (const q of lines()) for (const k of [1, -1]) { line(c, "rgb(255 206 150 / .27)", 1.4); poly(c, q.map(([i, j]): P2 => [cx + i * s, y + k * j * s]), false); c.stroke(); const n = q.length, m = q[Math.floor((((t * 0.22 + q[5][1] * 9) % 1) + 1) % 1 * (n - 1))]; dot(c, cx + m[0] * s, y + k * m[1] * s, s * 0.009, "rgb(255 226 184 / .75)"); }
        const e = 0.2 * s, wy = by + s * 0.13; wire(c, [[f.x - e, y - s * 0.2], [f.x - e, wy], [f.x - s * 0.02, wy]], s, flow, live); wire(c, [[f.x + s * 0.02, wy], [f.x + e, wy], [f.x + e, y - s * 0.2]], s, flow, live);
        coil(c, f.x, y, s, 0.4, count, false, flow, live); bar(c, cx, y, s, 0); coil(c, f.x, y, s, 0.4, count, true, flow, live);
        if (!small) { line(c, `rgb(255 244 228 / ${hot || held ? 0.95 : 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 4))})`, 1.7); box(c, cx - s * 0.36, y - s * 0.14, s * 0.72, s * 0.28, s * 0.06); c.stroke(); }
      }
      bulb(c, f.x, by, s, small ? Math.max(heat, 0.8) : heat); if (small) return;

      // নিচের গ্রাফ: গত তিন সেকেন্ডের ভোল্টেজ
      const g1 = f.y + v * 0.3, g0 = f.y + v * 0.86, m = (g0 + g1) / 2, unit = (g0 - g1) / 2 / 8, gy = (q: number) => m - clamp(q, -8, 8) * unit; c.fillStyle = "rgb(18 6 2 / .72)"; box(c, f.x - s * 1.04, g1 - s * 0.05, s * 2.08, g0 - g1 + s * 0.1, s * 0.05); c.fill();
      line(c, "rgb(255 236 212 / .28)", 1); seg(c, f.x - s, m, f.x + s, m); line(c, "rgb(255 236 212 / .42)", 1.2); c.setLineDash([5, 5]); for (const q of [BRIGHT, -BRIGHT]) seg(c, f.x - s, gy(q), f.x + s, gy(q)); c.setLineDash([]);
      const gx = (q: number) => f.x + s * 0.94 - ((clock - q) / SPAN) * s * 1.94; if (past.length > 1) { line(c, "#ffd9a6", 2.6); c.lineJoin = "round"; poly(c, past.map(([q, u]): P2 => [gx(q), gy(u)]), false); c.stroke(); } const end = gy(V); put(c, glow("255 200 130"), f.x + s * 0.94, end, s * 0.09, 0.9); dot(c, f.x + s * 0.94, end, s * 0.02, "#fff4e2");
      label(c, `+${bn(BRIGHT)} ভোল্ট`, f.x - s * 0.84, gy(BRIGHT) - s * 0.045, s * 0.05, SOFT, INK); label(c, `−${bn(BRIGHT)} ভোল্ট`, f.x - s * 0.84, gy(-BRIGHT) + s * 0.05, s * 0.05, SOFT, INK);
    },
  };

  function pipes(c: C, f: Stage, v: number, p: MagnetP, t: number) {
    const { s } = f, top = f.y - v * 0.66, len = v * 1.14, w = s * 0.15, k = drag(p.metal, p.at), run = Math.max(0, fall - WAIT), wall = s * (0.022 + 0.014 * p.at);
    for (const [q, name, kk] of [[-0.5, "প্লাস্টিক", 0], [0.5, METALS[p.metal].name, k]] as const) {
      const X = f.x + q * s, done = passing(kk), late = run - done, y = fallen(Math.min(run, done), kk) / PIPE + (late > 0 ? Math.min(0.06, late * 1.2) : 0), Y = top + y * len, inside = run > 0 && late < 0, now = kk ? (MASS * g) / kk * (1 - Math.exp((-run * kk) / MASS)) : 0, force = kk && inside ? (kk * now) / (MASS * g) : 0;
      put(c, glow("255 140 60"), X, Y, s * 0.5, 0.22 + 0.3 * force); const col = kk ? ["#d8a85a", "#d9cfc4", "#e07a3c"][p.metal] : "#8d7a6c";
      line(c, `rgb(255 226 190 / ${kk ? 0.4 : 0.28})`, 1.3); c.beginPath(); c.ellipse(X, top, w + wall, s * 0.05, 0, Math.PI, TAU); c.stroke(); c.fillStyle = "rgb(16 6 2 / .5)"; c.fillRect(X - w, top, w * 2, len);
      const rings = (front: boolean) => { if (!inside || !kk) return; for (const [d, amp] of [[0.075, 1], [0.13, 0.7], [0.19, 0.36], [0.255, 0.16]]) for (const side of [-1, 1]) { const yy = Y + side * d * s * 1.35; if (yy < top || yy > top + len) continue; const al = amp * force, from = front ? 0 : Math.PI; line(c, `rgb(255 190 104 / ${al * (front ? 0.95 : 0.4)})`, s * 0.02); c.beginPath(); c.ellipse(X, yy, w + wall * 0.5, s * 0.045, 0, from, from + Math.PI); c.stroke(); for (let i = 0; i < 4; i++) { const u = side * t * 3 + (i * TAU) / 4; if (Math.sin(u) > 0 === front) dot(c, X + (w + wall * 0.5) * Math.cos(u), yy + s * 0.045 * Math.sin(u), s * 0.012, `rgb(255 248 232 / ${al * (front ? 1 : 0.5)})`); } } };
      rings(false); bar(c, X, Y, s, -Math.PI / 2, 0.34);
      for (const d of [-1, 1]) { const x0 = d < 0 ? X - w - wall : X + w, sh = c.createLinearGradient(x0, 0, x0 + wall, 0); sh.addColorStop(0, col); sh.addColorStop(0.45, kk ? "#fff0dc" : "#c9b8a8"); sh.addColorStop(1, kk ? "#7a3a16" : "#54453a"); c.fillStyle = sh; c.fillRect(x0, top, wall, len); }
      line(c, `rgb(255 226 190 / ${kk ? 0.7 : 0.45})`, 1.5); c.beginPath(); c.ellipse(X, top, w + wall, s * 0.05, 0, 0, Math.PI); c.stroke(); c.beginPath(); c.ellipse(X, top + len, w + wall, s * 0.05, 0, 0, Math.PI); c.stroke(); rings(true);
      label(c, name, X, top - s * 0.15, s * 0.066, SOFT, INK); label(c, `${bn(Math.min(run, done).toFixed(2))} সেকেন্ড`, X, top + len + v * 0.31, s * (late > 0 ? 0.078 : 0.07), late > 0 ? "#ffe1b8" : SOFT, INK);
    }
    label(c, "৩০ সেমি নল, চওড়া করে আঁকা", f.x, f.y + v * 0.92, s * 0.048, "rgb(255 238 216 / .7)", INK);
  }
}

/** ছোট কার্ডের ছবি */
export const TILE = tile<MagnetP>(makeMagnet, () => ({ step: "shake", at: 1.5, n: 400, metal: 2, run: true, kick: 0, hold: no, tell: no }), 1.12, -0.04);
