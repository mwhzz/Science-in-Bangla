import { glow, gridBack, line, poly, put, seg, type Stage } from "../draw";
import { bn } from "../format";
import { clamp, knob, label, left, mini, near, tall, no, tile, type Sim } from "./sim";

/** w × h সেমি কাগজের চার কোণা থেকে x সেমি কেটে মুড়লে বাক্স */
export type BoxP = { x: number; w: number; h: number; set: (x: number) => void };
export const SHEETS: [number, number][] = [[30, 30], [48, 30]];
export const volume = (w: number, h: number, x: number) => x * (w - 2 * x) * (h - 2 * x);
/** V'(x) = 0 সমাধান করলে */
export const best = (w: number, h: number) => (w + h - Math.sqrt(w * w - w * h + h * h)) / 6;
export const MOST = 14;

export function makeBox(): Sim<BoxP> {
  let x = -1, W = 30, held = false, hot = false;
  const area = (f: Stage) => { const V = tall(f); return mini() ? { gx: f.x + f.s * 0.1, gw: f.s * 0.72, gy: f.y + f.s * 0.3, gh: f.s * 0.8 } : { gx: f.x + f.s * 0.06, gw: f.s * 0.88, gy: f.y + V * 0.66, gh: V * 1.3 }; };
  const spot = (f: Stage, p: BoxP): [number, number] => { const { gx, gw, gy, gh } = area(f); return [gx + (gw * x) / 15, gy - (gh * volume(p.w, p.h, x)) / (volume(p.w, p.h, best(p.w, p.h)) * 1.12)]; };
  const over = (a: number, b: number, f: Stage, p: BoxP) => { const [q, r] = spot(f, p); return Math.hypot(a - q, b - r) < Math.max(f.s * 0.11, 24); };
  return {
    over: (a, b, f, p) => { hot = over(a, b, f, p); return hot ? "grab" : ""; },
    grab: (a, b, f, p) => (held = over(a, b, f, p)),
    drag: (a, _b, f, p) => { const { gx, gw } = area(f); p.set(clamp(Math.round(((a - gx) / gw) * 30) / 2, 0.5, MOST)); },
    drop: () => { held = false; },
    draw(c, f, t, dt, p) {
      const { s } = f; if (x < 0 || mini()) { x = p.x; W = p.w; } x = near(x, p.x, dt, 12); W = near(W, p.w, dt, 9); gridBack(c, f); const V = tall(f), k = s * 0.0125, cx = f.x - s * 0.54, H = p.h;
      // ওপরে: মাপা কাগজ, কোণাগুলো কাটা
      if (!mini()) {
        const sy = f.y - V * 0.52, a = (W * k) / 2, b = (H * k) / 2, u = x * k; put(c, glow("120 180 255"), cx, sy, s * 0.6, 0.35); line(c, "rgb(195 166 255 / .9)", 1.5); c.setLineDash([4, 4]); for (const i of [-1, 1]) for (const j of [-1, 1]) { c.fillStyle = "rgb(195 166 255 / .25)"; c.beginPath(); c.rect(cx + i * a - (i > 0 ? u : 0), sy + j * b - (j > 0 ? u : 0), u, u); c.fill(); c.stroke(); } c.setLineDash([]);
        const g = c.createLinearGradient(0, sy - b, 0, sy + b); g.addColorStop(0, "#eef5ff"); g.addColorStop(1, "#a9c8f8"); c.fillStyle = g; poly(c, [[cx - a + u, sy - b], [cx + a - u, sy - b], [cx + a - u, sy - b + u], [cx + a, sy - b + u], [cx + a, sy + b - u], [cx + a - u, sy + b - u], [cx + a - u, sy + b], [cx - a + u, sy + b], [cx - a + u, sy + b - u], [cx - a, sy + b - u], [cx - a, sy - b + u], [cx - a + u, sy - b + u]]); c.fill(); line(c, "rgb(42 88 200 / .55)", 1.4); c.setLineDash([5, 5]); c.strokeRect(cx - a + u, sy - b + u, (a - u) * 2, (b - u) * 2); c.setLineDash([]);
        label(c, `${bn(p.w)} × ${bn(p.h)} সেমি কাগজ`, cx, sy - b - Math.max(s * 0.07, 13), s * 0.055, "#fff"); line(c, "#fff", 2.4); seg(c, cx - a, sy + b + s * 0.05, cx - a + u, sy + b + s * 0.05); label(c, "x", cx - a + u / 2, sy + b + s * 0.11, s * 0.07, "#fff");
      }
      // নিচে: মোড়ানো বাক্স
      const m = mini() ? s * 0.0165 : k * 1.12, by = mini() ? f.y + s * 0.02 : f.y + V * 0.5, bx = mini() ? f.x - s * 0.46 : cx, l = W - 2 * x, w = H - 2 * x, Q = (a: number, b: number, z: number): [number, number] => [bx + (a - b) * 0.866 * m, by + (a + b) * 0.5 * m - z * m], A = l / 2, B = w / 2; put(c, glow("110 180 255"), bx, by, s * 0.6, 0.4);
      const face = (pts: [number, number, number][], col: string) => { poly(c, pts.map((q) => Q(...q))); c.fillStyle = col; c.fill(); c.lineJoin = "round"; line(c, "rgb(255 255 255 / .8)", 1.3); c.stroke(); };
      face([[-A, -B, 0], [A, -B, 0], [A, B, 0], [-A, B, 0]], "#2a55bd"); face([[-A, -B, 0], [A, -B, 0], [A, -B, x], [-A, -B, x]], "#3d70dc"); face([[-A, -B, 0], [-A, B, 0], [-A, B, x], [-A, -B, x]], "#5588ec"); face([[-A, B, 0], [A, B, 0], [A, B, x], [-A, B, x]], "#cfe3ff"); face([[A, -B, 0], [A, B, 0], [A, B, x], [A, -B, x]], "#8db8fb");
      // ডানে: কত ধরে
      const { gx, gw, gy, gh } = area(f), top = volume(p.w, p.h, best(p.w, p.h)) * 1.12, X = (v: number) => gx + (gw * v) / 15, Y = (v: number) => gy - (gh * volume(p.w, p.h, v)) / top, [px, py] = spot(f, p), curve = (to: number) => { c.beginPath(); for (let i = 0; i <= 60; i++) { const v = (to * i) / 60; if (i) c.lineTo(X(v), Y(v)); else c.moveTo(X(v), Y(v)); } };
      line(c, "rgb(226 240 255 / .6)", 1.5); seg(c, gx, gy - gh, gx, gy); seg(c, gx, gy, gx + gw, gy); const g = c.createLinearGradient(0, gy - gh, 0, gy); g.addColorStop(0, "rgb(95 176 255 / .8)"); g.addColorStop(1, "rgb(42 98 216 / .25)"); c.fillStyle = g; curve(x); c.lineTo(px, gy); c.lineTo(gx, gy); c.fill(); line(c, "rgb(226 240 255 / .45)", 2); curve(15); c.stroke(); line(c, "#fff", s * 0.014); curve(x); c.stroke();
      // ঢালের দাগ: চূড়ায় সমতল
      const e = 0.01, sl = Math.atan2(-(Y(x + e) - Y(x - e)), X(x + e) - X(x - e)), r = s * 0.2; line(c, "#c3a6ff", s * 0.016); c.lineCap = "round"; seg(c, px - Math.cos(sl) * r, py + Math.sin(sl) * r, px + Math.cos(sl) * r, py - Math.sin(sl) * r); knob(c, px, py, s * 0.043, t, hot || held); if (mini()) return;
      left(c, "কতটা ধরে", gx, gy - gh - Math.max(s * 0.05, 11), s * 0.058, "#fff"); label(c, "কতটা কাটলে (x)", gx + gw / 2, gy + Math.max(s * 0.075, 15), s * 0.055, "#fff");
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile(makeBox, (t) => ({ x: 5 - 3.6 * Math.cos(t * 0.7), w: 30, h: 30, set: no }), 1.3, 0.05);
