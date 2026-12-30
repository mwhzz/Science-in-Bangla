import { dot, glow, gridBack, line, mod, poly, put, ring, seg, TAU, type Stage } from "../draw";
import { bn } from "../format";
import { clamp, knob, label, mini, near, tall, no, tile, type Sim } from "./sim";

export type Way = "join" | "split" | "sift";
export type Shape = "square" | "tri" | "saw";
/** সরল ঢেউয়ের তালিকা: [এক চক্করে কতবার কাঁপে, জোর] */
export type Mix = readonly (readonly [number, number])[];
export type FourierP = { step: Way; mix: Mix; shape: Shape; at: number; seen: number[]; run: boolean; set: (v: number) => void };
export const TERMS = 10, HIGH = 24, SPAN = 8;
/** আকারের ফুরিয়ার ধারা, প্রথম n টা পদ */
export const series = (shape: Shape, n: number): Mix => Array.from({ length: n }, (_, i) => {
  if (shape === "saw") return [i + 1, (2 / (Math.PI * (i + 1))) * (i % 2 ? -1 : 1)] as const;
  const k = 2 * i + 1; return [k, shape === "square" ? 4 / (Math.PI * k) : (8 / (Math.PI * k) ** 2) * (i % 2 ? -1 : 1)] as const;
});
export const goal = (shape: Shape, q: number) => (shape === "square" ? Math.sign(Math.sin(q)) : shape === "tri" ? (2 / Math.PI) * Math.asin(Math.sin(q)) : mod(q + Math.PI, TAU) / Math.PI - 1);
export const value = (mix: Mix, q: number) => mix.reduce((all, [k, b]) => all + b * Math.sin(k * q), 0);
/** আসল আকারের শক্তির কত ভাগ ধরা পড়ল (পার্সেভালের সূত্র) */
export const caught = (shape: Shape, n: number) => series(shape, n).reduce((all, [, b]) => all + (b * b) / 2, 0) / (shape === "square" ? 1 : 1 / 3);
export const HIDDEN: Mix[] = [[[2, 1], [5, 0.6]], [[1, 0.8], [4, 0.7]], [[3, 0.9], [7, 0.5]], [[2, 0.7], [3, 0.6], [6, 0.5]]];
/** সুর: নিচু তিনটা। তার ওপরে চিকন ঝিঁঝিঁ আওয়াজ */
export const TUNE: Mix = [[1, 0.9], [2, 0.45], [3, 0.3]], BUZZ: Mix = [[13, 0.2], [16, 0.26], [19, 0.24], [22, 0.18]], NOISY: Mix = [...TUNE, ...BUZZ];

const XC = "#7fd4ff", YC = "#c3a6ff", INK = "rgb(8 22 62 / .94)";
type P2 = [number, number];

export function makeFourier(): Sim<FourierP> {
  let phase = 0.6, held = false, hot = false, mark = 0, first = true; const bars: number[] = Array(HIGH + 1).fill(0);
  const count = (p: FourierP) => (p.step === "split" ? SPAN : p.step === "join" ? 2 * TERMS : HIGH);
  const cell = (f: Stage, p: FourierP) => (f.s * 2) / count(p), foot = (f: Stage) => f.y + tall(f) * 0.74;
  const bar = (f: Stage, p: FourierP, k: number) => f.x - f.s + cell(f, p) * (k - 0.5);
  /** হাতল যে ঘরে: জোড়ার ধাপে শেষ ঢেউটার ঘর, ছাঁকার ধাপে ঘরের ডান কিনারা */
  const spot = (p: FourierP) => (p.step === "join" ? (p.shape === "saw" ? p.at : 2 * p.at - 1) : p.step === "sift" ? p.at + 0.5 : p.at);
  const over = (x: number, y: number, f: Stage, p: FourierP) => Math.abs(x - bar(f, p, spot(p))) < Math.max(cell(f, p) * 0.7, 24) && Math.abs(y - foot(f)) < Math.max(f.s * 0.11, 24);
  const set = (x: number, f: Stage, p: FourierP) => { const k = (x - f.x + f.s) / cell(f, p) + 0.5, v = p.step === "join" ? clamp(Math.round(p.shape === "saw" ? k : (k + 1) / 2), 1, TERMS) : p.step === "sift" ? clamp(Math.round(k - 0.5), 1, HIGH) : clamp(Math.round(k), 1, SPAN); if (v !== p.at) p.set(v); };
  return {
    over: (x, y, f, p) => { hot = over(x, y, f, p); return hot ? "grab" : ""; },
    grab: (x, y, f, p) => (held = over(x, y, f, p)),
    drag: (x, _, f, p) => set(x, f, p), drop: () => { held = false; },
    tap: (x, y, f, p) => { if (Math.abs(x - f.x) < f.s * 1.04 && y > f.y + tall(f) * 0.08 && y < f.y + tall(f)) set(x, f, p); },
    draw(c, f, t, dt, p) {
      const { s } = f, v = tall(f), small = mini(), w = Math.max(2.4, s * (small ? 0.024 : 0.013)), join = p.step === "join", top = f.y - v * (small ? 0.3 : 0.42), n = count(p), cw = cell(f, p), low = foot(f), tallest = v * 0.5;
      if (p.run) phase += dt * 0.95; if (first) { mark = spot(p); }
      gridBack(c, f); put(c, glow("80 150 255"), f.x, top, s * 1.25, 0.34); c.lineCap = "round"; c.lineJoin = "round";
      const A = s * (join ? 0.23 : 0.27), from = f.x + s * (join ? 0.2 : -1), to = f.x + s * 1.02, turns = join ? 1.5 : 1, wave = (g: (q: number) => number, m = 260) => poly(c, Array.from({ length: m + 1 }, (_, i): P2 => { const q = i / m; return [from + (to - from) * q, top - A * g(join ? phase - q * TAU * turns : q * TAU * turns)]; }), false);
      line(c, "rgb(226 240 255 / .26)", 1.2); seg(c, from, top, to, top);

      if (join) {
        line(c, YC, Math.max(1.6, s * 0.008)); c.setLineDash([5, 5]); wave((q) => goal(p.shape, q)); c.stroke(); c.setLineDash([]);
        // চাকার মাথায় চাকা: সব ব্যাসার্ধ জুড়লে শেষ মাথার উচ্চতাই যোগফল
        let x = f.x - s * 0.45, y = top; put(c, glow("120 180 255"), x, y, s * 0.55, 0.3);
        for (const [k, b] of p.mix) { const r = Math.abs(b) * A, X = x + b * A * Math.cos(k * phase), Y = y - b * A * Math.sin(k * phase); if (r > 1) { line(c, `rgb(150 205 255 / ${k === 1 ? 0.55 : 0.4})`, 1.3); ring(c, x, y, r); } line(c, "#fff", Math.max(1.5, w * 0.7)); seg(c, x, y, X, Y); x = X; y = Y; }
        line(c, "rgb(226 240 255 / .6)", 1.4); c.setLineDash([3, 5]); seg(c, x, y, from, y); c.setLineDash([]); put(c, glow("160 220 255"), x, y, s * 0.09, 0.9); dot(c, x, y, s * 0.02, "#fff"); dot(c, from, y, s * 0.02, "#fff");
      }
      if (p.step === "sift") { line(c, "rgb(195 166 255 / .5)", 1.5); wave((q) => value(NOISY, q), 420); c.stroke(); }
      if (p.step === "split") { line(c, XC, w); wave((q) => 0.8 * Math.sin(p.at * q)); c.stroke(); }
      const kept = p.step === "sift" ? p.mix.filter(([k]) => k <= p.at) : p.mix; line(c, INK, w * 2.2); wave((q) => value(kept, q), 420); c.stroke(); line(c, "#fff", w * 1.15); c.stroke();
      if (!small) { const cap = join ? "চাকার যোগফল" : p.step === "split" ? "সাদা: মেশানো ঢেউ, নীল: তোমার ঢেউ" : "সাদা: ছাঁকার পরে"; label(c, cap, join ? (from + to) / 2 : f.x, top - (join ? s * 0.4 : s * 0.48), s * 0.056, "rgb(226 240 255 / .82)", INK); }

      // নিচে ঢেউয়ের রেসিপি: কোন কম্পাঙ্ক কত জোরে
      line(c, "rgb(226 240 255 / .5)", 1.5); seg(c, f.x - s, low, f.x + s, low);
      for (let k = 1; k <= HIGH; k++) {
        const b = Math.abs(p.mix.find((q) => q[0] === k)?.[1] ?? 0), shown = p.step === "split" && !p.seen.includes(k) ? 0 : b; bars[k] = first ? shown : near(bars[k], shown, dt, 9); if (k > n) continue;
        const x = bar(f, p, k), h = (bars[k] / 1.3) * tallest, W = cw * (p.step === "split" ? 0.5 : 0.62), cut = p.step === "sift" && k > p.at, now = p.step === "split" && k === p.at;
        if (now) { c.fillStyle = "rgb(127 212 255 / .14)"; c.beginPath(); c.roundRect(x - cw * 0.42, low - tallest * 0.95, cw * 0.84, tallest * 0.95, s * 0.03); c.fill(); }
        if (h > 0.6) { const g = c.createLinearGradient(0, low - h, 0, low); g.addColorStop(0, cut ? "rgb(195 166 255 / .4)" : now ? "#d9f3ff" : XC); g.addColorStop(1, cut ? "rgb(120 96 226 / .2)" : "#2f68e6"); c.fillStyle = g; c.beginPath(); c.roundRect(x - W / 2, low - h, W, h, [Math.min(W, h) * 0.3, Math.min(W, h) * 0.3, 0, 0]); c.fill(); }
        else if (p.step === "split" && p.seen.includes(k)) dot(c, x, low, s * 0.013, "rgb(226 240 255 / .6)");
        if (small) continue; if (p.step === "split") { if (!p.seen.includes(k)) label(c, "?", x, low - tallest * 0.16, s * 0.07, "rgb(226 240 255 / .5)"); }
        if (p.step === "split" || k === 1 || k % 5 === 0) label(c, bn(k), x, low + s * 0.135, s * 0.056, now ? XC : "rgb(226 240 255 / .74)");
      }
      first = false; if (small) return; mark = near(mark, spot(p), dt, 14); const mx = bar(f, p, mark);
      if (p.step === "sift") { line(c, "#fff", 2); c.setLineDash([5, 5]); seg(c, mx, low, mx, low - tallest); c.setLineDash([]); }
      knob(c, mx, low, s * 0.034, t, hot || held);
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile<FourierP>(makeFourier, (t) => { const at = 1 + (Math.floor(t / 1.6) % 6); return { step: "join", mix: series("square", at), shape: "square", at, seen: [], run: true, set: no }; }, 1.04, 0);
