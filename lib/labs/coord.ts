import { arrow, dot, glow, gridBack, line, poly, put, ring, seg, TAU, type C, type Stage } from "../draw";
import { bn } from "../format";
import { clamp, knob, label, mini, near, no, tile, type Sim } from "./sim";

export type Spot = readonly [number, number];
export type Leg = "place" | "dist" | "find";
/** isle: দ্বীপ, lost: হারানো নৌকা; x, y ব্যবহারকারীর বসানো বিন্দু */
export type CoordP = { step: Leg; x: number; y: number; isle: Spot; lost: Spot; set: (x: number, y: number) => void };
export const EDGE = 5;
export const TOWERS: Spot[] = [[-4, -3], [4, -2], [0, 4]];
export const ISLES: Spot[] = [[-2, -1], [3, 2], [-3, 3], [1, -3]];
export const LOST: Spot[] = [[2, 1], [-2, 2], [3, -4], [-1, -2], [4, 3]];
export const apart = (a: Spot, b: Spot) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const minus = (v: number | string) => bn(v).replace("-", "−");

const XC = "#7fd4ff", YC = "#c3a6ff", INK = "rgb(10 28 76 / .92)", TINT = ["127 212 255", "195 166 255", "226 240 255"];

function boat(c: C, x: number, y: number, r: number, t: number) {
  c.save(); c.translate(x, y + Math.sin(t * 1.7) * r * 0.05); c.rotate(Math.sin(t * 1.2) * 0.05);
  line(c, "#dcebff", r * 0.08); seg(c, 0, r * 0.35, 0, -r * 1.05); c.fillStyle = "#fff"; poly(c, [[r * 0.07, -r], [r * 0.72, r * 0.18], [r * 0.07, r * 0.18]]); c.fill(); c.fillStyle = "#8cc8ff"; poly(c, [[-r * 0.07, -r * 0.8], [-r * 0.5, r * 0.18], [-r * 0.07, r * 0.18]]); c.fill();
  const g = c.createLinearGradient(0, r * 0.3, 0, r * 0.75); g.addColorStop(0, "#f4f9ff"); g.addColorStop(1, "#4b7fe0"); c.fillStyle = g; c.beginPath(); c.moveTo(-r * 0.85, r * 0.32); c.lineTo(r * 0.85, r * 0.32); c.quadraticCurveTo(r * 0.6, r * 0.78, 0, r * 0.78); c.quadraticCurveTo(-r * 0.6, r * 0.78, -r * 0.85, r * 0.32); c.fill(); c.restore();
}
function island(c: C, x: number, y: number, r: number) {
  c.fillStyle = "rgb(190 226 255 / .3)"; c.beginPath(); c.ellipse(x, y + r * 0.2, r * 1.25, r * 0.72, 0, 0, TAU); c.fill(); c.fillStyle = "#f0dcae"; c.beginPath(); c.ellipse(x, y + r * 0.15, r * 1.02, r * 0.54, 0, 0, TAU); c.fill(); c.fillStyle = "#4fb277"; c.beginPath(); c.ellipse(x, y, r * 0.72, r * 0.4, 0, 0, TAU); c.fill();
  line(c, "#8a5a34", r * 0.13); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + r * 0.05, y - r * 0.6, x + r * 0.22, y - r * 0.95); c.stroke(); line(c, "#7fd8a0", r * 0.14); for (const q of [-2.9, -2.2, -0.9, -0.2, 0.5]) { c.beginPath(); c.moveTo(x + r * 0.22, y - r * 0.95); c.quadraticCurveTo(x + r * 0.22 + Math.cos(q) * r * 0.35, y - r * 1.2 + Math.sin(q) * r * 0.2, x + r * 0.22 + Math.cos(q) * r * 0.6, y - r * 0.85 + Math.sin(q) * r * 0.2); c.stroke(); }
}
function tower(c: C, x: number, y: number, r: number, tint: string, on: boolean) {
  put(c, glow(tint), x, y - r * 0.75, r * (on ? 1.5 : 0.9), on ? 1 : 0.6); c.fillStyle = "#eef5ff"; poly(c, [[x - r * 0.22, y - r * 0.62], [x + r * 0.22, y - r * 0.62], [x + r * 0.36, y + r * 0.3], [x - r * 0.36, y + r * 0.3]]); c.fill(); c.fillStyle = "#2a58c8"; poly(c, [[x - r * 0.27, y - r * 0.32], [x + r * 0.27, y - r * 0.32], [x + r * 0.31, y - r * 0.06], [x - r * 0.31, y - r * 0.06]]); c.fill(); c.fillStyle = `rgb(${tint})`; c.fillRect(x - r * 0.17, y - r * 0.92, r * 0.34, r * 0.3); c.fillStyle = "#2a58c8"; poly(c, [[x - r * 0.26, y - r * 0.92], [x + r * 0.26, y - r * 0.92], [x, y - r * 1.22]]); c.fill();
}

export function makeCoord(): Sim<CoordP> {
  let px = 0, py = 0, first = true, held = false, hot = false, show = 0;
  const unit = (f: Stage) => f.s * 0.181, at = (f: Stage, x: number, y: number): [number, number] => [f.x + x * unit(f), f.y - y * unit(f)];
  const over = (x: number, y: number, f: Stage, p: CoordP) => { const [a, b] = at(f, p.x, p.y); return Math.hypot(x - a, y - b) < Math.max(unit(f) * 0.75, 24); };
  const set = (x: number, y: number, f: Stage, p: CoordP) => { const u = unit(f), a = clamp(Math.round((x - f.x) / u), -EDGE, EDGE) + 0, b = clamp(Math.round((f.y - y) / u), -EDGE, EDGE) + 0; if (a !== p.x || b !== p.y) p.set(a, b); };
  return {
    over: (x, y, f, p) => { hot = over(x, y, f, p); return hot ? "grab" : ""; },
    grab: (x, y, f, p) => (held = over(x, y, f, p)),
    drag: set, drop: () => { held = false; },
    // মানচিত্রে চাপ দিলেও সেখানে যায়
    tap: (x, y, f, p) => { if (Math.abs(x - f.x) < unit(f) * 5.5 && Math.abs(y - f.y) < unit(f) * 5.5) set(x, y, f, p); },
    draw(c, f, t, dt, p) {
      const { s } = f, u = unit(f), small = mini(); if (first) { px = p.x; py = p.y; first = false; } px = near(px, p.x, dt, 12); py = near(py, p.y, dt, 12);
      const [ox, oy] = at(f, 0, 0), [bx, by] = at(f, px, py), R = u * 5.45; gridBack(c, f); put(c, glow("80 150 255"), ox, oy, s * 1.35, 0.35);
      // সমুদ্রের মানচিত্র
      const sea = c.createLinearGradient(0, oy - R, 0, oy + R); sea.addColorStop(0, "rgb(64 132 236 / .3)"); sea.addColorStop(1, "rgb(20 62 170 / .34)"); c.fillStyle = sea; c.beginPath(); c.roundRect(ox - R, oy - R, R * 2, R * 2, s * 0.05); c.fill(); line(c, "rgb(226 240 255 / .28)", 1.3); c.stroke();
      line(c, "rgb(226 240 255 / .15)", 1); for (let k = -EDGE; k <= EDGE; k++) if (k) { seg(c, ox + k * u, oy - R, ox + k * u, oy + R); seg(c, ox - R, oy + k * u, ox + R, oy + k * u); }
      line(c, "rgb(226 240 255 / .72)", 1.8); seg(c, ox - R, oy, ox + R, oy); seg(c, ox, oy + R, ox, oy - R);
      const free = p.step === "find", home = p.step === "place";
      if (!small) {
        const dim = `rgb(226 240 255 / ${home ? 0.72 : 0.42})`;
        for (let k = -EDGE; k <= EDGE; k++) { if (!k) continue; const mx = home && k === p.x, my = home && k === p.y; label(c, minus(k), ox + k * u, oy + u * (mx ? (p.y < 0 ? -0.42 : p.y ? 0.42 : 0.95) : 0.36), s * (mx ? 0.072 : 0.046), mx ? XC : dim, mx ? INK : ""); label(c, minus(k), ox + u * (my ? (p.x < 0 ? 0.45 : p.x ? -0.45 : -0.95) : -0.36), oy - k * u, s * (my ? 0.072 : 0.046), my ? YC : dim, my ? INK : ""); }
        label(c, "০", ox - u * 0.3, oy + u * 0.36, s * 0.046, dim); label(c, "x", ox + R + s * 0.05, oy, s * 0.07, XC); label(c, "y", ox, oy - R - s * 0.055, s * 0.07, YC);
      }
      const w = Math.max(2.4, s * (small ? 0.03 : 0.016)), go = (a: number, b: number, x: number, y: number, col: string) => { if (Math.hypot(x - a, y - b) > u * 0.3) arrow(c, a, b, x - a, y - b, col, w); };
      if (home) { line(c, "rgb(195 166 255 / .75)", 1.5); c.setLineDash([4, 6]); seg(c, ox, by, bx, by); c.setLineDash([]); go(ox, oy, bx, oy, XC); go(bx, oy, bx, by, YC); dot(c, ox, oy, s * 0.02, "#fff"); }
      if (p.step === "dist") {
        const [ix, iy] = at(f, ...p.isle), dx = p.x - p.isle[0], dy = p.y - p.isle[1]; c.fillStyle = "rgb(127 212 255 / .16)"; poly(c, [[ix, iy], [bx, iy], [bx, by]]); c.fill(); island(c, ix, iy, u * 0.52); go(ix, iy, bx, iy, XC); go(bx, iy, bx, by, YC); if (dx && dy) { line(c, "#fff", w); c.lineCap = "round"; seg(c, ix, iy, bx, by); }
        if (!small) { if (dx) label(c, bn(Math.abs(dx)), (ix + bx) / 2, iy + (dy >= 0 ? 1 : -1) * u * 0.4, s * 0.075, XC, INK); if (dy) label(c, bn(Math.abs(dy)), bx + (dx >= 0 ? 1 : -1) * u * 0.45, (iy + by) / 2, s * 0.075, YC, INK); if (dx && dy) { const q = Math.hypot(bx - ix, by - iy) || 1, nx = (by - iy) / q, ny = (ix - bx) / q, sg = Math.sign(nx * (ix - bx) + ny * (by - iy)); /* সমকোণের উল্টো পাশে */ label(c, bn(+Math.hypot(dx, dy).toFixed(1)), (ix + bx) / 2 + nx * sg * u * 0.5, (iy + by) / 2 + ny * sg * u * 0.5, s * 0.085, "#fff", INK); } }
      }
      const got = p.x === p.lost[0] && p.y === p.lost[1]; show = near(show, free && got ? 1 : 0, dt, 6);
      if (free) {
        c.save(); c.beginPath(); c.roundRect(ox - R, oy - R, R * 2, R * 2, s * 0.05); c.clip();
        TOWERS.forEach((q, i) => { const [x, y] = at(f, ...q), d = apart(q, p.lost), on = Math.abs(apart(q, [p.x, p.y]) - d) < 1e-6, w2 = (t * 0.35 + i / 3) % 1; line(c, `rgb(${TINT[i]} / ${(0.28 * (1 - w2)).toFixed(3)})`, 1.4); ring(c, x, y, d * u * w2); line(c, `rgb(${TINT[i]} / ${on ? 1 : 0.55})`, on ? w * 1.15 : 1.9); ring(c, x, y, d * u); if (on && !got) { line(c, `rgb(${TINT[i]} / .8)`, 1.5); c.setLineDash([4, 5]); seg(c, x, y, bx, by); c.setLineDash([]); } });
        c.restore(); TOWERS.forEach((q, i) => { const [x, y] = at(f, ...q), d = apart(q, p.lost); tower(c, x, y, u * 0.5, TINT[i], Math.abs(apart(q, [p.x, p.y]) - d) < 1e-6); if (!small) label(c, bn(d.toFixed(1)), x, y + u * 0.48, s * 0.056, `rgb(${TINT[i]})`, INK); });
        if (show > 0.02) put(c, glow("160 225 255"), bx, by, s * 0.34 * show, 0.9);
      }
      // নৌকা, বা খোঁজার চিহ্ন
      const r = u * 0.55; if (!free || got) { put(c, glow("150 215 255"), bx, by, r * (hot || held ? 2.6 : 2), 0.75); boat(c, bx, by, r * (small ? 2.1 : 1), t); if (!small) { const k = 0.5 + 0.5 * Math.sin(t * 4); line(c, `rgb(255 255 255 / ${hot || held ? 0.9 : 0.2 + 0.3 * k})`, 1.8); ring(c, bx, by, r * 1.35); } }
      else { knob(c, bx, by, s * 0.04, t, hot || held); label(c, "?", bx, by - u * 0.62, s * 0.085, "#fff", INK); }
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile<CoordP>(makeCoord, (t) => { const [x, y] = [[3, 2], [-3, 3], [-2, -3], [4, -2]][Math.floor(t / 2.4) % 4]; return { step: "place", x, y, isle: ISLES[0], lost: LOST[0], set: no }; }, 1.15, 0);
