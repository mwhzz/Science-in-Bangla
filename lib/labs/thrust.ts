import { arrow, dot, glow, line, poly, put, ring, rnd, seg, starsBack, TAU, type C, type Stage } from "../draw";
import { bn } from "../format";
import { box, clamp, knob, label, left, mini, tall, no, tile, type Sim } from "./sim";

export type Shove = "throw" | "lift" | "orbit";
/** at: ছোড়ার বেগ (m/s), সেকেন্ডে কত কেজি গ্যাস, বা জ্বালানি মোট ভরের কত % ; pick: তিন বোতামের কোনটা */
export type ThrustP = { step: Shove; at: number; pick: number; run: boolean; set: (v: number) => void };
export const PUSHES: Record<Shove, [number, number, number]> = { throw: [1, 12, 0.5], lift: [500, 3000, 50], orbit: [50, 92, 1] };
type P2 = [number, number];

// ---- মহাশূন্যে ছুড়ে মারা: তুমি (পোশাকসহ) ১০০ কেজি, জাহাজ ১০ মিটার দূরে, অক্সিজেন ৬০ সেকেন্ডের ----
export const ME = 100, AWAY = 10, BREATH = 60, TOOLS = [{ name: "আধা কেজি", m: 0.5 }, { name: "২ কেজি", m: 2 }, { name: "১০ কেজি", m: 10 }];
/** উল্টো দিকে তোমার বেগ: m·u = M·v */
export const recoil = (u: number, i: number) => (TOOLS[i].m * u) / ME;
// ---- মাটি ছাড়া: ৫৫০ টনের রকেট ----
export const G = 9.81, MASS = 550e3, FUELS = [{ name: "কঠিন", u: 2400 }, { name: "কেরোসিন", u: 2800 }, { name: "হাইড্রোজেন", u: 3600 }];
/** ঠেলা (N) = সেকেন্ডে যত কেজি গ্যাস × গ্যাসের বেগ */
export const push = (flow: number, i: number) => flow * FUELS[i].u;
/** t সেকেন্ড পরে কত উঁচুতে। জ্বালানি পুড়ে রকেট হালকা হতে থাকে; বাতাসের বাধা ধরা হয়নি */
export const climb = (flow: number, i: number, t: number) => { const u = FUELS[i].u, left = 1 - (flow * t) / MASS; return push(flow, i) <= MASS * G ? 0 : u * t + ((u * MASS) / flow) * left * Math.log(left) - (G * t * t) / 2; };
// ---- কক্ষপথ: গ্যাসের বেগ ৩.৩ কিমি/সে, খালি ট্যাংক আর ইঞ্জিন জ্বালানির ৮% ----
export const JET = 3.3, SHELL = 0.08, NEED = 9.4, LOST = 1.6, STAGES = [1, 2, 3];
/** জ্বালানি বাদে, খালি ট্যাংক বাদে যা থাকে: আসল মাল */
export const cargo = (pct: number) => 1 - (1 + SHELL) * (pct / 100);
/** সব ধাপ একই অনুপাতে বানালে মোট কত বেগ পাওয়া যায় (কিমি/সে) */
export const gain = (pct: number, n: number) => { const keep = cargo(pct) ** (1 / n), burn = (1 - keep) / (1 + SHELL); return -JET * n * Math.log(1 - burn); };
const MU = 398600, EARTH = 6371, START = EARTH + 200;
/** ২০০ কিমি উঁচুতে, মাটির সমান্তরালে v কিমি/সে বেগে ইঞ্জিন থামলে পথটা কেমন (কেপলার)। q: ঘোরা কোণ */
export const path = (v: number) => { const h = START * v, p = (h * h) / MU, e = p / START - 1; return { e, r: (q: number) => p / (1 + e * Math.cos(q)) }; };
export const ESCAPE = Math.sqrt((2 * MU) / START);

// ---- ছবি ----
const INK = "rgb(26 9 2 / .92)", SOFT = "rgb(255 238 216 / .9)", FAINT = "rgb(255 238 216 / .64)", CREAM = "#ffe3bd", HOT = "#ff7a30", num = (v: number, k = 0) => bn(v.toFixed(k)).replace("-", "−");

/** খাড়া রকেট: (x, y) হলো নিচের মাঝখান, h পুরো উচ্চতা */
function rocket(c: C, x: number, y: number, h: number) {
  const w = h * 0.13, g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, "#fffaf0"); g.addColorStop(0.5, "#f3d7b4"); g.addColorStop(1, "#a9663a"); c.fillStyle = "#c94c14"; for (const k of [-1, 1]) { poly(c, [[x + k * w * 0.45, y - h * 0.16], [x + k * w * 1.05, y - h * 0.02], [x + k * w * 0.45, y - h * 0.035]]); c.fill(); } c.fillStyle = "#4a1c0a"; poly(c, [[x - w * 0.3, y - h * 0.03], [x + w * 0.3, y - h * 0.03], [x + w * 0.42, y], [x - w * 0.42, y]]); c.fill();
  c.fillStyle = g; c.beginPath(); c.moveTo(x - w / 2, y - h * 0.03); c.lineTo(x - w / 2, y - h * 0.8); c.quadraticCurveTo(x - w * 0.46, y - h * 0.94, x, y - h); c.quadraticCurveTo(x + w * 0.46, y - h * 0.94, x + w / 2, y - h * 0.8); c.lineTo(x + w / 2, y - h * 0.03); c.closePath(); c.fill(); c.fillStyle = "#e8641f"; c.fillRect(x - w / 2, y - h * 0.62, w, h * 0.035); c.fillRect(x - w / 2, y - h * 0.2, w, h * 0.02); dot(c, x, y - h * 0.76, w * 0.2, "#5b260f"); dot(c, x - w * 0.05, y - h * 0.765, w * 0.09, "#ffcf9a");
}
/** ভাসমান নভোচারী; reach: হাত কতটা বাড়ানো */
function spacer(c: C, x: number, y: number, k: number, tilt: number, reach: number) {
  c.save(); c.translate(x, y); c.rotate(tilt); c.lineCap = "round"; c.lineJoin = "round"; c.fillStyle = "#b9713f"; box(c, -k * 0.3, -k * 0.24, k * 0.2, k * 0.42, k * 0.05); c.fill(); line(c, "#f1d3ac", k * 0.15); seg(c, -k * 0.05, k * 0.16, -k * 0.16, k * 0.52); seg(c, k * 0.06, k * 0.16, k * 0.1, k * 0.54); const g = c.createLinearGradient(-k * 0.2, 0, k * 0.2, 0); g.addColorStop(0, "#fffaf0"); g.addColorStop(1, "#e2b98a"); c.fillStyle = g; box(c, -k * 0.17, -k * 0.24, k * 0.35, k * 0.46, k * 0.13); c.fill(); line(c, "#ffecd2", k * 0.12); seg(c, k * 0.08, -k * 0.12, k * (0.24 + 0.2 * reach), -k * (0.02 + 0.08 * reach)); seg(c, -k * 0.1, -k * 0.1, -k * 0.2, k * 0.1); dot(c, k * 0.01, -k * 0.4, k * 0.21, "#fff6e8"); c.fillStyle = "#5b230c"; c.beginPath(); c.ellipse(k * 0.06, -k * 0.4, k * 0.14, k * 0.12, 0, 0, TAU); c.fill(); dot(c, k * 0.1, -k * 0.44, k * 0.035, "#ffd6a6"); c.fillStyle = HOT; c.fillRect(-k * 0.17, k * 0.02, k * 0.35, k * 0.045); c.restore();
}

export function makeThrust(): Sim<ThrustP> {
  let key = "", clock = 0, hot = false, held = false, v0 = 0;
  const lay = (f: Stage) => { const v = tall(f), u = mini(); return { v, ground: f.y + v * (u ? 0.62 : 0.16), mid: f.y - v * (u ? 0 : 0.36), g1: f.y + v * 0.36, g0: f.y + v * 0.8 }; };
  const gx = (f: Stage, q: number) => f.x - f.s * 0.78 + q * f.s * 1.74, part = (at: number) => (at - 50) / 42;
  const over = (x: number, y: number, f: Stage, p: ThrustP) => { const l = lay(f); return p.step === "orbit" && y > l.g1 - 14 && y < l.g0 + 14 && Math.abs(x - gx(f, part(p.at))) < 34; };
  const pull = (x: number, f: Stage, p: ThrustP) => p.set(clamp(Math.round(50 + ((x - gx(f, 0)) / (f.s * 1.74)) * 42), 50, 92));
  return {
    over: (x, y, f, p) => { hot = over(x, y, f, p); return hot ? "grab" : ""; }, grab: (x, y, f, p) => (held = over(x, y, f, p)), drop: () => { held = false; }, drag: (x, _y, f, p) => pull(x, f, p),
    tap: (x, y, f, p) => { const l = lay(f); if (p.step === "orbit" && y > l.g1 - 14 && y < l.g0 + 14) pull(x, f, p); else clock = 0; },
    draw(c, f, t, dt, p) {
      const { s } = f, l = lay(f), small = mini(), now = `${p.step}/${p.at}/${p.pick}`; if (now !== key) { key = now; clock = 0; } if (p.run) clock += dt; starsBack(c, f, t, 90);
      const plate = (top = 0.125) => { c.fillStyle = "rgb(18 6 2 / .72)"; box(c, f.x - s * 1.04, l.g1 - s * top, s * 2.08, l.g0 - l.g1 + s * (top + 0.1), s * 0.05); c.fill(); };
      if (p.step === "throw") {
        const tool = TOOLS[p.pick], v = recoil(p.at, p.pick), WAIT = 0.9, FAST = 8, u = Math.max(0, clock - WAIT) * FAST, need = AWAY / v, last = Math.min(need, BREATH), T = Math.min(u, last), made = need <= BREATH; if (u > last + 2.4 * FAST) clock = 0;
        const dock = f.x - s * 0.62, X0 = f.x + s * 0.72, unit = (X0 - dock) / AWAY, X = X0 - v * T * unit, y = l.mid + Math.sin(t * 0.9) * s * 0.012, flew = u > 0, bag = X0 + s * 0.17 + (flew ? (u * p.at * unit) / 2.4 : 0), r = s * (0.03 + 0.022 * Math.cbrt(tool.m * 2)), k = s * (small ? 0.42 : 0.34);
        // জাহাজ
        { const w = s * 0.42, h = s * 0.62, x = dock - w * 0.62; put(c, glow("255 150 70"), x, l.mid, s * 0.7, 0.35); const g = c.createLinearGradient(0, l.mid - h / 2, 0, l.mid + h / 2); g.addColorStop(0, "#fff3e0"); g.addColorStop(0.5, "#dfa873"); g.addColorStop(1, "#6f3414"); c.fillStyle = g; box(c, x - w, l.mid - h / 2, w * 1.4, h, s * 0.1); c.fill(); c.fillStyle = "#3a1407"; box(c, dock - s * 0.13, l.mid - h * 0.32, s * 0.1, h * 0.64, s * 0.03); c.fill(); put(c, glow("255 210 140"), dock - s * 0.08, l.mid, s * 0.24, 0.7); for (const q of [-0.16, 0.16]) { dot(c, x - w * 0.45, l.mid + h * q, s * 0.05, "#5b260f"); dot(c, x - w * 0.45, l.mid + h * q, s * 0.032, "#ffd9a0"); } }
        if (!small) { const yy = l.mid + s * 0.44; line(c, "rgb(255 236 212 / .4)", 1.4); seg(c, dock, yy, X0, yy); for (const q of [0, 5, 10]) { const x = X0 - q * unit; seg(c, x, yy - s * 0.02, x, yy + s * 0.02); label(c, q === 10 ? "জাহাজ" : q ? `${bn(q)} মিটার` : "তুমি শুরুতে", x, yy + s * 0.07, s * 0.046, FAINT, INK); } }
        if (flew && T < last) { line(c, "rgb(255 226 190 / .4)", 1.5); for (const q of [-0.1, 0.02, 0.14]) seg(c, X + s * 0.18, y + q * s, X + s * (0.2 + Math.min(0.25, v * 0.9)), y + q * s); }
        spacer(c, X, y, k, flew ? -0.1 : 0.06, flew ? 1 : 0.4); const hx = flew ? bag : X + k * 0.36, hy = flew ? y - k * 0.1 : y - k * 0.02; if (hx < f.w + s * 0.2) { put(c, glow("255 170 90"), hx, hy, r * 3.4, 0.6); const g = c.createLinearGradient(hx - r, hy - r, hx + r, hy + r); g.addColorStop(0, "#ffd09a"); g.addColorStop(1, "#c44b10"); c.fillStyle = g; box(c, hx - r, hy - r * 0.8, r * 2, r * 1.6, r * 0.35); c.fill(); line(c, "#5b230c", r * 0.2); c.beginPath(); c.arc(hx, hy - r * 0.8, r * 0.42, Math.PI, TAU); c.stroke(); } if (small) return;
        const air = 1 - T / BREATH, done = u >= last; label(c, done ? (made ? "পৌঁছে গেছ!" : "সময় শেষ, আবার চেষ্টা করো") : flew ? `${num(T)} সেকেন্ড` : "ছোড়ার আগে", f.x + s * 0.08, f.y - l.v * 0.86, s * 0.075, done && !made ? "#ffb08a" : "#ffe1b8", INK);
        { const w = s * 0.62, x = f.x + s * 0.08 - w / 2, yy = f.y - l.v * 0.86 + s * 0.1; c.fillStyle = "rgb(255 236 212 / .13)"; box(c, x, yy, w, s * 0.035, s * 0.017); c.fill(); c.fillStyle = air > 0.25 ? "#ffc98a" : HOT; if (air > 0.03) { box(c, x, yy, w * air, s * 0.035, s * 0.017); c.fill(); } label(c, "অক্সিজেন, সময় ৮ গুণ দ্রুত", f.x + s * 0.08, yy + s * 0.105, s * 0.044, FAINT, INK); }
        // দুই দিকের ভরবেগ সমান
        plate(0.06); const my = (l.g0 + l.g1) / 2 + s * 0.02, P = tool.m * p.at, w = Math.max(s * 0.05, (P / 120) * s * 0.78); line(c, "rgb(255 236 212 / .4)", 1.3); seg(c, f.x, l.g1 + s * 0.04, f.x, l.g0 - s * 0.02); if (flew || !p.run) { const thick = Math.min(s * 0.034, w / 4.2), gap = s * 0.02; arrow(c, f.x - gap, my, -w, 0, CREAM, thick); arrow(c, f.x + gap, my, w, 0, HOT, thick); } label(c, "তুমি", f.x - s * 0.5, l.g1 + s * 0.045, s * 0.056, SOFT, INK); label(c, "ছোড়া জিনিস", f.x + s * 0.5, l.g1 + s * 0.045, s * 0.056, SOFT, INK); label(c, `${bn(ME)} কেজি × ${num(v, 2)} = ${bn(P)}`, f.x - s * 0.5, l.g0 - s * 0.03, s * 0.054, "#ffe9cc", INK); label(c, `${bn(tool.m)} কেজি × ${bn(p.at)} = ${bn(P)}`, f.x + s * 0.5, l.g0 - s * 0.03, s * 0.054, "#ffd2a8", INK); return;
      }
      if (p.step === "lift") {
        const F = push(p.at, p.pick), W = MASS * G, up = F > W, FAST = 3, H = s * (small ? 1.05 : 0.86) * (small ? 1 : l.v / s), u = clock * FAST, h = up ? climb(p.at, p.pick, u) : 0, y = l.ground - (h / 70) * H, x = f.x - s * 0.12; if ((up && y < f.y - l.v - H * 0.2 - s * 0.4) || (!up && clock > 6) || u > 60) clock = 0; const power = clamp(F / 10.8e6), burn = p.run || clock > 0 ? 1 : 0.6;
        { const g = c.createLinearGradient(0, l.ground, 0, l.ground + s * 0.22); g.addColorStop(0, "rgb(150 80 34 / .8)"); g.addColorStop(1, "rgb(60 26 8 / 0)"); c.fillStyle = g; c.fillRect(0, l.ground, f.w, s * 0.22); line(c, "rgb(255 232 204 / .6)", 1.6); seg(c, 0, l.ground, f.w, l.ground); line(c, "rgb(200 120 70 / .8)", s * 0.016); const tx = x + s * 0.26, ty = l.ground - H * 0.92; seg(c, tx, l.ground, tx, ty); seg(c, tx + s * 0.09, l.ground, tx + s * 0.09, ty); line(c, "rgb(200 120 70 / .6)", s * 0.008); for (let i = 0; i < 8; i++) { const a = l.ground - (i / 8) * H * 0.92, b = a - (H * 0.92) / 8; seg(c, tx, a, tx + s * 0.09, b); seg(c, tx + s * 0.09, a, tx, b); } }
        // ধোঁয়া মাটিতে ছড়ায়, শিখা নিচে
        const near0 = clamp(1 - h / 90); for (let i = 0; i < 26; i++) { const q = (t * 0.35 + rnd(i, 4.7)) % 1, dir = i % 2 ? 1 : -1, d = s * (0.08 + q * (0.35 + 0.55 * power)) * burn; put(c, glow("255 206 160"), x + dir * d, l.ground - s * (0.02 + 0.09 * q * rnd(i, 9.1)), s * (0.07 + 0.14 * q), (1 - q) * 0.4 * near0); }
        const flame = H * (0.16 + 0.5 * power) * (0.94 + 0.06 * Math.sin(t * 40)), room = up ? Math.max(H * 0.05, l.ground - y + H * 0.03) : H * 0.05, len = Math.min(flame, room + H * 0.04); put(c, glow("255 140 50"), x, y + len * 0.4, H * (0.25 + 0.35 * power), 0.9); for (const [w, a, col] of [[0.075, 1, "rgb(255 110 30 / .85)"], [0.05, 0.8, "rgb(255 190 90 / .95)"], [0.026, 0.55, "#fff6e2"]] as [number, number, string][]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - H * w * 0.75, y - 1); c.quadraticCurveTo(x - H * w, y + len * a * 0.5, x, y + len * a); c.quadraticCurveTo(x + H * w, y + len * a * 0.5, x + H * w * 0.75, y - 1); c.fill(); } rocket(c, x, y, H); if (small) return;
        label(c, up ? (u > 0.2 ? `${num(h)} মিটার উঁচুতে` : "উড়ছে!") : "মাটিতেই আটকে", f.x + s * 0.62, f.y - l.v * 0.62, s * 0.075, up ? "#ffe1b8" : "#ffb08a", INK); label(c, up ? `${num(u)} সেকেন্ডে` : "ঠেলা ওজনের চেয়ে কম", f.x + s * 0.62, f.y - l.v * 0.62 + s * 0.095, s * 0.05, FAINT, INK); label(c, "সময় ৩ গুণ দ্রুত", f.x - s * 0.72, l.ground + s * 0.075, s * 0.044, FAINT, INK);
        plate(0.06); const x0 = f.x - s * 0.62, w = s * 1.36, most = 1200, row = (l.g0 - l.g1) / 2, wx = x0 + (550 / most) * w; line(c, "rgb(255 238 216 / .7)", 1.4); c.setLineDash([4, 4]); seg(c, wx, l.g1 + s * 0.02, wx, l.g1 + row * 1.2); c.setLineDash([]); ([["ঠেলা", F / G / 1000, HOT], ["ওজন", MASS / 1000, CREAM]] as [string, number, string][]).forEach(([n, q, col], i) => { const Y = l.g1 + row * (i + 0.5) + s * 0.01, hh = row * 0.42, B = x0 + (q / most) * w; left(c, n, f.x - s * 0.96, Y, s * 0.062, SOFT); c.fillStyle = "rgb(255 236 212 / .08)"; c.fillRect(x0, Y - hh / 2, w, hh); c.fillStyle = col; box(c, x0, Y - hh / 2, B - x0, hh, hh * 0.2); c.fill(); const inn = B + s * 0.3 > x0 + w; label(c, `${num(q)} টন`, inn ? B - s * 0.17 : B + s * 0.17, Y, s * 0.062, inn ? "#3b1505" : SOFT, inn ? "" : INK); }); return;
      }
      // কক্ষপথ
      const n = STAGES[p.pick], dv = gain(p.at, n), v = Math.max(0.3, dv - LOST), o = path(v), R = l.v * (small ? 0.5 : 0.36), k = R / EARTH, ex = f.x - s * (small ? 0 : 0.36), ey = l.mid + (small ? 0 : l.v * 0.02); if (v !== v0) { v0 = v; clock = 0; }
      put(c, glow("255 150 70"), ex, ey, R * 2.1, 0.5); { const g = c.createRadialGradient(ex - R * 0.4, ey - R * 0.45, R * 0.1, ex, ey, R); g.addColorStop(0, "#ffe2b8"); g.addColorStop(0.45, "#d0783a"); g.addColorStop(1, "#4a1a08"); dot(c, ex, ey, R, "#d0783a"); c.fillStyle = g; c.fill(); c.save(); c.beginPath(); c.arc(ex, ey, R, 0, TAU); c.clip(); c.fillStyle = "rgb(110 48 16 / .5)"; for (const [a, b, w, h, z] of [[-0.3, -0.25, 0.42, 0.24, 0.4], [0.35, 0.15, 0.3, 0.42, -0.3], [-0.35, 0.5, 0.3, 0.18, 0.2], [0.2, -0.62, 0.3, 0.12, 0]]) { c.beginPath(); c.ellipse(ex + a * R, ey + b * R, w * R, h * R, z, 0, TAU); c.fill(); } c.restore(); }
      // ওপর থেকে শুরু, ঘড়ির কাঁটার দিকে ঘোরে
      const at = (q: number): P2 => { const r = o.r(q) * k; return [ex + Math.sin(q) * r, ey - Math.cos(q) * r]; }, falls = o.e < 0 && o.r(Math.PI) < EARTH, away = v >= ESCAPE; let end = TAU; if (falls) { let a = 0, b = Math.PI; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (o.r(m) > EARTH) a = m; else b = m; } end = a; } else if (away) end = Math.acos(clamp(-1 / o.e, -1, 1)) - 0.06; const LIFT = 0.5, dur = falls ? 0.7 + end * 1.2 : 5, u = clamp((clock - LIFT) / dur), q = away ? end * (1 - (1 - u) ** 2) : end * u; if (clock > LIFT + dur + (falls || away ? 1.6 : 0)) clock = falls || away ? 0 : LIFT;
      line(c, "rgb(255 220 170 / .4)", 1.6); c.setLineDash([4, 6]); c.beginPath(); for (let i = 0; i <= 120; i++) { const [X, Y] = at((i / 120) * end); if (i) c.lineTo(X, Y); else c.moveTo(X, Y); } c.stroke(); c.setLineDash([]); line(c, "#ffd9a6", 2.4); c.beginPath(); for (let i = 0; i <= 80; i++) { const [X, Y] = at((i / 80) * q); if (i) c.lineTo(X, Y); else c.moveTo(X, Y); } c.stroke(); const [X, Y] = at(q), [X2, Y2] = at(q + 0.01), crash = falls && u >= 1; put(c, glow(crash ? "255 110 40" : "255 226 170"), X, Y, s * (crash ? 0.17 : 0.1), 1); if (!crash) { c.save(); c.translate(X, Y); c.rotate(Math.atan2(Y2 - Y, X2 - X)); c.fillStyle = "#fffaf0"; poly(c, [[s * 0.045, 0], [-s * 0.025, -s * 0.02], [-s * 0.025, s * 0.02]]); c.fill(); c.restore(); } else { line(c, "#ffd0a0", 1.8); ring(c, X, Y, s * 0.04); } if (small) return;
      label(c, falls ? "আবার মাটিতে পড়ে" : away ? "পৃথিবী ছেড়ে গেল!" : "কক্ষপথে!", ex, f.y - l.v * 0.93, s * 0.072, falls ? "#ffb08a" : "#ffe1b8", INK);
      // রকেটের ধাপগুলো: ভরাট অংশ জ্বালানি, সবার ওপরে মাল
      { const bx = f.x + s * 0.72, H = l.v * 0.92, yb = l.mid + l.v * 0.44, keep = cargo(p.at) ** (1 / n), W = s * 0.24; let y = yb; const hs = Array.from({ length: n }, (_, i) => Math.cbrt(keep ** i)), sum = hs.reduce((a, b) => a + b, 0), body = H * 0.8; for (let i = 0; i < n; i++) { const h = (hs[i] / sum) * body, w = W * (1 - i * 0.2), fuel = h * 0.84, g = c.createLinearGradient(bx - w / 2, 0, bx + w / 2, 0); g.addColorStop(0, "#fff3e0"); g.addColorStop(1, "#a9663a"); c.fillStyle = g; box(c, bx - w / 2, y - h + 2, w, h - 4, s * 0.02); c.fill(); c.fillStyle = "#4a1a08"; c.fillRect(bx - w * 0.36, y - h * 0.94, w * 0.72, fuel); const z = c.createLinearGradient(0, y - h, 0, y); z.addColorStop(0, "#ffb05a"); z.addColorStop(1, "#e24d12"); c.fillStyle = z; const full = fuel * (p.at / 92); c.fillRect(bx - w * 0.36, y - h * 0.94 + fuel - full, w * 0.72, full); if (h > s * 0.14) label(c, bn(i + 1), bx, y - h * 0.94 + fuel - full / 2, s * 0.058, "#3b1505"); y -= h; } const w = W * (1 - (n - 1) * 0.2); c.fillStyle = "#fff6e6"; c.beginPath(); c.moveTo(bx - w / 2, y); c.quadraticCurveTo(bx - w * 0.4, y - H * 0.14, bx, y - H * 0.18); c.quadraticCurveTo(bx + w * 0.4, y - H * 0.14, bx + w / 2, y); c.fill(); label(c, "মাল", bx + s * 0.24, y - H * 0.06, s * 0.052, SOFT, INK); }
      const Y9 = (q2: number) => l.g0 - (clamp(q2, 0, 14) / 14) * (l.g0 - l.g1); plate(); for (const q2 of [0, 5, 10]) { line(c, `rgb(255 236 212 / ${q2 ? 0.13 : 0.42})`, 1); seg(c, gx(f, 0), Y9(q2), gx(f, 1), Y9(q2)); label(c, bn(q2), f.x - s * 0.91, Y9(q2), s * 0.044, FAINT); } for (const q2 of [50, 60, 70, 80, 90]) label(c, `${bn(q2)}%`, gx(f, part(q2)), l.g0 + s * 0.055, s * 0.044, FAINT); label(c, "কত বেগ পায়, কিমি/সে", f.x + s * 0.68, l.g1 - s * 0.062, s * 0.046, SOFT, INK); line(c, CREAM, 1.6); c.setLineDash([5, 5]); seg(c, gx(f, 0), Y9(NEED), gx(f, 1), Y9(NEED)); c.setLineDash([]); label(c, "কক্ষপথে লাগে ৯.৪", gx(f, 0.18), Y9(NEED) - s * 0.045, s * 0.046, SOFT, INK);
      STAGES.forEach((m, i) => { line(c, i === p.pick ? "#ffd9a6" : "rgb(255 190 120 / .28)", i === p.pick ? 2.8 : 1.6); c.lineJoin = "round"; poly(c, Array.from({ length: 85 }, (_, j): P2 => [gx(f, j / 84), Y9(gain(50 + j / 2, m))]), false); c.stroke(); }); knob(c, gx(f, part(p.at)), Y9(dv), s * 0.026, t, hot || held, "255 200 130", "#ffc98a", "#c4570f");
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile<ThrustP>(makeThrust, () => ({ step: "lift", at: 2600, pick: 1, run: true, set: no }), 1.2, 0);
