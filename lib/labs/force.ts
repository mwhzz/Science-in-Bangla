import { arrow, dot, glow, line, mod, poly, put, rnd, seg, starsBack, TAU, type C, type Stage } from "../draw";
import { bn } from "../format";
import { box, clamp, label, left, mini, near, tall, no, tile, type Sim } from "./sim";

export type Blow = "push" | "hit" | "egg";
/** at: ঠেলা (N), বাঁ গাড়ির ভর (kg) বা উচ্চতা (m); pick: তিন বোতামের কোনটা */
export type ForceP = { step: Blow; at: number; pick: number; run: boolean; set: (v: number) => void };
export const SPANS: Record<Blow, [number, number, number]> = { push: [0, 500, 10], hit: [1, 5, 0.5], egg: [0.5, 3, 0.1] };

// ---- ধাপ ১: মেঝেতে বাক্স ঠেলা ----
export const G = 9.8, STILL = 0.5, SLIDE = 0.3, CRATES = [20, 40, 80], PUSHING = 4;
/** ঠেলা F হলে ঘর্ষণ কত (N), আর ত্বরণ কত (m/s²)। না নড়া পর্যন্ত ঘর্ষণ ঠেলার সমান থাকে */
export const shove = (F: number, m: number) => { const most = STILL * m * G; if (F <= most) return { rub: F, a: 0, most }; const rub = SLIDE * m * G; return { rub, a: (F - rub) / m, most }; };
// ---- ধাপ ২: সংঘর্ষ ----
/** ডান গাড়ি ২ কেজি, থেমে। বাঁ গাড়ি আসে ৩ m/s বেগে। e: ধাক্কার পর কতটা লাফায় */
export const RIGHT = 2, COMING = 3, BUMPS = [{ name: "লাফায়", e: 1 }, { name: "আধা লাফায়", e: 0.5 }, { name: "জুড়ে যায়", e: 0 }];
export const crash = (m: number, e: number) => { const v1 = (COMING * (m - e * RIGHT)) / (m + RIGHT), v2 = (COMING * m * (1 + e)) / (m + RIGHT); return { v1, v2, p: m * COMING, p1: m * v1, p2: RIGHT * v2, E: (m * COMING ** 2) / 2, E1: (m * v1 * v1) / 2, E2: (RIGHT * v2 * v2) / 2 }; };
// ---- ধাপ ৩: ডিম ----
/** ডিম ৬০ গ্রাম। d: থামতে কতটা দেবে যায় (m), আনুমানিক */
export const EGG = 0.06, CRACK = 40, BEDS = [{ name: "মেঝে", d: 0.002 }, { name: "বালু", d: 0.015 }, { name: "ফোম", d: 0.08 }];
/** v: মাটি ছোঁয়ার বেগ, t: থামতে সময়, F = Δp/t: গড় ধাক্কা */
export const land = (h: number, d: number) => { const v = Math.sqrt(2 * G * h), t = (2 * d) / v; return { v, t, F: (EGG * v) / t }; };

const INK = "rgb(26 9 2 / .92)", SOFT = "rgb(255 238 216 / .9)", FAINT = "rgb(255 238 216 / .64)", CREAM = "#ffe3bd", HOT = "#ff7a30", num = (v: number, k = 0) => bn(v.toFixed(k)).replace("-", "−");
type P2 = [number, number];
const LONG = 0.78, METRE = 0.26, FAST = 0.27, TOUCH = 1.25, SHOWN = 4.4;
/** ভরের সঙ্গে আয়তন বাড়ে, তাই পাশ বাড়ে ঘনমূলে */
const side = (m: number) => 0.3 * Math.cbrt(m / 40);

function crate(c: C, x: number, y: number, a: number, m: number) {
  const g = c.createLinearGradient(0, y - a, 0, y); g.addColorStop(0, "#f0a55e"); g.addColorStop(1, "#9a4a18"); c.fillStyle = g; box(c, x - a / 2, y - a, a, a, a * 0.05); c.fill(); line(c, "rgb(74 30 8 / .55)", Math.max(1, a * 0.02)); for (const q of [0.25, 0.5, 0.75]) seg(c, x - a / 2, y - a * q, x + a / 2, y - a * q);
  line(c, "#ffc98c", a * 0.075); c.lineJoin = "miter"; c.strokeRect(x - a / 2 + a * 0.05, y - a + a * 0.05, a * 0.9, a * 0.9); seg(c, x - a * 0.42, y - a * 0.08, x + a * 0.42, y - a * 0.92); c.fillStyle = "rgb(60 22 6 / .82)"; box(c, x - a * 0.36, y - a * 0.64, a * 0.72, a * 0.28, a * 0.06); c.fill(); const tiny = a * 0.16 < 9.5; label(c, tiny ? bn(m) : `${bn(m)} কেজি`, x, y - a * 0.49, a * (tiny ? 0.24 : 0.16), "#ffe9cc");
}
/** ঠেলা দেওয়া মানুষ: যত জোর তত সামনে ঝোঁকে */
function pusher(c: C, x: number, y: number, k: number, lean: number, walk: number) {
  const hip: P2 = [x - k * (0.26 + 0.24 * lean), y - k * 0.42], neck: P2 = [x - k * 0.17, y - k * (0.86 - 0.1 * lean)]; line(c, "#ffe2bf", k * 0.1); c.lineCap = "round"; c.lineJoin = "round";
  for (const q of [0, Math.PI]) { const w = Math.sin(walk + q), foot: P2 = [hip[0] - k * (0.12 + 0.2 * lean) + w * k * 0.16, y - Math.max(0, Math.cos(walk + q)) * k * 0.07 * (walk ? 1 : 0)]; poly(c, [hip, [(hip[0] + foot[0]) / 2 + k * 0.06, (hip[1] + foot[1]) / 2], foot], false); c.stroke(); }
  line(c, "#ff9d4a", k * 0.24); seg(c, ...hip, neck[0], neck[1] + k * 0.08); line(c, "#ffe2bf", k * 0.085); for (const q of [0, 0.1]) seg(c, neck[0], neck[1] + k * 0.08, x, neck[1] + k * (0.14 + q)); dot(c, neck[0] + k * 0.03, neck[1] - k * 0.13, k * 0.125, "#ffe2bf"); c.fillStyle = "#5a2a12"; c.beginPath(); c.arc(neck[0] + k * 0.02, neck[1] - k * 0.15, k * 0.13, Math.PI * 0.9, Math.PI * 1.95); c.fill();
}
function cart(c: C, x: number, y: number, w: number, m: number, hot: boolean, roll: number, spring: number, s: number) {
  const h = s * 0.13, g = c.createLinearGradient(0, y - h - s * 0.05, 0, y); g.addColorStop(0, hot ? "#ffa765" : "#fff4e2"); g.addColorStop(1, hot ? "#b83c0a" : "#c99866"); c.fillStyle = g; box(c, x - w / 2, y - h - s * 0.045, w, h, s * 0.025); c.fill(); label(c, bn(m), x, y - h * 0.5 - s * 0.045, s * 0.085, hot ? "#fff6e8" : "#5c2a10");
  for (const q of [-1, 1]) { const X = x + q * (w / 2 - s * 0.05); dot(c, X, y - s * 0.035, s * 0.036, "#26100a"); dot(c, X, y - s * 0.035, s * 0.02, "#e8c49c"); line(c, "#6b3a1c", s * 0.007); seg(c, X - Math.cos(roll) * s * 0.018, y - s * 0.035 - Math.sin(roll) * s * 0.018, X + Math.cos(roll) * s * 0.018, y - s * 0.035 + Math.sin(roll) * s * 0.018); }
  if (hot && spring > 0) { line(c, "#ffd9a6", s * 0.012); c.lineJoin = "round"; const L = s * 0.07 * spring; poly(c, Array.from({ length: 7 }, (_, i): P2 => [x + w / 2 + (L * i) / 6, y - h * 0.5 - s * 0.045 + (i === 0 || i === 6 ? 0 : i % 2 ? -1 : 1) * s * 0.026]), false); c.stroke(); }
}

export function makeForce(): Sim<ForceP> {
  let key = "", clock = 0, pos = 0, held = false, hot = false, walk = 0, show = 0, lift = 0;
  const lay = (f: Stage) => { const v = tall(f), u = mini(); return { v, floor: f.y + v * (u ? 0.3 : 0.02), track: f.y - v * (u ? -0.2 : 0.22), ground: f.y + v * 0.62, roof: f.y - v * 0.72 }; };
  const box0 = (f: Stage) => f.x - f.s * 0.12, tip = (f: Stage, p: ForceP): P2 => { const l = lay(f), a = side(CRATES[p.pick]) * f.s; return [box0(f) + a / 2 + (p.at / 500) * LONG * f.s, l.floor - a * 0.5]; }, high = (f: Stage, h: number) => { const l = lay(f); return l.ground - (h / 3) * (l.ground - l.roof); };
  const over = (x: number, y: number, f: Stage, p: ForceP) => { if (p.step === "push") { const [a, b] = tip(f, p); return Math.abs(x - a) < 34 && Math.abs(y - b) < 34; } return p.step === "egg" && Math.abs(x - f.x + f.s * 0.62) < Math.max(34, f.s * 0.22) && Math.abs(y - high(f, p.at)) < 40; };
  return {
    over: (x, y, f, p) => { hot = over(x, y, f, p); return hot ? "grab" : ""; }, grab: (x, y, f, p) => (held = over(x, y, f, p)), drop: () => { held = false; clock = 0; },
    drag: (x, y, f, p) => { if (p.step === "push") { const a = side(CRATES[p.pick]) * f.s; p.set(clamp(Math.round((((x - box0(f) - a / 2) / (LONG * f.s)) * 500) / 10) * 10, 0, 500)); } else { const l = lay(f); p.set(clamp(Math.round(((l.ground - y) / (l.ground - l.roof)) * 30) / 10, 0.5, 3)); } },
    tap: () => { clock = 0; },
    draw(c, f, t, dt, p) {
      const { s } = f, l = lay(f), small = mini(), now = `${p.step}/${p.at}/${p.pick}`; if (now !== key) { const same = key.startsWith(p.step); key = now; clock = 0; pos = 0; if (!same) lift = p.at; } if (p.run && !held) clock += dt; starsBack(c, f, t, 60);
      if (p.step === "push") {
        const m = CRATES[p.pick], q = shove(p.at, m), a = side(m) * s, x = box0(f), y = l.floor; const last = Math.min(PUSHING, Math.sqrt(16 / Math.max(q.a, 0.1))); if (clock > last + 1.3) { clock = 0; pos = 0; } const T = Math.min(clock, last), v = q.a * T, go = p.run && !held && clock < last; if (go) pos += v * dt; walk = q.a && go ? walk + dt * (3 + Math.min(12, v * 2.2)) : 0;
        put(c, glow("255 150 70"), x, y - a / 2, s * 0.9, 0.24); const g = c.createLinearGradient(0, y, 0, y + s * 0.16); g.addColorStop(0, "rgb(255 190 120 / .42)"); g.addColorStop(1, "rgb(255 160 90 / 0)"); c.fillStyle = g; c.fillRect(0, y, f.w, s * 0.16); line(c, "rgb(255 232 204 / .7)", 1.8); seg(c, 0, y, f.w, y);
        for (let i = Math.floor(pos - f.x / s / METRE) - 1, n = i + Math.ceil(f.w / s / METRE) + 3; i < n; i++) { const X = x + (i - pos) * METRE * s; line(c, "rgb(255 232 204 / .55)", 1.4); seg(c, X, y, X - s * 0.045, y + s * 0.045); if (!small && i >= 0 && i % 2 === 0) label(c, i ? bn(i) : "০ মিটার", X, y + s * 0.1, s * 0.046, FAINT, INK); }
        if (go && v > 1) { line(c, "rgb(255 226 190 / .5)", 1.5); for (let i = 0; i < 5; i++) { const u = mod(t * (1 + v * 0.3) + i / 5, 1); seg(c, x - s * (0.5 + u * 0.5), y - s * (0.06 + i * 0.08), x - s * (0.5 + u * 0.5) - s * 0.012 * v, y - s * (0.06 + i * 0.08)); } }
        pusher(c, x - a / 2, y, s * 0.42, clamp(p.at / 420), walk); crate(c, x, y, a, m); const [ax, ay] = small ? [x + a / 2 + s * 0.5, y - a / 2] : tip(f, p); if (ax - x - a / 2 > s * 0.05) arrow(c, x + a / 2 + 2, ay, ax - x - a / 2 - 2, 0, HOT, s * 0.026); if (q.rub > 4) arrow(c, x - a * 0.1, y - s * 0.018, -(small ? 0.3 : (q.rub / 500) * LONG) * s, 0, CREAM, s * 0.02); if (small) return;
        line(c, `rgb(255 244 228 / ${hot || held ? 0.95 : 0.3 + 0.4 * (0.5 + 0.5 * Math.sin(t * 4))})`, 1.8); c.beginPath(); c.arc(ax, ay, s * 0.07, 0, TAU); c.stroke(); if (p.at < 26) dot(c, ax, ay, s * 0.022, HOT);
        label(c, q.a ? `বেগ ${num(v, 1)} মি/সে` : "নড়ে না", x, y - a - s * 0.12, s * 0.075, q.a ? "#ffe1b8" : SOFT, INK); if (q.a) label(c, `${bn(T.toFixed(1))} সেকেন্ড`, x, y - a - s * 0.03 - s * 0.2, s * 0.05, FAINT, INK);
        // তিন বল পাশাপাশি: ঠেলা − ঘর্ষণ = বাকি
        const y0 = f.y + l.v * 0.27, y1 = f.y + l.v * 0.88, x0 = f.x - s * 0.62, w = 1.36 * s, row = (y1 - y0) / 3; c.fillStyle = "rgb(18 6 2 / .7)"; box(c, f.x - s * 1.04, y0 - s * 0.03, s * 2.08, y1 - y0 + s * 0.06, s * 0.05); c.fill();
        const most = x0 + (q.most / 500) * w; line(c, "rgb(255 238 216 / .75)", 1.4); c.setLineDash([4, 4]); seg(c, most, y0 + row * 1.06, most, y0 + row * 1.8); c.setLineDash([]); ([["ঠেলা", 0, p.at, HOT], ["ঘর্ষণ", 0, q.rub, CREAM], ["বাকি", q.rub, p.at, "#ffb066"]] as [string, number, number, string][]).forEach(([n, a1, b1, col], i) => { const Y = y0 + row * (i + 0.5), h = row * 0.42; left(c, n, f.x - s * 0.96, Y, s * 0.062, SOFT); c.fillStyle = "rgb(255 236 212 / .08)"; c.fillRect(x0, Y - h / 2, w, h); const A = x0 + (a1 / 500) * w, B = x0 + (b1 / 500) * w; if (B - A > 0.5) { c.fillStyle = col; box(c, A, Y - h / 2, B - A, h, Math.min(h * 0.2, (B - A) / 2)); c.fill(); } label(c, `${bn(Math.round(b1 - a1))} N`, B + s * 0.15 > x0 + w ? B - s * 0.13 : B + s * 0.13, Y, s * 0.058, B + s * 0.15 > x0 + w ? "#3b1505" : SOFT); });
        if (!q.a) label(c, "এটুকু পেরোলে নড়বে", clamp(most, x0 + s * 0.3, x0 + w - s * 0.3), y0 + row * 1.99, s * 0.046, FAINT); return;
      }
      if (p.step === "hit") {
        const e = BUMPS[p.pick].e, q = crash(p.at, e), y = l.track, w1 = (0.2 + 0.035 * p.at) * s, w2 = (0.2 + 0.035 * RIGHT) * s; if (clock > SHOWN) clock = 0; const after = clock - TOUCH, meet = f.x + s * 0.02, gap = s * 0.07 * (e ? 1 : 0), hug = after >= 0 && e ? clamp(after / 0.12) : 1, x1 = meet - w1 / 2 - gap + (after < 0 ? COMING * after : q.v1 * after) * FAST * s, x2 = meet + w2 / 2 + Math.max(0, after) * q.v2 * FAST * s;
        put(c, glow("255 150 70"), meet, y - s * 0.1, s * 0.9, 0.22); line(c, "rgb(255 232 204 / .7)", 2); seg(c, 0, y, f.w, y); line(c, "rgb(255 190 120 / .25)", s * 0.03); seg(c, 0, y + s * 0.022, f.w, y + s * 0.022); cart(c, x2, y, w2, RIGHT, false, (x2 / s) * 28, 0, s); cart(c, x1, y, w1, p.at, true, (x1 / s) * 28, e ? 0.35 + 0.65 * Math.abs(2 * hug - 1) : 0, s);
        if (after >= 0 && after < 0.5) { const u = after / 0.5; line(c, `rgb(255 236 200 / ${1 - u})`, s * 0.014); for (let i = 0; i < 9; i++) { const k = (i * TAU) / 9 + 0.2; seg(c, meet + Math.cos(k) * s * (0.08 + u * 0.12), y - s * 0.11 + Math.sin(k) * s * (0.08 + u * 0.12), meet + Math.cos(k) * s * (0.12 + u * 0.2), y - s * 0.11 + Math.sin(k) * s * (0.12 + u * 0.2)); } put(c, glow("255 220 150"), meet, y - s * 0.11, s * 0.3, 1 - u); }
        const speeds: [number, number, string][] = after < 0 ? [[x1, COMING, HOT], [x2, 0, CREAM]] : [[x1, q.v1, HOT], [x2, q.v2, CREAM]]; for (const [X, v, col] of speeds) { if (Math.abs(v) > 0.05) arrow(c, X, y - s * 0.25, v * 0.11 * s, 0, col, s * 0.018); if (!small && X > s * 0.16 && X < f.w - s * 0.16) label(c, Math.abs(v) < 0.05 ? "থেমে আছে" : `${num(v, v % 1 ? 1 : 0)} মি/সে`, X, y - s * 0.34, s * 0.052, SOFT, INK); } if (small) return;
        show = after < 0 ? 0 : near(show, 1, dt || 1, 7); const y0 = f.y + l.v * 0.02, y1 = f.y + l.v * 0.88, row = (y1 - y0) / 4, zero = f.x - s * 0.42, unit = (1.36 * s) / 15, unitE = (1.36 * s) / 22.5; c.fillStyle = "rgb(18 6 2 / .7)"; box(c, f.x - s * 1.04, y0 - s * 0.01, s * 2.08, y1 - y0 + s * 0.05, s * 0.05); c.fill(); line(c, "rgb(255 236 212 / .3)", 1.2); seg(c, zero, y0 + s * 0.02, zero, y1 + s * 0.02); line(c, "rgb(255 236 212 / .14)", 1); seg(c, f.x - s * 0.98, y0 + row * 2 + s * 0.015, f.x + s * 0.98, y0 + row * 2 + s * 0.015);
        ([["ভরবেগ, আগে", [q.p], unit, 1], ["ভরবেগ, পরে", [q.p1, q.p2], unit, show], ["গতিশক্তি, আগে", [q.E], unitE, 1], ["গতিশক্তি, পরে", [q.E1, q.E2], unitE, show]] as [string, number[], number, number][]).forEach(([n, parts, k, vis], i) => { const Y = y0 + row * (i + 0.5) + s * 0.015, h = row * 0.46; left(c, n, f.x - s * 0.98, Y, s * 0.054, SOFT); const [a1, a2 = 0] = parts, sum = a1 + a2, was = c.globalAlpha; c.globalAlpha = was * (0.12 + 0.88 * vis);
          if (Math.abs(a1) > 0.01) { c.fillStyle = HOT; c.fillRect(Math.min(zero, zero + a1 * k), Y - h / 2, Math.abs(a1) * k, a1 < 0 ? h * 0.5 : h); } if (a2 > 0.01) { c.fillStyle = CREAM; c.fillRect(zero + a1 * k, Y - h / 2 + (a1 < 0 ? h * 0.55 : 0), a2 * k, a1 < 0 ? h * 0.45 : h); }
          const end = zero + Math.max(sum, a1, 0) * k; if (vis > 0.3) { line(c, "#fff6e6", 2); seg(c, zero + sum * k, Y - h * 0.68, zero + sum * k, Y + h * 0.68); label(c, num(sum, sum % 1 ? 1 : 0), end + s * 0.13 > f.x + s ? end - s * 0.11 : end + s * 0.11, Y, s * 0.062, end + s * 0.13 > f.x + s ? "#3b1505" : "#ffe1b8"); } c.globalAlpha = was; }); return;
      }
      // ডিম: বাঁয়ে পড়া, ডানে ধাক্কার গ্রাফ
      const bed = BEDS[p.pick], q = land(p.at, bed.d), falls = Math.sqrt((2 * p.at) / G), broke = q.F > CRACK, x = f.x - s * 0.62, top = high(f, p.at), HOLD = 0.7; if (clock > HOLD + falls + 2.4) clock = 0; const u = clock - HOLD, down = u > falls, late = u - falls; lift = near(lift, p.at, dt || 1, 14);
      const r = s * 0.062, y = u <= 0 ? high(f, held ? p.at : lift) : down ? l.ground : top + ((G * u * u) / 2 / 3) * (l.ground - l.roof), thick = s * [0.05, 0.13, 0.2][p.pick], sink = down ? Math.min(1, late / 0.05) * (bed.d / 3) * (l.ground - l.roof) * (p.pick === 2 ? 1.6 : 1) : 0;
      put(c, glow("255 160 80"), x, y - r, s * 0.6, 0.3); line(c, "rgb(255 232 204 / .4)", 1.3); const rx = f.x - s * 0.97; seg(c, rx, l.roof, rx, l.ground); for (let i = 0; i <= 6; i++) { const Y = l.ground - (i / 6) * (l.ground - l.roof); seg(c, rx, Y, rx + s * (i % 2 ? 0.025 : 0.045), Y); if (i % 2 === 0 && i) label(c, `${bn(i / 2)} মি`, rx + s * 0.12, Y, s * 0.05, FAINT, INK); }
      const g = c.createLinearGradient(0, l.ground, 0, l.ground + thick); const [c1, c2] = [["#c9a58a", "#5b3a28"], ["#ffcf8a", "#a3621f"], ["#ffb27a", "#c4521a"]][p.pick]; g.addColorStop(0, c1); g.addColorStop(1, c2); c.fillStyle = g; c.beginPath(); c.moveTo(x - s * 0.3, l.ground); c.quadraticCurveTo(x - s * 0.1, l.ground, x - s * 0.06, l.ground + sink); c.lineTo(x + s * 0.06, l.ground + sink); c.quadraticCurveTo(x + s * 0.1, l.ground, x + s * 0.3, l.ground); c.lineTo(x + s * 0.3, l.ground + thick); c.lineTo(x - s * 0.3, l.ground + thick); c.closePath(); c.fill(); if (p.pick) for (let i = 0; i < 26; i++) dot(c, x + (rnd(i, 12.9) - 0.5) * s * 0.56, l.ground + thick * (0.35 + 0.6 * rnd(i, 78.2)), s * (p.pick === 1 ? 0.005 : 0.011), "rgb(90 36 8 / .4)"); label(c, bed.name, x, l.ground + thick + s * 0.075, s * 0.056, SOFT, INK);
      if (!down || !broke) { if (u > 0.15 && !down) { line(c, "rgb(255 236 206 / .5)", 1.5); for (const k of [-0.6, 0, 0.6]) seg(c, x + k * r, y - r * 2.6, x + k * r, y - r * 2.6 - s * 0.05 * u * 3); } const e = c.createRadialGradient(x - r * 0.3, y - r * 1.7 + sink, r * 0.1, x, y - r * 1.2 + sink, r * 1.5); e.addColorStop(0, "#fffaf0"); e.addColorStop(1, "#dfa873"); c.fillStyle = e; c.beginPath(); c.ellipse(x, y - r * 1.25 + sink, r, r * 1.27, 0, 0, TAU); c.fill(); if (down && late > 0.3) { line(c, "#7a3a18", r * 0.12); c.lineCap = "round"; c.beginPath(); c.arc(x, y - r * 1.2 + sink, r * 0.42, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); for (const k of [-1, 1]) dot(c, x + k * r * 0.34, y - r * 1.45 + sink, r * 0.1, "#7a3a18"); } }
      else { const k = clamp(late / 0.12); c.fillStyle = "rgb(255 250 238 / .9)"; c.beginPath(); c.ellipse(x, l.ground - s * 0.004, s * 0.19 * k, s * 0.026 * k, 0, 0, TAU); c.fill(); c.fillStyle = "#ffb01f"; c.beginPath(); c.ellipse(x + s * 0.01, l.ground - s * 0.018, s * 0.062 * k, s * 0.034 * k, 0, 0, TAU); c.fill(); c.fillStyle = "#f1cda4"; for (const [a, b, z] of [[-0.15, 0.03, 0.4], [0.14, 0.035, -0.5], [-0.08, 0.055, -0.2], [0.09, 0.06, 0.6]]) { c.save(); c.translate(x + a * s * k, l.ground - b * s * k); c.rotate(z); poly(c, [[-r * 0.5, r * 0.3], [-r * 0.35, -r * 0.3], [-r * 0.1, 0], [r * 0.12, -r * 0.35], [r * 0.5, r * 0.3]]); c.fill(); c.restore(); } }
      if (small) return; line(c, `rgb(255 244 228 / ${hot || held ? 0.95 : 0.2 + 0.3 * (0.5 + 0.5 * Math.sin(t * 4))})`, 1.7); if (!down) { c.beginPath(); c.arc(x, high(f, p.at) - r * 1.2, s * 0.125, 0, TAU); c.stroke(); }
      const X0 = f.x - s * 0.02, X1 = f.x + s * 0.98, Y0 = f.y + l.v * 0.62, Y1 = f.y - l.v * 0.56, most = 200, span = 0.06, gx = (q1: number) => X0 + s * 0.1 + (q1 / span) * (X1 - X0 - s * 0.14), gy = (q1: number) => Y0 - (Math.min(q1, most) / most) * (Y0 - Y1); c.fillStyle = "rgb(18 6 2 / .7)"; box(c, X0 - s * 0.08, Y1 - s * 0.19, X1 - X0 + s * 0.13, Y0 - Y1 + s * 0.34, s * 0.05); c.fill();
      for (const k of [0, 100, 200]) { line(c, `rgb(255 236 212 / ${k ? 0.13 : 0.45})`, 1); seg(c, gx(0), gy(k), X1, gy(k)); label(c, bn(k), X0 + s * 0.02, gy(k), s * 0.044, FAINT); } label(c, "ধাক্কা (নিউটন)", (X0 + X1) / 2, Y1 - s * 0.11, s * 0.054, SOFT, INK); label(c, "সময় (মিলিসেকেন্ড)", (X0 + X1) / 2 + s * 0.05, Y0 + s * 0.112, s * 0.046, FAINT, INK); for (const k of [20, 40]) label(c, bn(k), gx(k / 1000), Y0 + s * 0.04, s * 0.042, FAINT);
      line(c, "#ffd0a0", 1.5); c.setLineDash([5, 5]); seg(c, gx(0), gy(CRACK), X1, gy(CRACK)); c.setLineDash([]); label(c, "এর ওপরে ডিম ভাঙে", gx(0.036), gy(CRACK) - s * 0.045, s * 0.048, "#ffd0a0", INK);
      const grow = down ? clamp(late / 0.35) : 0; if (grow > 0) { const w = Math.max(3, gx(q.t) - gx(0)) * grow, a = gy(q.F); c.fillStyle = broke ? HOT : "#ffc98a"; c.fillRect(gx(0), a, w, Y0 - a); put(c, glow("255 190 110"), gx(0) + w / 2, a, s * 0.14, 0.7); if (q.F > most) { c.fillStyle = "#fff1dc"; poly(c, [[gx(0) + w / 2, a - s * 0.045], [gx(0) + w / 2 - s * 0.03, a - 2], [gx(0) + w / 2 + s * 0.03, a - 2]]); c.fill(); } label(c, `${bn(Math.round(q.F))} N`, gx(0) + Math.max(w + s * 0.14, s * 0.16), clamp(a + s * 0.05, Y1 + s * 0.05, gy(CRACK) - s * 0.13) , s * 0.075, "#ffe1b8", INK); }
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile<ForceP>(makeForce, () => ({ step: "hit", at: 4, pick: 0, run: true, set: no }), 1.3, 0);
