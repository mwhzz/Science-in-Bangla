import { ball, dot, glow, gridBack, line, poly, put, ring, rnd, seg, starsBack, zoom, type C, type Stage } from "../draw";
import { bn } from "../format";
import { box, clamp, label, left, mini, near, no, tile, type Sim } from "./sim";

/** ধাপ: সমান বেগ, বদলানো বেগ, ঠিক এই মুহূর্তের ত্বরণ */
export type Step = "flat" | "far" | "rate";
export type RocketP = { t: number; run: boolean; step: Step; n: number; tell: (t: number) => void; hold: () => void; end: () => void };

// ---- হিসাব ----
// রকেট: জ্বালানি সমান হারে পোড়ে, ঠেলা সমান, তাই ভর যত কমে ত্বরণ তত বাড়ে (সিওলকোভস্কির সমীকরণ)।
// বাতাসের বাধা নেই, g ধ্রুব, রকেট সোজা ওপরে যাচ্ছে। প্রথম ধাপে শুধু সমান বেগ।
/** ইঞ্জিন চলে এত সেকেন্ড */
export const END = 120;
export const V0 = 850;
const U = 2650, G = 9.81, BURN = 0.75 / END;
/** শুরুর ভরের কত ভাগ বাকি */
const mass = (t: number) => 1 - BURN * t;
export const speed = (k: Step, t: number) => (k === "flat" ? V0 : -U * Math.log(mass(t)) - G * t);
export const pull = (t: number) => (U * BURN) / mass(t) - G;
/** দূরত্ব, মিটার: বেগের ঠিক যোগজ */
export const far = (k: Step, t: number) => { if (k === "flat") return V0 * t; const m = mass(t); return U * (t + (m / BURN) * Math.log(m)) - (G * t * t) / 2; };
/** পুরো সময়কে n টুকরো করে প্রতি টুকরোয় শেষের বেগ × সময়, তারপর যোগ */
export const cuts = (t: number, n: number) => { const w = END / n, all: [number, number][] = []; for (let i = 0; i < n && i * w < t - 1e-9; i++) all.push([i * w, Math.min(t, (i + 1) * w)]); return all; };
export const sum = (k: Step, t: number, n: number) => cuts(t, n).reduce((a, [x, y]) => a + speed(k, y) * (y - x), 0);

const TRUE = "#7fd4ff", GUESS = "#c3a6ff", TOP = 2600;

/** রকেট: (x, y) হলো নিচের প্রান্ত, L লম্বা */
function ship(c: C, x: number, y: number, L: number, fuel: number, fire: number, t: number) {
  const w = L * 0.17, B = y - L * 0.1;
  if (fire > 0) {
    const h = L * (0.42 + 0.07 * Math.sin(t * 31) + 0.05 * Math.sin(t * 47)) * fire; put(c, glow("150 205 255"), x, y + h * 0.4, L * 0.55, 0.85 * fire);
    for (const [k, col] of [[1, "rgb(120 190 255 / .75)"], [0.62, "#e8f5ff"]] as const) { c.fillStyle = col; c.beginPath(); c.moveTo(x - w * 0.62 * k, y); c.quadraticCurveTo(x - w * 0.5 * k, y + h * 0.5 * k, x, y + h * k); c.quadraticCurveTo(x + w * 0.5 * k, y + h * 0.5 * k, x + w * 0.62 * k, y); c.fill(); }
  }
  c.fillStyle = "#2a58c8"; for (const d of [-1, 1]) { poly(c, [[x + d * w * 0.8, B - L * 0.2], [x + d * w * 2, B + L * 0.07], [x + d * w * 0.8, B]]); c.fill(); }
  c.fillStyle = "#16307c"; poly(c, [[x - w * 0.45, B], [x + w * 0.45, B], [x + w * 0.7, y], [x - w * 0.7, y]]); c.fill();
  const hull = () => { c.beginPath(); c.moveTo(x - w, B); c.lineTo(x - w, y - L * 0.68); c.quadraticCurveTo(x - w * 0.9, y - L * 0.9, x, y - L); c.quadraticCurveTo(x + w * 0.9, y - L * 0.9, x + w, y - L * 0.68); c.lineTo(x + w, B); c.closePath(); };
  const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, "#fff"); g.addColorStop(0.5, "#dcebff"); g.addColorStop(1, "#7d9fdd"); c.fillStyle = g; hull(); c.fill();
  c.save(); hull(); c.clip(); c.fillStyle = "#3f7bf0"; c.fillRect(x - w, y - L, w * 2, L * 0.17); c.restore();
  dot(c, x, y - L * 0.72, w * 0.42, "#16307c"); dot(c, x, y - L * 0.72, w * 0.27, "#a8dcff");
  // জ্বালানির ট্যাংক, ভেতরটা দেখা যায়
  const th = L * 0.42, ty = B - L * 0.05 - th, tw = w * 1.1; c.fillStyle = "#16307c"; box(c, x - tw / 2, ty, tw, th, tw * 0.3); c.fill(); c.save(); box(c, x - tw / 2, ty, tw, th, tw * 0.3); c.clip(); c.fillStyle = "#59b4ff"; c.fillRect(x - tw / 2, ty + th * (1 - fuel), tw, th * fuel); c.restore();
}

export function makeRocket(): Sim<RocketP> {
  let q = -1, held = false, hot = false, sent = -1, low = -1;
  // low: নিচে তুলনার দাগ থাকলে ১, না থাকলে ছবিটাই নিচ পর্যন্ত নামে। পাশে লম্বা প্যানেল থাকলে ছবি ওপর-নিচে ছড়ায়
  const vs = (f: Stage) => f.s * (!mini() && f.y > f.h * 0.35 ? clamp((f.h / 2 - 34) / f.s, 1, 1.4) : 1);
  const base = (f: Stage) => (mini() ? f.y + f.s * 0.34 : f.y + vs(f) * (0.78 - 0.4 * low));
  const area = (f: Stage) => (mini() ? { gx: f.x - f.s * 0.13, gw: f.s * 0.88, gy: base(f), gh: f.s * 1.05 } : { gx: f.x - f.s * 0.24, gw: f.s * 1.2, gy: base(f), gh: base(f) - f.y + vs(f) * 0.74 });
  const spot = (f: Stage, p: RocketP): [number, number] => { const { gx, gw, gy, gh } = area(f); return [gx + (gw * q) / END, gy - (gh * speed(p.step, q)) / TOP]; };
  const over = (x: number, y: number, f: Stage, p: RocketP) => { const [a, b] = spot(f, p); return Math.hypot(x - a, y - b) < Math.max(f.s * 0.11, 24); };
  return {
    over: (x, y, f, p) => { hot = over(x, y, f, p); return hot ? "grab" : ""; },
    grab: (x, y, f, p) => { if (!over(x, y, f, p)) return false; held = true; p.hold(); return true; },
    drag: (x, _y, f, p) => { const { gx, gw } = area(f); q = Math.round(clamp((x - gx) / gw) * END); sent = q; p.tell(q); },
    drop: () => { held = false; },
    draw(c, f, t, dt, p) {
      const { s } = f, k = p.step, want = k === "far" ? 1 : 0; if (q < 0 || mini()) q = p.t; low = low < 0 || dt === 0 ? want : near(low, want, dt, 8);
      if (p.run && !held) {
        if (Math.abs(p.t - q) > 4) q = p.t;
        if (q < END) { q = Math.min(END, q + dt * 16); if (Math.floor(q) !== sent) { sent = Math.floor(q); p.tell(sent); } if (q >= END) p.end(); }
      } else if (!held) q = Math.abs(p.t - q) < 0.05 ? p.t : near(q, p.t, dt, 10);
      const up = clamp(far(k, q) / 1e5, 0, 1.03), fire = q > 0 && q < END ? 1 : 0, soft = "rgb(226 240 255 / .92)";

      // আকাশ: যত ওপরে, তত অন্ধকার আর তত তারা
      c.fillStyle = `rgb(3 8 34 / ${(0.42 * up).toFixed(3)})`; c.fillRect(0, 0, f.w, f.h); gridBack(c, f); if (up > 0.02) { c.globalAlpha = Math.min(1, up); starsBack(c, f, t, 80); c.globalAlpha = 1; }

      // বাঁয়ে: মাটি থেকে মহাকাশ, মাঝে রকেট
      const { gx, gw, gy, gh } = area(f), rx = f.x - s * (mini() ? 0.52 : 0.78), L = s * (mini() ? 0.32 : 0.36), y0 = gy, H = mini() ? s * 0.98 : gh - s * 0.16, ry = y0 - H * up, half = s * (mini() ? 0.2 : 0.25);
      line(c, "rgb(127 212 255 / .7)", 1.6); c.setLineDash([4, 6]); seg(c, rx - half, y0 - H, rx + half, y0 - H); c.setLineDash([]); line(c, "rgb(226 240 255 / .85)", 2.4); c.lineCap = "round"; seg(c, rx - half, y0, rx + half, y0);
      for (let i = 0; i < 16; i++) { const a = rnd(i, 7.7), yy = ry + s * 0.1 + (((i / 16 + t * 0.5) % 1) * s * 0.42); if (fire && yy < y0 - 2) put(c, glow("190 215 255"), rx + (a - 0.5) * s * 0.07, yy, s * (0.03 + 0.05 * ((yy - ry) / s)), 0.42 * (1 - (yy - ry - s * 0.1) / (s * 0.42))); }
      ship(c, rx, ry, L, k === "flat" ? 1 : 1 - q / END, fire, t);

      // ডানে: বেগ আর সময়ের গ্রাফ
      const X = (a: number) => gx + (gw * a) / END, Y = (v: number) => gy - (gh * v) / TOP, [px, py] = spot(f, p);
      const trace = (a: number, b: number) => { const m = Math.max(1, Math.ceil((b - a) / 2)); for (let i = 0; i <= m; i++) c.lineTo(X(a + ((b - a) * i) / m), Y(speed(k, a + ((b - a) * i) / m))); };
      if (k !== "rate") {
        const all = k === "flat" ? [] : cuts(q, p.n); c.fillStyle = "rgb(195 166 255 / .5)"; for (const [a, b] of all) c.fillRect(X(a), Y(speed(k, b)), X(b) - X(a), gy - Y(speed(k, b)));
        // রেখার নিচের আসল জায়গাটুকু নীল, তাই বাড়তি অংশ বেগুনি হয়ে চোখে পড়ে
        const g = c.createLinearGradient(0, gy - gh, 0, gy); g.addColorStop(0, "#5fb0ff"); g.addColorStop(1, "#2a62d8"); c.fillStyle = g; c.beginPath(); c.moveTo(X(0), gy); trace(0, q); c.lineTo(px, gy); c.fill();
        line(c, `rgb(235 243 255 / ${p.n > 40 ? 0.35 : 0.7})`, p.n > 40 ? 0.8 : 1.3); for (const [a, b] of all) c.strokeRect(X(a), Y(speed(k, b)), X(b) - X(a), gy - Y(speed(k, b)));
      }
      line(c, "rgb(226 240 255 / .6)", 1.5); seg(c, gx, gy - gh, gx, gy); seg(c, gx, gy, gx + gw, gy);
      c.lineJoin = "round"; line(c, "rgb(226 240 255 / .4)", 2); c.beginPath(); trace(0, END); c.stroke(); line(c, "#fff", s * 0.014); c.beginPath(); trace(0, q); c.stroke();
      // স্পর্শক: রেখাটা ঠিক এই বিন্দুতে যতটা খাড়া
      if (k === "rate") { const a = Math.atan2((pull(q) * gh) / TOP, gw / END), r = s * 0.42; c.save(); c.beginPath(); c.rect(gx, 0, gw + s * 0.2, gy); c.clip(); put(c, glow("150 215 255"), px, py, s * 0.3, 0.5); line(c, TRUE, s * 0.02); seg(c, px - Math.cos(a) * r, py + Math.sin(a) * r, px + Math.cos(a) * r, py - Math.sin(a) * r); c.restore(); }
      // হাতল
      const r = s * 0.045; put(c, glow("150 215 255"), px, py, r * (hot || held ? 4.4 : 3.3), 0.9); put(c, ball("#ffffff", "#8cc8ff", "#1c4fc0"), px, py, r); if (zoom === 1) { const u = 0.5 + 0.5 * Math.sin(t * 4); line(c, `rgb(255 255 255 / ${hot || held ? 0.95 : 0.25 + 0.4 * u})`, 2); ring(c, px, py, r * (1.45 + (held ? 0 : u * 0.25))); }

      if (mini()) return;
      // রকেট কাছে এলে "মহাকাশ" লেখাটা তার মাথার ওপরে সরে যায়
      label(c, "মহাকাশ", rx, Math.min(y0 - H - Math.max(s * 0.06, 12), ry - L - Math.max(s * 0.07, 13)), s * 0.056, TRUE);
      const under = gy + Math.max(s * 0.075, 15); if (!fire || up > 0.17) label(c, "মাটি", rx, under, s * 0.056, soft); left(c, "বেগ", gx, gy - gh - Math.max(s * 0.06, 12), s * 0.06, "#fff"); label(c, "সময়", gx + gw / 2, under, s * 0.06, "#fff"); label(c, "০", gx, under, s * 0.05, soft); label(c, `${bn(END)} সে.`, gx + gw - s * 0.06, under, s * 0.05, soft);
      if (low < 0.02) return;
      // শুধু দ্বিতীয় ধাপে: যোগফল আর আসল দূরত্ব পাশাপাশি। রং গ্রাফের সঙ্গে মেলানো, সংখ্যা প্যানেলের সঙ্গে
      c.globalAlpha = low; const T = Math.abs(p.t - q) < 1.5 ? p.t : q, a = far("far", T), b = sum("far", T, p.n);
      ([["যোগফল", b], ["আসল", a]] as const).forEach(([name, val], i) => {
        const yy = f.y + vs(f) * 0.6 + s * i * 0.2, bx = f.x - s * 0.7, bw = s * 1.26, bh = s * 0.125, u = bw / 3.1e5; c.fillStyle = "rgb(3 14 48 / .62)"; box(c, bx, yy, bw, bh, bh * 0.32); c.fill();
        c.save(); box(c, bx, yy, bw, bh, bh * 0.32); c.clip(); for (const [from, to, hi, dark] of [[0, a, TRUE, "#1f62d8"], [a, val, GUESS, "#6a45c9"]] as const) { if (to <= from) continue; const g = c.createLinearGradient(0, yy, 0, yy + bh); g.addColorStop(0, "#fff"); g.addColorStop(0.42, hi); g.addColorStop(1, dark); c.fillStyle = g; c.fillRect(bx + u * from, yy, u * (to - from), bh); } c.restore();
        line(c, "rgb(226 240 255 / .75)", 1.6); box(c, bx, yy, bw, bh, bh * 0.32); c.stroke(); label(c, name, bx - s * 0.17, yy + bh / 2, s * 0.06, "#fff"); label(c, `${bn(Math.round(val / 1000))} কিমি`, bx + bw + s * 0.2, yy + bh / 2, s * 0.062, "#fff");
      });
      c.globalAlpha = 1;
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile<RocketP>(makeRocket, (t) => ({ t: Math.min(120, (t * 15) % 150), run: false, step: "far", n: 12, tell: no, hold: no, end: no }), 1.32, 0.17);
