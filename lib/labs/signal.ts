import { dot, glow, gridBack, line, mod, poly, put, rnd, seg, TAU, type Stage } from "../draw";
import type { Mix } from "./fourier";
import { clamp, knob, label, mini, tall, tile, type Sim } from "./sim";

export type Job = "sample" | "level" | "smooth";
/** at: ধাপ ভেদে সেকেন্ডে কয়বার মাপা, কত বিট, বা পাশাপাশি কয়টার গড় */
export type SignalP = { step: Job; at: number; f: number; noise: number; run: boolean };
export const RATES = [7, 4, 9, 5], FAST = 24, BITS = 8, WIDE = 29, DOTS = 60;

/** সেকেন্ডে f বার কাঁপা ঢেউ n বার মাপলে যে ঢেউ দেখা যায়। ঋণাত্মক মানে উল্টো, ০ মানে সব মাপই ০ */
export const alias = (f: number, n: number) => ((2 * f) % n === 0 ? 0 : f - n * Math.round(f / n));
/** b বিটে ২^b টা ধাপ: মানটা যে ধাপে পড়ে তার মাঝখান */
export const level = (v: number, b: number) => { const n = 2 ** b; return ((clamp(Math.floor(((v + 1) / 2) * n), 0, n - 1) + 0.5) / n) * 2 - 1; };
export const pure = (q: number) => 0.75 * Math.sin(2 * TAU * q);
const TRUE = Array.from({ length: DOTS }, (_, i) => pure(i / DOTS));
/** গোলমাল মেশানো তিন সেট মাপ। গোলমালের গড় ০ রাখা */
export const MESSY = [12.9898, 39.346, 73.156].map((k) => { const n = TRUE.map((_, i) => rnd(i, k) - 0.5), m = n.reduce((a, b) => a + b) / DOTS; return TRUE.map((v, i) => v + 1.05 * (n[i] - m)); });
/** প্রতিটা মাপের জায়গায় দুপাশ মিলিয়ে m টা মাপের গড় (কনভোলিউশন)। শেষের পরে আবার শুরু থেকে ধরা */
export const smooth = (x: number[], m: number) => { const r = (m - 1) / 2; return x.map((_, i) => { let all = 0; for (let k = -r; k <= r; k++) all += x[mod(i + k, x.length)]; return all / m; }); };
const size = (x: number[]) => Math.sqrt(x.reduce((a, v) => a + v * v, 0) / x.length);
/** আসল ঢেউ থেকে কত দূরে: মোট ভুল, আর তার মধ্যে ঢেউ মুছে যাওয়ার ভাগ */
export const wrong = (noise: number, m: number) => { const flat = smooth(TRUE, m); return { all: size(smooth(MESSY[noise], m).map((v, i) => v - TRUE[i])) / size(TRUE), lost: size(flat.map((v, i) => v - TRUE[i])) / size(TRUE) }; };
/** কানে শোনার জন্য এক চক্করের মাপ থেকে কোন কম্পাঙ্ক কত জোরে */
const recipe = (x: number[], top: number): Mix => Array.from({ length: top }, (_, i) => { const k = i + 1; let a = 0, b = 0; x.forEach((v, n) => { a += v * Math.cos((TAU * k * n) / x.length); b += v * Math.sin((TAU * k * n) / x.length); }); return [k, (2 / x.length) * Math.hypot(a, b)] as const; });
export const heard = ({ step, at, f, noise }: Pick<SignalP, "step" | "at" | "f" | "noise">): Mix => {
  if (step === "sample") { const k = alias(f, at); return [[Math.abs(k) || 1, k ? 0.9 : 0]]; }
  if (step === "smooth") return recipe(smooth(MESSY[noise], at), DOTS / 2 - 1);
  return recipe(Array.from({ length: 1024 }, (_, i) => level(Math.sin((TAU * (i + 0.5)) / 1024), at)), 21).map(([k, b]) => [k * 2, b] as const);
};

const XC = "#7fd4ff", YC = "rgb(195 166 255 / .75)", INK = "rgb(8 22 62 / .94)", SOFT = "rgb(226 240 255 / .82)";
type P2 = [number, number];

export function makeSignal(): Sim<SignalP> {
  let head = 0.3, held = false, hot = false, wait = 0; const rail = (f: Stage) => f.y + tall(f) * 0.9, X = (f: Stage, q: number) => f.x + f.s * (2 * q - 1);
  const move = (x: number, f: Stage) => { head = clamp((x - f.x + f.s) / (2 * f.s), 0, 0.999); wait = 1.6; };
  const over = (x: number, y: number, f: Stage) => Math.abs(x - X(f, head)) < 26 && Math.abs(y - rail(f)) < 26;
  let key = "", out: number[] = [];
  return {
    over: (x, y, f) => { hot = over(x, y, f); return hot ? "grab" : ""; },
    grab: (x, y, f) => (held = over(x, y, f)),
    drag: (x, _, f) => move(x, f), drop: () => { held = false; },
    tap: (x, y, f) => { if (Math.abs(x - f.x) < f.s * 1.04 && Math.abs(y - f.y) < tall(f)) move(x, f); },
    draw(c, f, t, dt, p) {
      const { s } = f, v = tall(f), small = mini(), w = Math.max(2.2, s * (small ? 0.026 : 0.012)), A = v * (p.step === "smooth" ? 0.235 : 0.28), up = f.y - v * 0.44, down = f.y + v * 0.42, r = Math.max(2.4, s * (small ? 0.028 : 0.016));
      if (p.run && !held) { wait = Math.max(0, wait - dt); if (!wait) head = mod(head + dt * (p.step === "smooth" ? 0.11 : 0.16), 1); }
      gridBack(c, f); put(c, glow("80 150 255"), f.x, f.y, s * 1.3, 0.3); c.lineCap = "round"; c.lineJoin = "round";
      const wave = (y: number, g: (q: number) => number, m = 360) => poly(c, Array.from({ length: m + 1 }, (_, i): P2 => [X(f, i / m), y - A * g(i / m)]), false);
      const white = () => { line(c, INK, w * 2.3); c.stroke(); line(c, "#fff", w * 1.2); c.stroke(); }, ghost = () => { line(c, YC, Math.max(1.5, w * 0.7)); if (!small) c.setLineDash([5, 6]); c.stroke(); c.setLineDash([]); };
      const real = (q: number) => (p.step === "sample" ? Math.sin(TAU * p.f * q) : p.step === "level" ? Math.sin(2 * TAU * q) : pure(q));
      line(c, "rgb(226 240 255 / .24)", 1.2); seg(c, X(f, 0), up, X(f, 1), up); seg(c, X(f, 0), down, X(f, 1), down);
      let a = real(head), b = 0;

      if (p.step === "sample") {
        const k = alias(p.f, p.at), seen = (q: number) => Math.sin(TAU * k * q); b = seen(head);
        line(c, XC, w); wave(up, real); c.stroke(); wave(down, real); ghost();
        line(c, "rgb(127 212 255 / .55)", Math.max(1.4, w * 0.7)); for (let i = 0; i < p.at; i++) seg(c, X(f, i / p.at), down, X(f, i / p.at), down - A * real(i / p.at));
        wave(down, seen); white();
        for (let i = 0; i < p.at; i++) { const x = X(f, i / p.at), q = real(i / p.at), near = Math.max(0, 1 - mod(head - i / p.at, 1) * 9); for (const y of [up, down]) { if (near) put(c, glow("160 220 255"), x, y - A * q, r * 6, near); dot(c, x, y - A * q, r * 1.5, INK); dot(c, x, y - A * q, r, "#fff"); } }
      } else if (p.step === "level") {
        const n = 2 ** p.at, q = (x: number) => level(real(x), p.at); b = q(head);
        // মাঝখানগুলোই ধাপ। বেশি হলে দাগ এত ঘন যে আলাদা দেখা যায় না, তাই ফিকে
        line(c, `rgb(127 212 255 / ${n > 128 ? 0.06 : n > 64 ? 0.11 : n > 16 ? 0.2 : 0.36})`, 1); for (let i = 0; i < n; i++) { const y = A * (((i + 0.5) / n) * 2 - 1); seg(c, X(f, 0), up - y, X(f, 1), up - y); }
        line(c, XC, w); wave(up, real); c.stroke(); wave(down, real); ghost(); wave(down, q, 900); white();
      } else {
        const id = `${p.noise}/${p.at}`; if (id !== key) { key = id; out = smooth(MESSY[p.noise], p.at); } const x = MESSY[p.noise], i = Math.floor(head * DOTS), half = (p.at - 1) / 2; a = x[i]; b = out[i];
        // জানালা: যে মাপগুলোর গড় নেওয়া হচ্ছে
        const inside = (n: number) => { const d = mod(n - i, DOTS); return d <= half || d >= DOTS - half; }, l = X(f, 0), e = X(f, 1), from = X(f, (i - half - 0.5) / DOTS), to = X(f, (i + half + 0.5) / DOTS), H = A * 1.42;
        c.save(); c.beginPath(); c.rect(l - r * 2, up - H - 4, e - l + r * 4, 2 * H + 8); c.clip(); for (const go of [0, 2 * s, -2 * s]) { c.beginPath(); c.roundRect(from + go, up - H, to - from, 2 * H, s * 0.025); c.fillStyle = "rgb(127 212 255 / .15)"; c.fill(); line(c, "rgb(127 212 255 / .55)", 1.3); c.stroke(); } c.restore();
        line(c, "rgb(127 212 255 / .42)", Math.max(1.2, w * 0.6)); poly(c, x.map((q, n): P2 => [X(f, n / DOTS), up - A * q]), false); c.stroke();
        x.forEach((q, n) => dot(c, X(f, n / DOTS), up - A * q, inside(n) ? r * 1.05 : r * 0.72, inside(n) ? "#fff" : XC));
        wave(down, real); ghost(); poly(c, [...out, out[0]].map((q, n): P2 => [X(f, n / DOTS), down - A * q]), false); white();
      }
      if (small) return;
      const at = p.step === "smooth" ? Math.floor(head * DOTS) / DOTS : head, x = X(f, at), low = rail(f); line(c, "rgb(226 240 255 / .5)", 1.3); c.setLineDash([3, 5]); seg(c, x, p.step === "smooth" ? up + A * 1.42 : up - A * a, x, low); c.setLineDash([]);
      for (const [y, q, col] of [[up, a, XC], [down, b, "#fff"]] as const) { put(c, glow("160 220 255"), x, y - A * q, r * 5, 0.9); dot(c, x, y - A * q, r * 1.6, INK); dot(c, x, y - A * q, r * 1.15, col); }
      const [one, two] = p.step === "sample" ? ["আসল ঢেউ", "সাদা: কম্পিউটার যা দেখে, বেগুনি: আসল"] : p.step === "level" ? ["আসল ঢেউ আর ধাপগুলো", "সাদা: কম্পিউটার যা লেখে, বেগুনি: আসল"] : ["গোলমেলে মাপ", "সাদা: গড় নেওয়ার পরে, বেগুনি: আসল"];
      label(c, one, f.x, up - v * 0.4, s * 0.056, SOFT, INK); label(c, two, f.x, down - v * 0.375, s * 0.056, SOFT, INK);
      line(c, "rgb(226 240 255 / .4)", 1.5); seg(c, X(f, 0), low, X(f, 1), low); knob(c, x, low, s * 0.034, t, hot || held);
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile<SignalP>(makeSignal, (t) => ({ step: "sample", at: [6, 9, 11, 16][Math.floor(t / 1.8) % 4], f: 4, noise: 0, run: true }), 1.04, 0);
