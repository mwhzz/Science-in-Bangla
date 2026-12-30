import { dot, glow, line, mod, poly, put, ring, seg, starsBack, TAU, type C, type Stage } from "../draw";
import { bn } from "../format";
import { box, clamp, knob, label, mini, near, tall, no, tile, type Sim } from "./sim";

export type Ride = "pass" | "move" | "jet";
export type Ear = { f: number; way: "in" | "side" | "out"; boom: boolean; heard: boolean };
export type DopplerP = { step: Ride; kmh: number; run: boolean; hear: (f: number, loud: number, boom: boolean) => void; tell: (e: Ear) => void };
/** শব্দের বেগ (২০°C বাতাসে, m/s), সাইরেনের আসল সুর (Hz), আর ছবির এক একক = কত মিটার */
export const SOUND = 343, SIREN = 700, METRES = 312;
export const mach = (kmh: number) => kmh / 3.6 / SOUND;
export const LIMITS: Record<Ride, [number, number, number]> = { pass: [0, 600, 20], move: [0, 600, 20], jet: [600, 2400, 100] };

/** এই মুহূর্তে কানে যে শব্দ আসছে, সেটা কতক্ষণ আগে বেরিয়েছিল (সেকেন্ড)। X: শ্রোতা উৎসের কত সামনে, Y: রাস্তা থেকে কত দূরে, মিটারে।
 *  শর্ত: তখনকার দূরত্ব = শব্দের বেগ × সময়। শব্দের চেয়ে জোরে চললে উত্তর দুটো হয়, বা একটাও না */
export const delays = (X: number, Y: number, v: number) => {
  const a = SOUND ** 2 - v ** 2, d = X * X * v * v + a * (X * X + Y * Y); if (d < 0) return [];
  if (Math.abs(a) < 1e-6) return X < 0 ? [(X * X + Y * Y) / (-2 * X * v)] : [];
  return [(X * v + Math.sqrt(d)) / a, (X * v - Math.sqrt(d)) / a].filter((t) => t > 0).sort((p, q) => p - q);
};
/** উৎস চলছে: বেরোনোর মুহূর্তে সে শ্রোতার দিকে কত জোরে আসছিল, সুর বদলায় তাতেই */
export const fromMover = (X: number, Y: number, v: number) => delays(X, Y, v).map((t) => SIREN / Math.abs(1 - (v * (X + v * t)) / (SOUND * SOUND * t)));
/** শ্রোতা চলছে, উৎস থেমে: সেকেন্ডে কটা ঢেউ পার হয় */
export const forMover = (X: number, Y: number, v: number) => SIREN * (1 + (v * X) / (Math.hypot(X, Y) * SOUND));

const INK = "rgb(26 9 2 / .92)", SOFT = "rgb(255 238 216 / .86)", EDGE = 1.02, OFF = 0.2, BEAT = 1 / 6, SLOW = 4;
type P2 = [number, number];

function ambulance(c: C, x: number, y: number, k: number, t: number) {
  c.save(); c.translate(x, y); c.fillStyle = "rgb(0 0 0 / .35)"; c.beginPath(); c.ellipse(0, k * 0.02, k * 0.62, k * 0.06, 0, 0, TAU); c.fill();
  const g = c.createLinearGradient(0, -k * 0.6, 0, 0); g.addColorStop(0, "#fff8ee"); g.addColorStop(1, "#e7c39c"); c.fillStyle = g; c.beginPath(); c.moveTo(-k * 0.56, -k * 0.1); c.lineTo(-k * 0.56, -k * 0.54); c.quadraticCurveTo(-k * 0.56, -k * 0.6, -k * 0.5, -k * 0.6); c.lineTo(k * 0.2, -k * 0.6); c.lineTo(k * 0.4, -k * 0.36); c.lineTo(k * 0.55, -k * 0.3); c.quadraticCurveTo(k * 0.58, -k * 0.28, k * 0.58, -k * 0.22); c.lineTo(k * 0.58, -k * 0.1); c.closePath(); c.fill();
  c.fillStyle = "#e2571c"; c.fillRect(-k * 0.56, -k * 0.25, k * 1.14, k * 0.07); c.fillRect(-k * 0.29, -k * 0.52, k * 0.07, k * 0.22); c.fillRect(-k * 0.365, -k * 0.445, k * 0.22, k * 0.07); c.fillStyle = "#4a2413"; poly(c, [[k * 0.1, -k * 0.53], [k * 0.19, -k * 0.53], [k * 0.33, -k * 0.36], [k * 0.1, -k * 0.36]]); c.fill();
  for (const q of [-0.32, 0.34]) { dot(c, k * q, -k * 0.09, k * 0.12, "#26100a"); dot(c, k * q, -k * 0.09, k * 0.055, "#d9a877"); }
  const on = Math.floor(t * 5) % 2; for (const [i, q] of [[0, -0.02], [1, 0.09]] as const) { if (on === i) put(c, glow(i ? "255 90 50" : "255 200 90"), k * q, -k * 0.65, k * 0.42, 1); c.fillStyle = on === i ? "#fff3d8" : i ? "#a83a16" : "#c98a2e"; box(c, k * (q - 0.045), -k * 0.67, k * 0.09, k * 0.075, k * 0.02); c.fill(); } c.restore();
}
function person(c: C, x: number, y: number, k: number, cart: boolean, t: number, run: boolean) {
  c.save(); c.translate(x, y); if (cart) { c.fillStyle = "#c9743a"; box(c, -k * 0.34, -k * 0.2, k * 0.68, k * 0.09, k * 0.03); c.fill(); for (const q of [-0.2, 0.2]) { dot(c, k * q, -k * 0.07, k * 0.08, "#26100a"); dot(c, k * q, -k * 0.07, k * 0.035, "#ffd9ae"); } line(c, "#c9743a", k * 0.05); c.lineCap = "round"; seg(c, k * 0.27, -k * 0.2, k * 0.3, -k * 0.62); if (run) { line(c, "rgb(255 232 204 / .5)", 1.5); for (let i = 0; i < 3; i++) { const u = mod(t * 1.7 + i / 3, 1); seg(c, -k * (0.45 + u * 0.4), -k * (0.3 + i * 0.2), -k * (0.65 + u * 0.4), -k * (0.3 + i * 0.2)); } } c.translate(0, -k * 0.18); }
  line(c, "#ffe2bf", k * 0.1); c.lineCap = "round"; seg(c, -k * 0.07, 0, -k * 0.03, -k * 0.26); seg(c, k * 0.07, 0, k * 0.03, -k * 0.26); c.fillStyle = "#ff9d4a"; box(c, -k * 0.11, -k * 0.58, k * 0.22, k * 0.36, k * 0.09); c.fill(); line(c, "#ffe2bf", k * 0.07); seg(c, k * 0.09, -k * 0.48, cart ? k * 0.28 : k * 0.15, cart ? -k * 0.42 : -k * 0.26); seg(c, -k * 0.09, -k * 0.48, -k * 0.14, -k * 0.28); dot(c, 0, -k * 0.73, k * 0.135, "#ffe2bf"); c.fillStyle = "#5a2a12"; c.beginPath(); c.arc(0, -k * 0.75, k * 0.14, Math.PI, 0); c.fill(); c.restore();
}
function jet(c: C, x: number, y: number, k: number) {
  c.save(); c.translate(x, y); const g = c.createLinearGradient(0, -k * 0.1, 0, k * 0.1); g.addColorStop(0, "#fff6ea"); g.addColorStop(1, "#c98a5a"); put(c, glow("255 170 80"), -k * 0.56, 0, k * 0.26, 0.9); c.fillStyle = "#b4622c"; poly(c, [[k * 0.05, 0], [-k * 0.36, k * 0.2], [-k * 0.44, k * 0.2], [-k * 0.26, 0]]); c.fill(); c.fillStyle = g; c.beginPath(); c.moveTo(k * 0.62, k * 0.015); c.quadraticCurveTo(k * 0.3, -k * 0.09, 0, -k * 0.09); c.lineTo(-k * 0.5, -k * 0.06); c.lineTo(-k * 0.5, k * 0.05); c.lineTo(0, k * 0.07); c.quadraticCurveTo(k * 0.35, k * 0.07, k * 0.62, k * 0.015); c.fill(); poly(c, [[-k * 0.24, -k * 0.07], [-k * 0.48, -k * 0.29], [-k * 0.56, -k * 0.29], [-k * 0.49, -k * 0.05]]); c.fill(); c.fillStyle = "#4a2413"; c.beginPath(); c.ellipse(k * 0.25, -k * 0.075, k * 0.1, k * 0.035, 0.12, Math.PI, 0); c.fill(); c.restore();
}

export function makeDoppler(): Sim<DopplerP> {
  let x = -EDGE, was: Ride | "" = "", clock = 0, hot = false, held = false, grip = 0, ping = 0, last = -1, told = 0, boom = 9, deaf = true, M = 0, rest = 0;
  const lay = (f: Stage, p: DopplerP) => { const v = tall(f); return p.step === "jet" ? { v, y: f.y - v * 0.5, lx: -0.42, ly: f.y + v * 0.68 } : { v, y: f.y - v * (mini() ? 0 : 0.2), lx: 0, ly: 0 }; };
  const last2 = (f: Stage, p: DopplerP) => { if (p.step !== "jet") return EDGE; const l = lay(f, p); return Math.max(1.3, l.lx + ((l.ly - l.y) / f.s) * Math.sqrt(Math.max(0, mach(p.kmh) ** 2 - 1)) + 0.45); };
  const over = (a: number, b: number, f: Stage, p: DopplerP) => { const l = lay(f, p); return Math.abs(a - f.x - x * f.s) < Math.max(34, f.s * 0.18) && b > l.y - f.s * 0.24 && b < l.y + f.s * 0.12; };
  return {
    over: (a, b, f, p) => { hot = over(a, b, f, p); return hot ? "grab" : ""; },
    grab: (a, b, f, p) => { held = over(a, b, f, p); if (held) grip = a - f.x - x * f.s; return held; },
    drag: (a, _, f) => { x = clamp((a - grip - f.x) / f.s, -EDGE, EDGE); rest = 0; }, drop: () => { held = false; },
    tap: (a, b, f, p) => { const l = lay(f, p); if (Math.abs(a - f.x) < f.s * 1.05 && b > l.y - f.s * 0.4) { x = clamp((a - f.x) / f.s, -EDGE, EDGE); rest = 0; } },
    draw(c, f, t, dt, p) {
      const { s } = f, small = mini(), isJet = p.step === "jet", moving = p.step === "move"; if (was !== p.step) { was = p.step; x = isJet ? -EDGE : -0.86; boom = 9; deaf = true; M = mach(p.kmh); rest = 0; }
      const l = lay(f, p), pace = isJet ? 1 / SLOW : 1; M = Math.abs(M - mach(p.kmh)) < 0.002 ? mach(p.kmh) : near(M, mach(p.kmh), dt, 9); const speed = M * SOUND, go = p.run && !held;
      if (p.run) clock += dt * pace; if (go) { x += (speed / METRES) * pace * dt; if (x > last2(f, p)) { x = last2(f, p); rest += dt; if (rest > 0.7) { x = -EDGE; rest = 0; deaf = true; } } } boom += dt; ping = Math.max(0, ping - dt * 5);

      // ঠিক এই মুহূর্তে কান কী পাচ্ছে
      const X = (moving ? -x : l.lx - x) * METRES, Y = isJet ? ((l.ly - l.y) / s) * METRES : OFF * METRES, wait = moving ? [Math.hypot(X, Y) / SOUND] : delays(X, Y, speed), all = moving ? [forMover(X, Y, speed)] : fromMover(X, Y, speed), heard = all.length > 0;
      if (heard && deaf && isJet && M > 1 && (go || held)) boom = 0; deaf = !heard; const tone = heard ? all[0] : 0, n = heard ? Math.floor((clock - wait[0]) / BEAT) : last; if (n !== last) { last = n; if (p.run) ping = 1; }
      if (!small) { const dist = heard ? wait[0] * SOUND : 1e6, busy = p.run && rest < 0.1; p.hear(tone, busy && heard ? clamp(70 / (dist + 30)) : 0, boom === 0); told += dt; if (told > 0.12 || boom === 0 || dt === 0) { told = 0; const part = speed ? (tone / SIREN - 1) / Math.max(M, 0.01) : 0; p.tell({ f: tone, way: part > 0.16 && X > 0 ? "in" : part < -0.16 && X < 0 ? "out" : "side", boom: boom < 1.6, heard }); } }

      starsBack(c, f, t, 60); const sx = f.x + (moving ? 0 : x) * s, sy = moving ? l.y : l.y, ex = f.x + (moving ? x : l.lx) * s, ey = isJet ? l.ly : l.y + OFF * s; put(c, glow("255 150 70"), sx, sy, s * 1.1, 0.24);
      const road = l.y + (moving ? OFF * s : 0) + s * 0.005; if (isJet) { const g = c.createLinearGradient(0, l.ly, 0, f.h); g.addColorStop(0, "#6b3412"); g.addColorStop(1, "#1a0903"); c.fillStyle = g; c.fillRect(0, l.ly, f.w, f.h - l.ly); line(c, "rgb(255 226 190 / .6)", 1.5); seg(c, 0, l.ly, f.w, l.ly); }
      // ঢেউ: প্রতিটা বৃত্ত যেখানে বেরিয়েছিল সেখানেই তার কেন্দ্র
      const off = mod(clock, BEAT); for (let i = 0; i < 26; i++) { const age = off + i * BEAT, r = ((SOUND * age) / METRES) * s; if (r > s * 4) break; const cx = moving ? sx : sx - ((speed * age) / METRES) * s, a = clamp(1.05 - r / (s * (isJet ? 3.2 : 2.3))); if (a <= 0) continue; line(c, `rgb(255 206 140 / ${0.62 * a})`, Math.max(1.3, s * 0.009)); c.save(); if (isJet) { c.beginPath(); c.rect(0, 0, f.w, l.ly); c.clip(); } ring(c, cx, sy, r); c.restore(); }
      if (isJet && M > 1.0001) { const mu = Math.asin(1 / M), L = s * 4.4; c.save(); c.beginPath(); c.rect(0, 0, f.w, l.ly); c.clip(); for (const q of [1, -1]) { const X2 = sx - Math.cos(mu) * L, Y2 = sy + q * Math.sin(mu) * L; line(c, "rgb(255 150 60 / .3)", s * 0.05); c.lineCap = "round"; seg(c, sx, sy, X2, Y2); line(c, "#fff1dc", Math.max(2, s * 0.013)); seg(c, sx, sy, X2, Y2); } c.restore(); }
      if (!isJet) { const g = c.createLinearGradient(0, road, 0, road + s * 0.05); g.addColorStop(0, "rgb(255 214 168 / .5)"); g.addColorStop(1, "rgb(255 170 100 / 0)"); c.fillStyle = g; c.fillRect(0, road, f.w, s * 0.05); line(c, "rgb(255 232 204 / .6)", 1.6); seg(c, 0, road, f.w, road); }

      const k = s * (small ? 0.34 : 0.24); put(c, glow("255 226 170"), ex, ey - k * 0.6, s * 0.26, 0.25 + 0.75 * ping * (heard ? 1 : 0)); if (boom < 0.9) { for (let i = 0; i < 3; i++) { line(c, `rgb(255 240 214 / ${1 - boom / 0.9})`, s * 0.02); ring(c, ex, ey - k * 0.6, s * (0.1 + boom * (0.5 + i * 0.22))); } }
      if (isJet) jet(c, sx, sy, s * 0.26); else ambulance(c, sx, sy, k * 0.95, t); person(c, ex, ey, k * (isJet ? 0.95 : 0.85), moving, t, p.run && speed > 1); if (small) return;
      const hx = f.x + x * s, hy = isJet ? sy : moving ? ey - k * 0.55 : sy - k * 0.3; line(c, `rgb(255 244 228 / ${hot || held ? 0.95 : 0.22 + 0.3 * (0.5 + 0.5 * Math.sin(t * 4))})`, 1.7); ring(c, hx, hy, s * 0.19);
      if (!moving && !isJet) label(c, "তুমি", ex, ey + s * 0.06, s * 0.054, SOFT, INK); if (isJet) label(c, "তুমি", ex, ey + s * 0.07, s * 0.054, SOFT, INK);
      // মাপকাঠি: ছবিটা আসল মাপে
      const m = (200 / METRES) * s, bx = f.x + s - m, by = isJet ? l.ly + l.v * 0.19 : f.y - l.v * 0.92; line(c, "rgb(255 238 216 / .7)", 1.5); seg(c, bx, by, bx + m, by); seg(c, bx, by - 4, bx, by + 4); seg(c, bx + m, by - 4, bx + m, by + 4); label(c, `${bn(200)} মিটার`, bx + m / 2, by + s * 0.07, s * 0.05, SOFT, INK);
      if (isJet) { label(c, `ছবিটা ${bn(SLOW)} গুণ ধীরে চলছে`, f.x - s * 0.52, by + s * 0.03, s * 0.052, SOFT, INK); return; }

      // নিচের গ্রাফ: রাস্তার ঠিক কোন জায়গায় কোন সুর
      const g0 = f.y + l.v * 0.86, g1 = f.y + l.v * 0.3, GY = (q: number) => g0 - ((g0 - g1) * (clamp(q, 300, 1400) - 300)) / 1100, at = (q: number) => (moving ? forMover(-q * METRES, Y, speed) : fromMover(-q * METRES, Y, speed)[0]);
      c.fillStyle = "rgb(18 6 2 / .66)"; box(c, f.x - s * 1.04, g1 - s * 0.11, s * 2.08, g0 - g1 + s * 0.17, s * 0.05); c.fill(); line(c, "rgb(255 236 212 / .14)", 1); for (const q of [500, 900, 1100, 1300]) seg(c, f.x - s, GY(q), f.x + s, GY(q)); line(c, "rgb(255 236 212 / .5)", 1.3); c.setLineDash([5, 5]); seg(c, f.x - s, GY(SIREN), f.x + s, GY(SIREN)); c.setLineDash([]);
      const pts = (a: number, b: number) => Array.from({ length: 81 }, (_, i): P2 => { const q = a + ((b - a) * i) / 80; return [f.x + q * s, GY(at(q))]; }); line(c, "rgb(255 190 120 / .4)", 2); c.lineJoin = "round"; poly(c, pts(-1, 1), false); c.stroke(); const px = clamp(x, -1, 1); if (px > -0.99) { line(c, "#ffe1b8", 3); poly(c, pts(-1, px), false); c.stroke(); }
      const gy = GY(tone); line(c, "rgb(255 236 212 / .4)", 1.2); c.setLineDash([3, 5]); seg(c, hx, road + s * 0.05, hx, gy); c.setLineDash([]); knob(c, f.x + px * s, gy, s * 0.024, 0, false, "255 200 130", "#ffc98a", "#c4570f"); label(c, `${bn(SIREN)} Hz, সাইরেনের আসল সুর`, f.x + (tone > SIREN + 60 || M < 0.02 ? 1 : -1) * s * 0.5, GY(SIREN) + (tone > SIREN + 60 || M < 0.02 ? 1 : 1) * s * 0.07, s * 0.05, SOFT, INK); label(c, "কানে যে সুর পৌঁছায়", f.x + s * 0.62, g1 - s * 0.045, s * 0.052, SOFT, INK);
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile<DopplerP>(makeDoppler, () => ({ step: "pass", kmh: 480, run: true, hear: no, tell: no }), 1.1, -0.02);
