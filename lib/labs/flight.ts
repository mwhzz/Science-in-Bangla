import { arrow, dot, glow, line, mod, poly, put, rnd, seg, starsBack, TAU, type C, type Stage } from "../draw";
import { bn } from "../format";
import { box, clamp, knob, label, mini, near, tall, no, tile, type Sim } from "./sim";

export type Fly = "wing" | "rise" | "glide";
/** at: ডানার কোণ (°) বা ইঞ্জিনের জোর (%); pick: তিন বোতামের কোনটা */
export type FlightP = { step: Fly; at: number; pick: number; run: boolean; set: (v: number) => void };
export const DIAL: Record<Fly, [number, number, number]> = { wing: [-4, 20, 1], rise: [30, 100, 5], glide: [0, 14, 1] };
type P2 = [number, number];

// ---- চার আসনের ছোট প্লেন, সমুদ্রপৃষ্ঠে (SI একক) ----
export const AIR = 1.225, WING = 16.2, G = 9.81, STALL = 15, SPEEDS = [100, 130, 160], LOADS = [{ name: "একা", m: 800 }, { name: "দুজন", m: 950 }, { name: "বোঝাই", m: 1100 }], RUNWAY = 400, SEEN = 600;
/** লিফটের গুণাঙ্ক: ১৫° পর্যন্ত কোণের সঙ্গে সমান হারে বাড়ে, তারপর বাতাস ছিঁড়ে গিয়ে কমে */
export const lifts = (deg: number) => (deg <= STALL ? 0.3 + 0.08 * deg : 1.5 - 0.1 * (deg - STALL));
export const drags = (deg: number) => 0.031 + 0.0545 * lifts(deg) ** 2 + 0.03 * Math.max(0, deg - STALL);
/** ঘণ্টায় kmh বেগে ডানা কত নিউটন তোলে */
export const lift = (kmh: number, deg: number) => 0.5 * AIR * (kmh / 3.6) ** 2 * WING * lifts(deg);
/** যে বেগে ডানা ১০° তুললে লিফট ওজনের সমান হয়, সেই বেগে মাটি ছাড়ে (m/s) */
export const leave = (m: number) => Math.sqrt((2 * m * G) / (AIR * WING * lifts(10)));
export type Run = { pts: { t: number; x: number; v: number; L: number; h: number }[]; off: number; took: number };
/** দৌড় থেকে উড়াল: ইঞ্জিনের টান − বাতাসের বাধা − চাকার ঘর্ষণ = ভর × ত্বরণ। off: কত মিটারে মাটি ছাড়ল (না পারলে ০) */
export const takeoff = (pct: number, m: number): Run => {
  const W = m * G, go = leave(m), pts: Run["pts"] = [], h = 0.02; let v = 0, x = 0, t = 0, off = 0, took = 0, up = 0, n = 0; const pullAt = (u: number) => (pct / 100) * (2600 - 15 * u);
  while (x < SEEN && t < 90) {
    const q = 0.5 * AIR * v * v * WING, nose = off ? 10 : 2 + 8 * clamp((v / go - 0.94) / 0.06), L = q * lifts(nose); if (n++ % 5 === 0) pts.push({ t, x, v, L: Math.min(L, off ? W : L), h: up });
    if (!off) { const a = (pullAt(v) - q * drags(nose) - 0.03 * Math.max(0, W - L)) / m; if (v >= go) { off = x; took = t; } else if (a <= 0.005) break; else v += a * h; if (!off && x >= RUNWAY) break; } else up += Math.max(0, ((pullAt(v) - q * drags(10)) / W) * v) * h; x += v * h; t += h;
  } return { pts, off, took };
};
// ---- ইঞ্জিন বন্ধ করে ভেসে নামা ----
export const PLANES = [{ name: "ছোট প্লেন", c: 0.05, k: 0.058, far: 12 }, { name: "যাত্রীবাহী", c: 0.018, k: 0.048, far: 20 }, { name: "গ্লাইডার", c: 0.01, k: 0.016, far: 45 }];
/** এক কিলোমিটার নামতে নামতে কত কিলোমিটার এগোয়: লিফট ÷ বাধা */
export const ratio = (i: number, deg: number) => { const l = lifts(deg); return l / (PLANES[i].c + PLANES[i].k * l * l); };

// ---- ডানার চারপাশের বাতাস: বৃত্তের চারপাশের প্রবাহকে জুকভস্কির রূপান্তরে ডানার আকারে আনা ----
const CX = -0.09, CY = 0.08, R = Math.hypot(1 - CX, CY), BETA = Math.asin(CY / R);
const div = (a: number, b: number, c: number, d: number): P2 => { const q = c * c + d * d; return [(a * c + b * d) / q, (b * c - a * d) / q]; };
/** ζ তলের বিন্দুতে বাতাসের আসল বেগ, আর ζ কত দ্রুত সরে। দূরের বাতাসের বেগ ১ */
export const wind = (x: number, y: number, a: number): { u: P2; go: P2 } => {
  const p = x - CX, q = y - CY, [i1, j1] = div(1, 0, p, q), i2 = i1 * i1 - j1 * j1, j2 = 2 * i1 * j1, spin = 2 * R * Math.sin(a + BETA), ca = Math.cos(a), sa = Math.sin(a);
  const wx = ca - R * R * (ca * i2 - sa * j2) - spin * j1, wy = -sa - R * R * (ca * j2 + sa * i2) + spin * i1, [k, l] = div(1, 0, x * x - y * y, 2 * x * y), dx = 1 - k, dy = -l, [ux, uy] = div(wx, wy, dx, dy), u: P2 = [ux, -uy], go = div(u[0], u[1], dx, dy); return { u, go };
};
const out = (x: number, y: number): P2 => { const [i, j] = div(1, 0, x, y); return [x + i, y + j]; };
const into = (x: number, y: number): P2 => { const a = x * x - y * y - 4, b = 2 * x * y, m = Math.hypot(a, b), p = Math.sqrt((m + a) / 2), q = Math.sign(b || 1) * Math.sqrt((m - a) / 2), one: P2 = [(x + p) / 2, (y + q) / 2], two: P2 = [(x - p) / 2, (y - q) / 2]; return Math.hypot(one[0] - CX, one[1] - CY) > Math.hypot(two[0] - CX, two[1] - CY) ? one : two; };
const SHAPE: P2[] = Array.from({ length: 91 }, (_, i) => { const q = (i / 90) * TAU; return out(CX + R * Math.cos(q), CY + R * Math.sin(q)); });

// ---- ছবি ----
const INK = "rgb(26 9 2 / .92)", SOFT = "rgb(255 238 216 / .9)", FAINT = "rgb(255 238 216 / .64)", CREAM = "#ffe3bd", HOT = "#ff7a30", TOP = 3000, UNIT = 0.2, num = (v: number, k = 0) => bn(v.toFixed(k)).replace("-", "−");
type Dust = { x: number; y: number; px: number; py: number; v: number; life: number; j: number };

/** পাশ থেকে দেখা প্লেন, নাক ডান দিকে। kind: ০ ছোট, ১ যাত্রীবাহী, ২ গ্লাইডার */
function plane(c: C, x: number, y: number, k: number, tilt: number, kind: number, prop: number) {
  c.save(); c.translate(x, y); c.rotate(-tilt); const L = [1, 1.25, 1.1][kind], h = [0.15, 0.13, 0.075][kind], g = c.createLinearGradient(0, -k * h, 0, k * h); g.addColorStop(0, "#fffaf1"); g.addColorStop(0.55, "#f3d3ac"); g.addColorStop(1, "#b0703c"); put(c, glow("255 170 90"), 0, 0, k * 0.95, 0.35);
  c.fillStyle = "#d9551a"; poly(c, [[-k * 0.5 * L, -k * h * 0.4], [-k * 0.62 * L, -k * (h + 0.22)], [-k * 0.5 * L, -k * (h + 0.22)], [-k * 0.3 * L, -k * h * 0.7]]); c.fill(); if (kind === 1) { c.fillStyle = "#8d3410"; box(c, -k * 0.1, k * 0.1, k * 0.24, k * 0.1, k * 0.04); c.fill(); }
  c.fillStyle = g; c.beginPath(); c.moveTo(k * 0.52 * L, k * 0.02); c.quadraticCurveTo(k * 0.44 * L, -k * h, k * 0.1 * L, -k * h); c.lineTo(-k * 0.12 * L, -k * h); c.quadraticCurveTo(-k * 0.4 * L, -k * h * 0.5, -k * 0.58 * L, -k * h * 0.5); c.lineTo(-k * 0.56 * L, k * h * 0.05); c.quadraticCurveTo(-k * 0.1 * L, k * h, k * 0.25 * L, k * h * 0.85); c.quadraticCurveTo(k * 0.48 * L, k * h * 0.6, k * 0.52 * L, k * 0.02); c.fill(); c.fillStyle = "#53230f";
  if (kind === 1) for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(k * (0.36 - i * 0.075), -k * 0.035, k * 0.016, 0, TAU); c.fill(); } else { c.beginPath(); c.moveTo(k * 0.3 * L, -k * h * 0.62); c.lineTo(k * 0.17 * L, -k * h * 0.93); c.lineTo(-k * 0.02 * L, -k * h * 0.9); c.lineTo(-k * 0.02 * L, -k * h * 0.2); c.lineTo(k * 0.28 * L, -k * h * 0.2); c.closePath(); c.fill(); }
  c.fillStyle = "#ef7a34"; const wy = kind === 0 ? -k * h : k * h * 0.15; c.beginPath(); c.ellipse(k * 0.06, wy, k * [0.24, 0.22, 0.13][kind], k * [0.032, 0.04, 0.022][kind], kind === 1 ? 0.12 : 0, 0, TAU); c.fill(); if (kind === 0) { line(c, "#8d3410", k * 0.02); seg(c, k * 0.08, -k * h * 0.95, k * 0.02, k * h * 0.6); for (const q of [0.3, -0.02]) { seg(c, k * q, k * h * 0.6, k * q, k * 0.24); dot(c, k * q, k * 0.25, k * 0.055, "#26100a"); dot(c, k * q, k * 0.25, k * 0.025, "#e8c49c"); } if (prop) { c.fillStyle = `rgb(255 240 216 / ${0.22 + 0.12 * Math.sin(prop * 40)})`; c.beginPath(); c.ellipse(k * 0.54, k * 0.01, k * 0.025, k * 0.2, 0, 0, TAU); c.fill(); } dot(c, k * 0.53, k * 0.015, k * 0.032, "#8d3410"); } c.restore();
}

export function makeFlight(): Sim<FlightP> {
  let key = "", clock = 0, tilt = 0, held = false, hot = false, owe = 0, seed = 1, run: Run | null = null, dust: Dust[] = [];
  const lay = (f: Stage) => { const v = tall(f), u = mini(); return { v, wing: f.y - v * (u ? 0 : 0.3), run: f.y - v * (u ? -0.36 : 0.27), g1: f.y + v * 0.34, g0: f.y + v * 0.8 }; };
  const gx = (f: Stage, q: number) => f.x - f.s * 0.78 + q * f.s * 1.74, road = (f: Stage, x: number) => f.x - f.s * 0.9 + (x / SEEN) * f.s * 1.86;
  /** আঙুল ডানার নাকে বা লেজে যেদিকেই থাক, তা থেকে ডানার কোণ */
  const angle = (px: number, py: number, f: Stage) => { const up = lay(f).wing - py; return ((px < f.x ? Math.atan2(up, f.x - px) : -Math.atan2(up, px - f.x)) * 180) / Math.PI; };
  const over = (px: number, py: number, f: Stage, p: FlightP) => { const l = lay(f); if (p.step === "wing" && Math.abs(px - f.x) < f.s * 0.55 && Math.abs(py - l.wing) < f.s * 0.24) return "wing"; return p.step !== "rise" && py > l.g1 - 14 && py < l.g0 + 14 && Math.abs(px - gx(f, (p.at - DIAL[p.step][0]) / (DIAL[p.step][1] - DIAL[p.step][0]))) < 34 ? "graph" : ""; };
  let grip = "", from = 0;
  const pull = (px: number, py: number, f: Stage, p: FlightP) => { if (grip === "graph") { const [a, b] = DIAL[p.step]; p.set(clamp(Math.round(a + ((px - f.x + f.s * 0.78) / (f.s * 1.74)) * (b - a)), a, b)); } else p.set(clamp(Math.round(from + angle(px, py, f)), -4, 20)); };
  return {
    over: (x, y, f, p) => { hot = !!over(x, y, f, p); return hot ? "grab" : ""; }, drop: () => { held = false; }, tap: (x, y, f, p) => { const l = lay(f); if (p.step !== "rise" && y > l.g1 - 14 && y < l.g0 + 14) { grip = "graph"; pull(x, y, f, p); } else clock = 0; },
    grab: (x, y, f, p) => { grip = over(x, y, f, p); held = !!grip; if (grip === "wing") from = p.at - angle(x, y, f); return held; }, drag: pull,
    draw(c, f, t, dt, p) {
      const { s } = f, l = lay(f), small = mini(), now = `${p.step}/${p.at}/${p.pick}`; if (now !== key) { if (!key.startsWith(p.step)) { tilt = p.step === "rise" ? 0 : p.at; dust = []; } key = now; if (p.step !== "wing") clock = 0; run = null; } if (p.run) clock += dt; starsBack(c, f, t, p.step === "wing" ? 30 : 80);
      const graph = (name: string, hi: number, ticks: number[], xs: [number, string][]) => { const Y = (q: number) => l.g0 - (clamp(q, 0, hi) / hi) * (l.g0 - l.g1); c.fillStyle = "rgb(18 6 2 / .72)"; box(c, f.x - s * 1.04, l.g1 - s * 0.125, s * 2.08, l.g0 - l.g1 + s * 0.225, s * 0.05); c.fill(); for (const q of ticks) { line(c, `rgb(255 236 212 / ${q ? 0.13 : 0.42})`, 1); seg(c, gx(f, 0), Y(q), gx(f, 1), Y(q)); label(c, bn(q), f.x - s * 0.91, Y(q), s * 0.044, FAINT); } for (const [q, w] of xs) label(c, w, gx(f, q), l.g0 + s * 0.055, s * 0.044, FAINT); label(c, name, f.x + s * 0.97 - s * 0.018 * name.length, l.g1 - s * 0.062, s * 0.046, SOFT, INK); return Y; };
      if (p.step === "wing") {
        const was = tilt; tilt = near(tilt, p.at, dt || 1, 9); const a = (tilt * Math.PI) / 180, U = UNIT * s * (small ? 1.35 : 1), pace = (SPEEDS[p.pick] / 100) * 2.3, ca = Math.cos(a), sa = Math.sin(a), torn = clamp((tilt - STALL + 0.2) / 2), d = p.run ? dt : 0;
        // ডানার নিজের অক্ষ থেকে পর্দায়: বাতাস সোজা ডানে যায়, ডানার নাক ওপরে ওঠে
        const at = (x: number, y: number): P2 => [f.x + (x * ca + y * sa) * U, l.wing - (y * ca - x * sa) * U], reach = f.x / U + 0.4, right = Math.min((f.w - f.x) / U + 0.4, reach + 3), rows = small ? 9 : 15;
        const add = (X: number) => { for (let i = 0; i < rows; i++) { const Y = ((i - (rows - 1) / 2) / (rows - 1)) * (small ? 4 : 4.4), x = X * ca - Y * sa, y = X * sa + Y * ca, q = into(x, y); if (Math.hypot(q[0] - CX, q[1] - CY) < R * 1.02) continue; const [px, py] = at(...out(...q)); dust.push({ x: q[0], y: q[1], px, py, v: 1, life: 0, j: seed++ % 997 }); } };
        const move = (q: Dust, d: number) => { let { x, y, v } = q; const n = 4, h = (d * pace) / n; for (let i = 0; i < n && d; i++) { const w = wind(x, y, a), mid = wind(x + (w.go[0] * h) / 2, y + (w.go[1] * h) / 2, a); let gx1 = mid.go[0], gy1 = mid.go[1]; const m = Math.hypot(gx1, gy1); if (m > 6) { gx1 *= 6 / m; gy1 *= 6 / m; } v = Math.hypot(...mid.u); const [zx, zy] = out(x, y); if (torn && zx > -0.9 && zx < 4.5 && zy > 0 && zy < 1.25 + 0.12 * zx) { const e = torn * (1 - clamp(zy / (1.25 + 0.12 * zx)) ** 3); gx1 = gx1 * (1 - 0.8 * e) + e * 0.95 * Math.sin(t * 5 + q.j * 1.7 + zy * 3); gy1 = gy1 * (1 - 0.8 * e) + e * 0.95 * Math.cos(t * 4.3 + q.j * 2.3 + zx * 2); v *= 1 - 0.6 * e; } x += gx1 * h; y += gy1 * h; const r = Math.hypot(x - CX, y - CY); if (r < R * 1.012) { x = CX + ((x - CX) * R * 1.012) / r; y = CY + ((y - CY) * R * 1.012) / r; } } q.x = x; q.y = y; q.v = v; };
        if (!dust.length) { for (let k = 0, n = Math.ceil((reach + right) / pace / 0.32) + 2; k < n; k++) { add(-reach); for (const q of dust) move(q, 0.32); } for (const q of dust) [q.px, q.py] = at(...out(q.x, q.y)); owe = 0; }
        owe += d; if (owe > 0.32) { owe = 0; add(-reach); }
        if (Math.abs(was - tilt) > 0.01) for (const q of dust) { const X = (q.px - f.x) / U, Y = (l.wing - q.py) / U; [q.x, q.y] = into(X * ca - Y * sa, X * sa + Y * ca); }
        c.save(); c.beginPath(); c.rect(0, 0, f.w, small ? f.h : l.g1 - s * 0.145); c.clip(); const next: Dust[] = []; for (const q of dust) { move(q, d); const { x, y, v } = q;
          const [X, Y] = at(...out(x, y)); q.life += d; const far = (X - f.x) / U; if (far > right || q.life > 9) continue; const bright = clamp((v - 0.55) / 1.1), tail = Math.min(s * 0.1, U * 0.34 * v), ang = Math.atan2(Y - q.py, X - q.px), still = Math.hypot(X - q.px, Y - q.py) < 0.01; line(c, `rgb(255 ${Math.round(150 + 90 * bright)} ${Math.round(70 + 130 * bright)} / ${0.3 + 0.65 * bright})`, Math.max(1.4, s * (0.007 + 0.006 * bright))); c.lineCap = "round"; seg(c, X - (still ? tail : Math.cos(ang) * tail), Y - (still ? 0 : Math.sin(ang) * tail), X, Y); q.px = X; q.py = Y; q.v = v; next.push(q); } dust = next; c.restore();
        const body = SHAPE.map(([x, y]) => at(x, y)), g = c.createLinearGradient(0, l.wing - s * 0.12, 0, l.wing + s * 0.12); g.addColorStop(0, "#fff8ec"); g.addColorStop(1, "#c4803f"); put(c, glow("255 170 90"), f.x, l.wing, s * 0.75, 0.28); c.fillStyle = g; poly(c, body); c.fill(); line(c, `rgb(255 250 238 / ${hot || held ? 1 : 0.55})`, hot || held ? 2.4 : 1.2); c.stroke(); if (small) return;
        const kg = lift(SPEEDS[p.pick], tilt) / G, [qx, qy] = at(-0.9, 0.1), scale = (l.v * 0.62) / TOP, wy = qy - 1000 * scale; line(c, "rgb(255 238 216 / .85)", 1.6); c.setLineDash([5, 5]); seg(c, qx - s * 0.16, wy, qx + s * 0.16, wy); c.setLineDash([]); label(c, "১০০০ কেজি", qx - s * 0.33, wy, s * 0.05, SOFT, INK); if (kg > 60) arrow(c, qx, qy, 0, -kg * scale, HOT, s * 0.028); if (kg > 60) label(c, "লিফট", qx + s * 0.13, qy - Math.max(kg * scale * 0.55, s * 0.16), s * 0.056, "#ffd2a8", INK); if (torn > 0.4) label(c, "বাতাস ছিঁড়ে গেছে", f.x + s * 0.48, l.wing - s * 0.42, s * 0.062, "#ffd2a8", INK);
        const Y = graph("কত কেজি তোলে", TOP, [0, 1000, 2000, 3000], [[4 / 24, "০°"], [9 / 24, "৫°"], [14 / 24, "১০°"], [19 / 24, "১৫°"], [1, "২০°"]]); line(c, "rgb(255 238 216 / .6)", 1.3); c.setLineDash([5, 5]); seg(c, gx(f, 0), Y(1000), gx(f, 1), Y(1000)); c.setLineDash([]); SPEEDS.forEach((k, i) => { line(c, i === p.pick ? "#ffd9a6" : "rgb(255 190 120 / .26)", i === p.pick ? 2.8 : 1.6); c.lineJoin = "round"; poly(c, Array.from({ length: 49 }, (_, j): P2 => [gx(f, j / 48), Y(lift(k, -4 + j / 2) / G)]), false); c.stroke(); }); knob(c, gx(f, (tilt + 4) / 24), Y(kg), s * 0.026, t, hot || held, "255 200 130", "#ffc98a", "#c4570f"); return;
      }
      if (p.step === "rise") {
        const m = LOADS[p.pick].m; run ??= takeoff(p.at, m); const last = run.pts[run.pts.length - 1], time = clock * 4, done = time >= last.t; if (clock > last.t / 4 + 2) clock = 0; const i = Math.min(run.pts.length - 1, Math.floor(time / 0.1)), q = run.pts[i], y = l.run, X = road(f, q.x), Y = y - s * 0.075 - Math.min(l.v * 0.5, q.h * 0.028 * s); tilt = near(tilt, run.off && q.x > run.off * 0.88 ? 8 : 0, dt || 1, 5);
        const end = road(f, RUNWAY); { const g = c.createLinearGradient(0, y, 0, y + s * 0.2); g.addColorStop(0, "rgb(120 66 28 / .75)"); g.addColorStop(1, "rgb(60 26 8 / 0)"); c.fillStyle = g; c.fillRect(0, y, f.w, s * 0.2); c.fillStyle = "#3a1c0e"; c.fillRect(road(f, 0) - s * 0.12, y - s * 0.012, end - road(f, 0) + s * 0.12, s * 0.05); line(c, "#ffe9cf", s * 0.009); c.setLineDash([s * 0.05, s * 0.04]); seg(c, road(f, 0) - s * 0.1, y + s * 0.012, end, y + s * 0.012); c.setLineDash([]); line(c, HOT, s * 0.012); seg(c, end, y - s * 0.09, end, y + s * 0.035); c.fillStyle = HOT; poly(c, [[end, y - s * 0.09], [end + s * 0.07, y - s * 0.066], [end, y - s * 0.04]]); c.fill(); }
        if (!small) { for (const k of [0, 200, 400, 600]) label(c, k ? bn(k) : "০ মিটার", road(f, k), y + s * 0.09, s * 0.046, FAINT, INK); if (Math.abs(X - end) > s * 0.34 || q.h > 9) label(c, "রানওয়ে শেষ", end, y - s * 0.15, s * 0.046, FAINT, INK); label(c, "উচ্চতা বড় করে আঁকা, সময় ৪ গুণ দ্রুত", f.x, y + s * 0.18, s * 0.044, FAINT, INK); if (run.off) { line(c, "rgb(255 232 204 / .4)", 1.4); c.setLineDash([3, 7]); poly(c, run.pts.filter((_, k) => k <= i).map((k): P2 => [road(f, k.x), y - s * 0.075 - Math.min(l.v * 0.5, k.h * 0.028 * s)]), false); c.stroke(); c.setLineDash([]); } }
        plane(c, X, Y, s * (small ? 0.5 : 0.27), (tilt * Math.PI) / 180, 0, p.run && !held ? t : 0.01); const W = m * G, sc = (l.v * 0.2) / 11000; arrow(c, X, Y - s * 0.03, 0, -Math.max(4, q.L * sc), HOT, s * 0.018); arrow(c, X, Y + s * 0.03, 0, W * sc, CREAM, s * 0.018); if (small) return;
        label(c, `${bn(Math.round(q.v * 3.6))} কিমি/ঘণ্টা`, clamp(X, f.x - s * 0.78, f.x + s * 0.74), Math.max(Y - s * 0.32, f.y - l.v * 0.93), s * 0.06, "#ffe1b8", INK); if (done) label(c, run.off ? "উড়ে গেল!" : q.x >= RUNWAY - 2 ? "রানওয়ে শেষ, ওড়া হলো না" : "এত কম টানে আর বেগ বাড়ে না", f.x - s * 0.25, f.y - l.v * 0.84, s * 0.075, run.off ? "#ffe1b8" : "#ffb08a", INK);
        const g2 = graph("লিফট, কেজিতে", 1200, [0, 400, 800, 1200], [[0, "০"], [1 / 3, "২০০"], [2 / 3, "৪০০"], [1, "৬০০ মিটার"]].map(([a, b]) => [(a as number) * (a === 1 ? 0.93 : 1), b as string])), at = (k: Run["pts"][number]): P2 => [gx(f, k.x / SEEN), g2(k.L / G)]; line(c, CREAM, 1.8); c.setLineDash([5, 5]); seg(c, gx(f, 0), g2(m), gx(f, 1), g2(m)); c.setLineDash([]); label(c, `ওজন ${bn(m)}`, gx(f, 0.12), g2(m) - s * 0.045, s * 0.048, SOFT, INK); line(c, "rgb(255 190 120 / .3)", 1.8); poly(c, run.pts.map(at), false); c.stroke(); if (i > 0) { line(c, "#ffb066", 2.8); c.lineJoin = "round"; poly(c, run.pts.slice(0, i + 1).map(at), false); c.stroke(); } const [ex, ey] = at(q); put(c, glow("255 200 130"), ex, ey, s * 0.075, 0.9); dot(c, ex, ey, s * 0.02, "#fff6e6"); return;
      }
      // ভেসে নামা
      const kind = PLANES[p.pick], far = ratio(p.pick, p.at), T = 4.6, u = clamp(clock / T), sky = f.y - l.v * 0.78, land = f.y - l.v * (small ? -0.4 : 0.02), sx = (k: number) => f.x - s * 0.82 + (k / kind.far) * s * 1.72, X = sx(far * u), low = s * (small ? 1.67 : 1) * [0.092, 0.05, 0.03][p.pick], Y = sky + (land - low - sky) * u; if (clock > T + 1.6) clock = 0;
      { const g = c.createLinearGradient(0, land, 0, land + s * 0.14); g.addColorStop(0, "rgb(120 66 28 / .8)"); g.addColorStop(1, "rgb(60 26 8 / 0)"); c.fillStyle = g; c.fillRect(0, land, f.w, s * 0.14); line(c, "rgb(255 232 204 / .7)", 1.6); seg(c, 0, land, f.w, land); for (let i = 0; i < 9; i++) { const a = mod(rnd(i, 12.9) * 2.4 - t * 0.012, 2.4) - 1.2, b = rnd(i, 7.1); c.fillStyle = "rgb(255 220 180 / .07)"; for (const [e, z] of [[0, 0.09], [0.09, 0.06], [-0.09, 0.055]]) { c.beginPath(); c.ellipse(f.x + (a + e) * s, sky + s * (0.05 + b * 0.5), z * s, z * s * 0.42, 0, 0, TAU); c.fill(); } } }
      line(c, "rgb(255 210 150 / .35)", 1.6); c.setLineDash([4, 7]); seg(c, sx(0), sky, sx(far), land - low); c.setLineDash([]); line(c, "#ffd9a6", 2.4); seg(c, sx(0), sky, X, Y); if (!small) { line(c, "rgb(255 238 216 / .6)", 1.4); seg(c, sx(0) - s * 0.09, sky, sx(0) - s * 0.09, land); label(c, "১ কিমি", sx(0) + s * 0.02, (sky + land) / 2 + s * 0.12, s * 0.054, SOFT, INK); const step = [4, 5, 15][p.pick]; for (let k = 0; k <= kind.far; k += step) { const q = sx(k); line(c, "rgb(255 232 204 / .7)", 1.3); seg(c, q, land, q, land + s * 0.028); label(c, k ? bn(k) : "০ কিমি", q, land + s * 0.075, s * 0.046, FAINT, INK); } }
      plane(c, X, Y, s * (small ? 0.5 : 0.3), (-(4 + 10 / far) * Math.PI) / 180 * (u < 1 ? 1 : 0), p.pick, 0); if (small) return; if (u >= 1) label(c, `${num(far, 1)} কিমি গেল`, clamp(X, f.x - s * 0.7, f.x + s * 0.7), land - s * 0.3, s * 0.075, "#ffe1b8", INK); label(c, "উচ্চতা বড় করে আঁকা", f.x + s * 0.68, sky - s * 0.06, s * 0.044, FAINT, INK);
      const hi = [12, 20, 45][p.pick], Y2 = graph("কত কিমি যায়", hi, [0, hi / 3, (hi * 2) / 3, hi].map(Math.round), [[0, "০°"], [5 / 14, "৫°"], [10 / 14, "১০°"], [1, "১৪°"]]); line(c, "#ffd9a6", 2.8); c.lineJoin = "round"; poly(c, Array.from({ length: 57 }, (_, j): P2 => [gx(f, j / 56), Y2(ratio(p.pick, j / 4))]), false); c.stroke(); knob(c, gx(f, p.at / 14), Y2(far), s * 0.026, t, hot || held, "255 200 130", "#ffc98a", "#c4570f");
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile<FlightP>(makeFlight, (t) => ({ step: "wing", at: Math.round(6 - 4 * Math.cos(t * 0.8)), pick: 1, run: true, set: no }), 1.5, 0);
