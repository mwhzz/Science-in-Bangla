import { ball, dot, glow, gridBack, line, put, seg, type Stage } from "../draw";
import { bn } from "../format";
import { box, label, mini, SOFT, tall, no, tile, type Sim } from "./sim";

export const ROWS = 10;
/** k টা ঘর ডানে যাওয়ার সম্ভাবনা: C(n, k) pᵏ (1−p)ⁿ⁻ᵏ */
export const chance = (p: number, k: number) => { let c = 1; for (let i = 0; i < k; i++) c = (c * (ROWS - i)) / (i + 1); return c * p ** k * (1 - p) ** (ROWS - k); };
export type GaltonP = { p: number; /** এ পর্যন্ত মোট কত বল চাওয়া হয়েছে; wipe বদলালে আবার ০ থেকে */ want: number; wipe: number; tell: (bins: number[]) => void };

export function makeGalton(): Sim<GaltonP> {
  let bins = Array<number>(ROWS + 1).fill(0), had = 0, wipe = -1, queue = 0, rate = 0, owe = 0, was = 0, unit = 1; const fly: { path: number[]; age: number; wob: number }[] = [];
  const STEP = 0.085;
  const geo = (f: Stage) => { const V = tall(f), dx = f.s * 0.172; return { V, dx, top: f.y - V * 0.86, dy: V * 0.072, floor: f.y + V * 0.8 }; };
  const drop = (p: number) => { let x = 0; const path = [0]; for (let i = 0; i < ROWS; i++) { x += Math.random() < p ? 1 : 0; path.push(x); } return path; };
  return {
    draw(c, f, t, dt, p) {
      const { s } = f, { V, dx, top, dy, floor } = geo(f), prob = p.p / 100; let changed = false;
      if (wipe !== p.wipe) { wipe = p.wipe; fly.length = 0; queue = 0; had = mini() ? p.want : 0; bins = bins.map((_, k) => (mini() ? Math.round(160 * chance(prob, k)) : 0)); was = 0; changed = true; }
      if (p.want > had) { queue += p.want - had; had = p.want; rate = Math.max(8, queue / 2.2); }
      if (queue > 0) { owe += dt * rate; while (owe >= 1 && queue > 0) { owe--; queue--; fly.push({ path: drop(prob), age: 0, wob: Math.random() }); } } else owe = 1;
      for (let i = fly.length - 1; i >= 0; i--) { fly[i].age += dt; if (fly[i].age > STEP * (ROWS + 3)) { bins[fly[i].path[ROWS]]++; fly.splice(i, 1); changed = true; } }
      if (changed) p.tell([...bins]);
      gridBack(c, f); put(c, glow("110 170 255"), f.x, f.y - V * 0.3, s * 1.1, 0.35);
      const X = (row: number, k: number) => f.x + (k - row / 2) * dx, Yr = (row: number) => top + row * dy, base = Yr(ROWS) + dy * 0.7, H = floor - base - s * 0.03, n = bins.reduce((a, b) => a + b, 0);
      const peak = Math.max(...bins, ...(n > 19 ? bins.map((_, k) => n * chance(prob, k)) : [0])); unit += (Math.min(s * 0.05, (H * 0.94) / Math.max(1, peak)) - unit) * (was ? 1 - Math.exp(-dt * 8) : 1); was = 1;
      // পেরেক
      line(c, "rgb(226 240 255 / .5)", 2); c.lineCap = "round"; seg(c, f.x - s * 0.1, top - s * 0.09, f.x - s * 0.035, top - s * 0.03); seg(c, f.x + s * 0.1, top - s * 0.09, f.x + s * 0.035, top - s * 0.03);
      for (let r = 0; r < ROWS; r++) for (let k = 0; k <= r; k++) dot(c, X(r, k), Yr(r) + dy * 0.55, s * 0.0135, "#cfe2ff");
      // খোপ আর বলের স্তূপ
      for (let k = 0; k <= ROWS; k++) { const x = X(ROWS, k), h = bins[k] * unit, bw = dx * 0.84; c.fillStyle = "rgb(3 14 48 / .5)"; box(c, x - bw / 2, base, bw, floor - base, s * 0.02); c.fill(); if (h > 0) { const g = c.createLinearGradient(0, floor - h, 0, floor); g.addColorStop(0, "#b5e2ff"); g.addColorStop(1, "#2a62d8"); c.fillStyle = g; box(c, x - bw / 2, floor - h, bw, h, Math.min(h / 2, s * 0.02)); c.fill(); } if (!mini() && bins[k]) label(c, bn(bins[k]), x, floor + Math.max(s * 0.055, 12), s * 0.044, SOFT); }
      line(c, "rgb(226 240 255 / .75)", 2); seg(c, X(ROWS, 0) - dx * 0.5, floor, X(ROWS, ROWS) + dx * 0.5, floor);
      // হিসাবে যা হওয়ার কথা
      if (n > 19) { line(c, "#c3a6ff", s * 0.014); c.lineJoin = "round"; const at = (k: number) => n * unit * (k < 0 || k > ROWS ? 0 : chance(prob, k)); c.beginPath(); c.moveTo(X(ROWS, 0), floor - at(0)); for (let k = 0; k < ROWS; k++) { const a = at(k), b = at(k + 1); c.bezierCurveTo(X(ROWS, k) + dx / 3, floor - Math.max(0, a + (b - at(k - 1)) / 6), X(ROWS, k + 1) - dx / 3, floor - Math.max(0, b - (at(k + 2) - a) / 6), X(ROWS, k + 1), floor - b); } c.stroke(); }
      const b = ball("#ffffff", "#a9d8ff", "#2a62d8"); for (const q of fly) { const u = q.age / STEP, r = Math.floor(u), k = u - r; if (r < ROWS) { const x0 = X(r, q.path[r]), x1 = X(r + 1, q.path[r + 1]); put(c, b, x0 + (x1 - x0) * k + (q.wob - 0.5) * s * 0.012, Yr(r) + dy * (k * k * 1.15 - k * 0.15) + dy * 0.12, s * 0.026); } else { const e = Math.min(1, (u - ROWS) / 3), y0 = Yr(ROWS) + dy * 0.12, y1 = floor - bins[q.path[ROWS]] * unit - s * 0.026; put(c, b, X(ROWS, q.path[ROWS]), y0 + Math.max(0, y1 - y0) * e * e, s * 0.026); } }
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile(makeGalton, (t) => ({ p: 50, want: Math.floor(t / 2) * 25, wipe: Math.floor(t / 30), tell: no }), 1.1, 0.02);
