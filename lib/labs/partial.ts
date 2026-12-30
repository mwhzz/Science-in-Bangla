import { glow, gridBack, line, poly, put, ring, seg, soft, dot, rnd, type C, type Stage } from "../draw";
import { bn } from "../format";
import { clamp, label, mini, near, tall, no, tile, type Sim } from "./sim";

export type Way = "x" | "y" | "top";
/** pour: কতবার পানি ঢালা হয়েছে */
export type HillP = { step: Way; x: number; y: number; pour: number; set: (x: number, y: number) => void };
export const EDGE = 5;
/** পাহাড়ের উচ্চতা (মিটার), চূড়া (2, 0) বিন্দুতে ১২০ */
export const high = (x: number, y: number) => 116 + 4 * x + 2 * y - x * x - y * y - x * y;
/** আংশিক অন্তরজ: অন্য চলকটা স্থির ধরে */
export const slopeX = (x: number, y: number) => 4 - 2 * x - y;
export const slopeY = (x: number, y: number) => 2 - 2 * y - x;
/** চিহ্নসহ ঢাল: +৫, −২, ০ */
export const signed = (v: number) => (v > 0 ? "+" : v < 0 ? "−" : "") + bn(Math.abs(v));

const XC = "#7fd4ff", YC = "#c3a6ff", INK = "rgb(8 22 62 / .94)";
type P2 = [number, number];
const steps = (a: number, b: number, gap: number) => { const all = [a]; for (let v = -EDGE; v <= EDGE + 1e-6; v += gap) if (v > a + 0.02 && v < b - 0.02) all.push(v); all.push(b); return all; };
/** ক্যামেরা: q কোণে ঘোরা, k: পেছনটা কতটা বাঁয়ে সরে। শুধু x বা শুধু y দেখলে কাটা মুখটা একদম সোজাসুজি থাকে, তাই ঢাল ০ হলে দাগটাও সমান দেখায় */
const VIEW: Record<Way, [number, number]> = { x: [0, 0.32], y: [-Math.PI / 2, 0.32], top: [Math.PI / 4, 0] };
/** উচ্চতা থেকে নীলের গাঢ়ত্ব, lit: আলোর দিকে ঢাল */
const paint = (h: number, lit: number) => { const k = clamp(h / 120), g = clamp(0.62 + lit * 0.026, 0.4, 1.12); return `rgb(${Math.round((26 + 112 * k * k) * g)} ${Math.round((62 + 134 * k) * g)} ${Math.round(Math.min(255, (150 + 105 * k) * g))})`; };

export function makeHill(): Sim<HillP> {
  let px = 0, py = 0, cx = EDGE, cy = -EDGE, turn = 0, shear = 0, first = true, held = false, hot = false, flag = 0, seen = 0, left = 0, born = 0, src: P2 = [0, 0];
  let kept = ""; const pic = document.createElement("canvas");
  let water: { x: number; y: number; a: number; tail: P2[] }[] = [];
  const at = (f: Stage, x: number, y: number, h = high(x, y)): P2 => { const v = tall(f, 1.25); const co = Math.cos(turn), si = Math.sin(turn), deep = x * si + y * co; return [f.x + (x * co - y * si - deep * shear) * f.s * 0.134, f.y + v * (0.24 - deep * 0.0707 - h * 0.0064)]; };
  const over = (x: number, y: number, f: Stage, p: HillP) => { const [a, b] = at(f, p.x, p.y); return Math.hypot(x - a, y - (b - f.s * 0.05)) < Math.max(f.s * 0.14, 26); };
  // ছবির বিন্দু থেকে পাহাড়ের সবচেয়ে কাছের ঘর; আটকানো চলকটা বদলায় না
  const set = (x: number, y: number, f: Stage, p: HillP) => {
    let best = 1e9, to: P2 = [p.x, p.y];
    for (let i = -EDGE; i <= EDGE; i++) for (let j = -EDGE; j <= EDGE; j++) { if ((p.step === "x" && j !== p.y) || (p.step === "y" && i !== p.x)) continue; const [a, b] = at(f, i, j), d = Math.hypot(a - x, b - y); if (d < best) { best = d; to = [i, j]; } }
    if (to[0] !== p.x || to[1] !== p.y) p.set(...to);
  };
  return {
    over: (x, y, f, p) => { hot = over(x, y, f, p); return hot ? "grab" : ""; },
    grab: (x, y, f, p) => (held = over(x, y, f, p)),
    drag: set, drop: () => { held = false; },
    tap: (x, y, f, p) => { if (Math.abs(x - f.x) < f.s * 1.02 && Math.abs(y - f.y) < tall(f, 1.25)) set(x, y, f, p); },
    draw(c, f, t, dt, p) {
      const { s } = f, small = mini(), T = (x: number, y: number, h?: number) => at(f, x, y, h);
      const goX = p.step === "y" ? p.x : EDGE, [goT, goK] = VIEW[p.step], goY = p.step === "x" ? p.y : -EDGE;
      if (first) { px = p.x; py = p.y; cx = goX; cy = goY; turn = goT; shear = goK; first = false; }
      px = near(px, p.x, dt, 11); py = near(py, p.y, dt, 11); cx = near(cx, goX, dt, 7); cy = near(cy, goY, dt, 7); if (Math.abs(cx - goX) < 0.004) cx = goX; if (Math.abs(cy - goY) < 0.004) cy = goY;
      turn = near(turn, goT, dt, 5); shear = near(shear, goK, dt, 5); if (Math.abs(turn - goT) < 0.002) { turn = goT; shear = goK; }
      // চোখের দিক থেকে কোন পাশটা কাছে
      const seeX = shear * Math.cos(turn) + Math.sin(turn) > 0, seeY = Math.cos(turn) - shear * Math.sin(turn) > 0, wx = seeX ? -EDGE : cx, wy = seeY ? cy : EDGE, ex = seeX ? -EDGE : EDGE, ey = seeY ? -EDGE : EDGE;
      gridBack(c, f); put(c, glow("80 150 255"), f.x, f.y, s * 1.3, 0.38);
      const path = (n: number, g: (k: number) => P2) => Array.from({ length: n + 1 }, (_, i) => g(i / n)), w = Math.max(2.4, s * (small ? 0.026 : 0.014));

      const land = (c: C) => {
      // তলা, আর যে অংশটা কেটে সরানো তার ফিকে জাল
      c.fillStyle = "rgb(120 180 255 / .07)"; poly(c, [T(-5, -5, 0), T(5, -5, 0), T(5, 5, 0), T(-5, 5, 0)]); c.fill(); line(c, "rgb(226 240 255 / .2)", 1.1); c.stroke();
      if (cy > -EDGE + 0.02 || cx < EDGE - 0.02) {
        line(c, "rgb(170 210 255 / .2)", 1); for (let k = -EDGE; k <= EDGE; k++) {
          if (cy > -EDGE + 0.02) { if (k < cy) { poly(c, path(16, (q) => T(-5 + q * 10, k)), false); c.stroke(); } poly(c, path(12, (q) => T(k, -5 + q * (cy + 5))), false); c.stroke(); }
          if (cx < EDGE - 0.02) { if (k > cx) { poly(c, path(16, (q) => T(k, -5 + q * 10)), false); c.stroke(); } poly(c, path(12, (q) => T(cx + q * (5 - cx), k)), false); c.stroke(); }
        }
      }
      // পাহাড়: পেছন থেকে সামনে
      const gap = small ? 1 : 0.5, xs = steps(-EDGE, cx, gap), ys = steps(cy, EDGE, gap);
      for (let I = 0; I < xs.length - 1; I++) for (let J = 0; J < ys.length - 1; J++) {
        const i = seeX ? xs.length - 2 - I : I, j = seeY ? ys.length - 2 - J : J, a = xs[i], b = xs[i + 1], d = ys[j], e = ys[j + 1], mx = (a + b) / 2, my = (d + e) / 2;
        c.fillStyle = paint(high(mx, my), slopeX(mx, my) * 0.4 + slopeY(mx, my) * 0.95); poly(c, [T(a, d), T(b, d), T(b, e), T(a, e)]); c.fill(); line(c, c.fillStyle as string, 0.8); c.stroke();
        }
      if (!small) { line(c, "rgb(226 240 255 / .13)", 1); const net = new Path2D(), run = (g: (q: number) => P2) => path(14, g).forEach((q, i) => (i ? net.lineTo(...q) : net.moveTo(...q))); for (let k = -EDGE + 1; k < EDGE; k++) { if (k > cy) run((q) => T(-5 + (cx + 5) * q, k)); if (k < cx) run((q) => T(k, cy + (5 - cy) * q)); } c.stroke(net); }
      // কাটা মুখ: যে দিকে চলা যায় সেটা উজ্জ্বল
      const face = (pts: P2[], foot: P2[], lit: number, tint: string) => { const ys2 = pts.map((q) => q[1]), g = c.createLinearGradient(0, Math.min(...ys2), 0, foot[0][1]); g.addColorStop(0, `rgb(${tint} / ${0.5 + lit * 0.32})`); g.addColorStop(1, "rgb(12 34 104 / .94)"); poly(c, [...pts, ...foot]); c.fillStyle = "rgb(14 40 118 / .96)"; c.fill(); c.fillStyle = g; c.fill(); };
      const nx = clamp((cy + 5) * 3), ny = clamp((5 - cx) * 3);
      const sx = path(36, (q) => T(-5 + (cx + 5) * q, wy)), sy = path(36, (q) => T(wx, cy + (5 - cy) * q));
      face(sy, [T(wx, 5, 0), T(wx, cy, 0)], ny, "120 96 226"); face(sx, [T(cx, wy, 0), T(-5, wy, 0)], nx, "58 128 240");
      line(c, "rgb(226 240 255 / .34)", 1.2); seg(c, ...T(wx, wy, 0), ...T(wx, wy)); poly(c, sx, false); c.stroke(); poly(c, sy, false); c.stroke();
      c.lineCap = "round"; c.lineJoin = "round"; if (p.step === "x") { line(c, XC, w * 1.25); poly(c, sx, false); c.stroke(); } if (p.step === "y") { line(c, YC, w * 1.25); poly(c, sy, false); c.stroke(); }

      };
      // পাহাড়টা না বদলালে আগের আঁকা ছবিটাই বসে, তাই ফোনেও মসৃণ চলে
      const m = c.getTransform(), key = [p.step, turn, shear, cx, cy, s, f.x, f.y, m.a, m.e, m.f, c.canvas.width, c.canvas.height].join();
      if (key !== kept) { kept = key; if (pic.width !== c.canvas.width || pic.height !== c.canvas.height) { pic.width = c.canvas.width; pic.height = c.canvas.height; } const k = pic.getContext("2d")!; k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, pic.width, pic.height); k.setTransform(m); land(k); }
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(pic, 0, 0); c.restore(); c.lineCap = "round"; c.lineJoin = "round";

      // পানি: নিচের দিকে, দুই ঢালের ঠিক উল্টো পথে
      if (p.pour !== seen) { seen = p.pour; left = 3.2; src = [p.x, p.y]; born = 0; }
      if (p.step !== "top") { left = 0; water = []; }
      left -= dt; born += dt; while (left > 0 && born > 0.03) { born -= 0.03; const i = Math.floor(t * 997) % 5000 + water.length, q = rnd(i, 12.9) * 6.283, r = 0.16 + rnd(i, 78.2) * 0.3; water.push({ x: src[0] + Math.cos(q) * r, y: src[1] + Math.sin(q) * r, a: 0, tail: [] }); }
      for (const d of water) { const gx = slopeX(d.x, d.y), gy = slopeY(d.x, d.y), q = Math.hypot(gx, gy), v = (q / (q + 3)) * 3.4; d.tail.push([d.x, d.y]); if (d.tail.length > 9) d.tail.shift(); if (q > 1e-6) { d.x -= (gx / q) * v * dt; d.y -= (gy / q) * v * dt; } d.a += dt; }
      water = water.filter((d) => Math.abs(d.x) < EDGE && Math.abs(d.y) < EDGE && d.a < 9);
      line(c, "rgb(214 244 255 / .85)", Math.max(1.8, s * 0.011)); for (const d of water) if (slopeX(d.x, d.y) + slopeY(d.x, d.y) > -15 && d.tail.length > 1) { poly(c, d.tail.map((q) => T(...q)), false); c.stroke(); }

      // অক্ষ: তলার সামনের দুই কিনারা
      if (!small) {
        line(c, XC, 2); seg(c, ...T(-5, ey, 0), ...T(5, ey, 0)); line(c, YC, 2); seg(c, ...T(ex, -5, 0), ...T(ex, 5, 0));
        const push = p.step === "top" && px + py < -8 ? 1.8 : 1, [ax, ay] = T(px, ey, 0), [bx, by] = T(ex, py, 0), out = (x: number, y: number, i: number, j: number): P2 => { const [a, b] = T(x, y, 0), [d, e] = T(x + i, y + j, 0), q = Math.hypot(d - a, e - b); return [clamp(a + ((d - a) / q) * s * 0.15 * push, f.x - s * 0.96, f.x + s * 0.96), b + ((e - b) / q) * s * 0.09 * push]; }, X = out(px, ey, 0, Math.sign(ey)), Y = out(ex, py, Math.sign(ex), 0), lx = p.step === "y", ly = p.step === "x";
        dot(c, ax, ay, s * 0.016, XC); dot(c, bx, by, s * 0.016, YC); label(c, `x = ${signed(p.x).replace("+", "")}`, ...X, s * 0.062, lx ? "rgb(226 240 255 / .62)" : XC, INK); label(c, `y = ${signed(p.y).replace("+", "")}`, ...Y, s * 0.062, ly ? "rgb(226 240 255 / .62)" : YC, INK);
      }
      // যেখানে দাঁড়িয়ে, সেখানকার ঢাল
      const [mx, my] = T(px, py), hh = high(px, py), gx = slopeX(px, py), gy = slopeY(px, py), R = small ? 2.4 : 1.9;
      const lean = (dx: number, dy: number, g: number, col: string, tag: number) => {
        const a = T(px - dx * R, py - dy * R, hh - g * R), b = T(px + dx * R, py + dy * R, hh + g * R), k = Math.hypot(b[0] - a[0], b[1] - a[1]), full = s * 0.42, z = Math.min(1, full / k), A: P2 = [mx + (a[0] - mx) * z, my + (a[1] - my) * z], B: P2 = [mx + (b[0] - mx) * z, my + (b[1] - my) * z];
        line(c, INK, w * 2.5); seg(c, ...A, ...B); line(c, col, w * 1.35); seg(c, ...A, ...B); if (small) return; /* কিনারায় জায়গা না থাকলে সংখ্যাটা দাগের অন্য মাথায় */ const far = Math.abs(B[0] - f.x) > s * 0.93, E = far ? A : B, sd = Math.sign(B[0] - A[0]) * (far ? -1 : 1); label(c, signed(tag), E[0] + sd * s * 0.075, E[1] + (far ? 0.05 : -0.05) * s, s * 0.085, col, INK);
      };
      const top = p.step === "top", found = top && p.x === 2 && p.y === 0; flag = near(flag, found ? 1 : 0, dt, 6);
      if (p.step !== "y") lean(1, 0, gx, top ? XC : "#fff", slopeX(p.x, p.y)); if (p.step !== "x") lean(0, 1, gy, top ? YC : "#fff", slopeY(p.x, p.y));
      walker(c, mx, my, s * (small ? 0.2 : 0.13), t, hot || held, soft(flag), small);
    },
  };
}
/** ছোট অভিযাত্রী; চূড়া পেলে পতাকা ওঠে */
function walker(c: C, x: number, y: number, r: number, t: number, on: boolean, flag: number, small: boolean) {
  put(c, glow("170 220 255"), x, y - r * 0.5, r * (on ? 2 : 1.6), 0.6 + flag * 0.4);
  if (flag > 0.02) { const h = r * 2.1 * flag, X = x + r * 0.42, wv = Math.sin(t * 5) * r * 0.08; line(c, "#fff", r * 0.09); seg(c, X, y, X, y - h); c.fillStyle = "#ffd58a"; c.beginPath(); c.moveTo(X, y - h); c.quadraticCurveTo(X + r * 0.4, y - h + r * 0.05 + wv, X + r * 0.85, y - h + r * 0.24 - wv); c.quadraticCurveTo(X + r * 0.4, y - h + r * 0.42 + wv, X, y - h + r * 0.5); c.fill(); }
  c.lineCap = "round"; line(c, "#dcebff", r * 0.17); seg(c, x, y - r * 0.42, x - r * 0.18, y); seg(c, x, y - r * 0.42, x + r * 0.18, y);
  c.fillStyle = "#4b7fe0"; c.beginPath(); c.roundRect(x - r * 0.36, y - r * 0.92, r * 0.24, r * 0.42, r * 0.08); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.roundRect(x - r * 0.19, y - r * 0.98, r * 0.38, r * 0.6, r * 0.15); c.fill(); dot(c, x, y - r * 1.18, r * 0.2, "#ffe1c4"); c.fillStyle = "#4b7fe0"; c.beginPath(); c.arc(x, y - r * 1.21, r * 0.215, Math.PI, 0); c.fill();
  if (small) return; const k = 0.5 + 0.5 * Math.sin(t * 4); line(c, `rgb(255 255 255 / ${on ? 0.9 : 0.2 + 0.3 * k})`, 1.8); ring(c, x, y - r * 0.62, r * 1.05);
}

/** ছোট কার্ডের ছবি */
export const TILE = tile<HillP>(makeHill, (t) => ({ step: "x", x: Math.round(0.5 - 3.6 * Math.cos(t * 0.8)), y: -2, pour: 0, set: no }), 1.15, 0.06);
