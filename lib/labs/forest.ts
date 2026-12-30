import { ball, dot, glow, line, motesBack, put, rnd, seg, TAU, type C } from "../draw";
import { bn } from "../format";
import { box, mini, clamp, near, label, no, tile, type Sim } from "./sim";

/** বনের সরল মডেল (লটকা-ভোলটেরা, তিন ধাপের খাদ্যশৃঙ্খল)। g: ঘাস ০-১, d: হরিণ, k: বাঘ, dry: খরার বাকি সময় (বছর) */
export type Wood = { g: number; d: number; k: number; dry: number };
export const CALM: Wood = { g: 0.6, d: 24, k: 6, dry: 0 };
export function grow(w: Wood, dt: number): Wood {
  const n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n; let { g, d, k, dry } = w;
  for (let i = 0; i < n; i++) {
    const r = dry > 0 ? 0.12 : 1, dg = g * (r * (1 - g) - 0.01667 * d), dd = d * (0.6667 * g - 0.1 - 0.05 * k), dk = k * (0.00625 * d - 0.15);
    g = Math.min(1, Math.max(0.01, g + dg * h)); d += dd * h; k += dk * h; dry = Math.max(0, dry - h); if (d < 0.8) d = 0; if (k < 0.5) k = 0;
  }
  return { g, d, k, dry };
}

export type ForestP = { poke: { id: number; g?: number; d?: number; k?: number; dry?: number; reset?: boolean }; run: boolean; tell: (w: Wood, year: number) => void };
const SPEED = 1.15, SPAN = 32;

function deer(c: C, x: number, y: number, u: number, dir: number, t: number, a: number) {
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(dir * u, u); c.lineCap = "round"; const w = Math.sin(t * 5) * 0.07;
  c.fillStyle = "rgb(0 20 10 / .35)"; c.beginPath(); c.ellipse(0, 0.02, 0.42, 0.07, 0, 0, TAU); c.fill(); line(c, "#a86a35", 0.055); for (const [q, z] of [[-0.24, w], [-0.16, -w], [0.17, w], [0.25, -w]]) seg(c, q, -0.36, q + z, 0);
  const g = c.createLinearGradient(0, -0.62, 0, -0.26); g.addColorStop(0, "#e9ad6c"); g.addColorStop(1, "#b87238"); c.fillStyle = g; c.beginPath(); c.ellipse(0, -0.44, 0.35, 0.165, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(0.18, -0.52); c.lineTo(0.38, -0.86); c.lineTo(0.5, -0.8); c.lineTo(0.34, -0.38); c.fill(); c.beginPath(); c.ellipse(0.5, -0.86, 0.13, 0.07, 0.25, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0.36, -0.94, 0.09, 0.035, -0.7, 0, TAU); c.fill();
  c.fillStyle = "#fff3dc"; c.beginPath(); c.ellipse(-0.35, -0.47, 0.05, 0.075, 0, 0, TAU); c.fill(); for (const [q, z] of [[-0.18, -0.51], [-0.06, -0.47], [0.05, -0.53], [0.15, -0.46], [-0.12, -0.41]]) dot(c, q, z, 0.024, "#fff3dc");
  line(c, "#8a5a2c", 0.028); c.beginPath(); c.moveTo(0.42, -0.93); c.quadraticCurveTo(0.34, -1.1, 0.44, -1.24); c.moveTo(0.38, -1.06); c.lineTo(0.28, -1.13); c.moveTo(0.46, -0.93); c.quadraticCurveTo(0.5, -1.08, 0.62, -1.18); c.stroke(); dot(c, 0.51, -0.88, 0.018, "#1c0d04"); c.restore();
}
function tiger(c: C, x: number, y: number, u: number, dir: number, t: number, a: number) {
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(dir * u, u); c.lineCap = "round"; const w = Math.sin(t * 4) * 0.08;
  c.fillStyle = "rgb(0 20 10 / .4)"; c.beginPath(); c.ellipse(0, 0.02, 0.6, 0.08, 0, 0, TAU); c.fill(); line(c, "#f08a24", 0.07); c.beginPath(); c.moveTo(-0.46, -0.42); c.bezierCurveTo(-0.76, -0.44, -0.72, -0.74, -0.86, -0.72 + 0.06 * Math.sin(t * 2)); c.stroke(); line(c, "#e27a18", 0.12); for (const [q, z] of [[-0.36, w], [-0.24, -w], [0.24, w], [0.36, -w]]) seg(c, q, -0.32, q + z, -0.04);
  const g = c.createLinearGradient(0, -0.62, 0, -0.2); g.addColorStop(0, "#ffab3f"); g.addColorStop(0.7, "#f07d16"); g.addColorStop(1, "#fff0d9"); c.fillStyle = g; c.beginPath(); c.ellipse(0, -0.41, 0.52, 0.19, 0, 0, TAU); c.fill(); dot(c, 0.55, -0.54, 0.185, "#ff9c30"); dot(c, 0.44, -0.7, 0.06, "#f08a24"); dot(c, 0.64, -0.7, 0.06, "#f08a24"); c.fillStyle = "#fff3e0"; c.beginPath(); c.ellipse(0.6, -0.48, 0.1, 0.075, 0, 0, TAU); c.fill();
  line(c, "#2a1206", 0.036); for (let i = 0; i < 6; i++) { const q = -0.38 + i * 0.13; c.beginPath(); c.moveTo(q, -0.57 + Math.abs(i - 2.5) * 0.02); c.quadraticCurveTo(q + 0.035, -0.46, q - 0.01, -0.36); c.stroke(); } seg(c, 0.5, -0.7, 0.51, -0.63); seg(c, 0.57, -0.72, 0.57, -0.64); dot(c, 0.52, -0.56, 0.022, "#1a0a02"); dot(c, 0.63, -0.56, 0.022, "#1a0a02"); dot(c, 0.61, -0.49, 0.024, "#5a2410"); c.restore();
}

/** প্রাণীদের হাঁটার ৮টা ভঙ্গি একবারই এঁকে রাখা, পরে শুধু বসানো হয়: ৬০টা হরিণেও ফোন যেন না আটকায় */
const film = new Map<string, HTMLCanvasElement>();
function walk(c: C, art: typeof deer, x: number, y: number, u: number, dir: number, t: number, a: number) {
  const rate = art === deer ? 5 : 4, n = Math.floor(((((t * rate) / TAU) % 1) + 1) % 1 * 8), key = `${art === deer ? "d" : "t"}${n}`, U = 150;
  let el = film.get(key); if (!el) { el = document.createElement("canvas"); el.width = U * 2.2; el.height = U * 1.5; art(el.getContext("2d")!, U * 1.15, U * 1.36, U, 1, (n / 8) * (TAU / rate), 1); film.set(key, el); }
  const k = u / U; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(dir * k, k); c.drawImage(el, -U * 1.15, -U * 1.36); c.restore();
}

export function makeForest(): Sim<ForestP> {
  let w: Wood = { ...CALM }, id = -1, year = 0, told = 0, note = 9, clock = 0; let past: [number, Wood][] = []; const show = { g: 0.6, d: 24, k: 6, dry: 0 };
  /** শান্ত বনের আগের কয়েক বছর, যাতে গ্রাফ খালি না লাগে */
  const flat = (): [number, Wood][] => Array.from({ length: 41 }, (_, i) => [year - (1 - i / 40) * SPAN, { ...w }]);
  return {
    draw(c, f, t, dt, p) {
      const { s } = f; if (p.run) clock += dt;
      if (id < 0) { id = p.poke.id; past = flat(); }
      if (id !== p.poke.id) { id = p.poke.id; const q = p.poke; note = 0; if (q.reset) { w = { ...CALM }; year = 0; past = flat(); } else w = { g: clamp(w.g + (q.g ?? 0), 0.02, 1), d: clamp(w.d + (q.d ?? 0), 0, 90), k: q.k === -99 ? 0 : clamp(w.k + (q.k ?? 0), 0, 16), dry: q.dry ?? w.dry }; told = 0; }
      if (p.run && dt) { year += dt * SPEED; w = grow(w, dt * SPEED); if (!past.length || year - past[past.length - 1][0] > 0.16) past.push([year, { ...w }]); while (past[0][0] < year - SPAN) past.shift(); told -= dt; if (told <= 0) { told = 0.3; p.tell({ ...w }, year); } } note += dt;
      show.g = near(show.g, w.g, dt, 5); show.d = near(show.d, w.d, dt, 5); show.k = near(show.k, w.k, dt, 5); show.dry = near(show.dry, w.dry > 0 ? 1 : 0, dt, 2);
      const hz = f.y - s * 0.4, low = f.y + s * 0.5, lush = show.g;

      // আকাশ, পাহাড়, দূরের বন
      motesBack(c, f, t); put(c, glow("255 246 190"), f.x + s * 0.66, f.y - s * 0.72, s * (0.8 + 0.5 * show.dry), 0.7); put(c, show.dry > 0.5 ? ball("#fff3d0", "#ffb04a", "#e0701c") : ball("#fffde8", "#fff0a8", "#e6c550"), f.x + s * 0.66, f.y - s * 0.72, s * 0.1);
      const wide = Math.ceil(f.w / (s * 0.12)); for (let row = 0; row < 2; row++) { c.fillStyle = row ? "#0a4a2c" : "#0c3a28"; c.beginPath(); for (let i = 0; i <= wide; i++) { const x = (i + 0.5 * row) * s * 0.12, r = s * (0.09 + 0.07 * rnd(i + row * 50, 3.7)), y = hz + s * (row ? 0.0 : -0.05); c.moveTo(x + r, y); c.arc(x, y - r * 0.3, r, 0, TAU); } c.fill(); }
      const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(" ")})`; const gr = c.createLinearGradient(0, hz, 0, f.h); gr.addColorStop(0, mix([112, 94, 44], [32, 120, 62], clamp(lush * 1.5))); gr.addColorStop(0.55, mix([82, 60, 26], [14, 76, 40], clamp(lush * 1.5))); gr.addColorStop(1, "#04180e"); c.fillStyle = gr; c.fillRect(0, hz, f.w, f.h - hz);
      // ঘাস: কমলে খাটো আর হলদে হয়
      // একই সারির ঘাস একসঙ্গে টানা হয়, তাই কয়েকশো গোছাতেও আঁকার কাজ থাকে মাত্র কয়েক ডজন
      const n = Math.min(460, Math.round((f.w / s) * 120)), ROWS = 14, at = (v: number) => hz + (f.h - hz) * v ** 0.9 * 0.86, dryCol = [206, 178, 92], tone = clamp(lush * 1.7 - 0.1);
      const sward = (row: number) => { for (let j = 0; j < 2; j++) { line(c, mix(dryCol, j ? [142, 232, 130] : [70, 200, 106], tone), 1.1 + (0.35 + ((row + 0.5) / ROWS) * 1.1) * 0.7); c.beginPath(); for (let i = Math.floor((n * row) / ROWS); i < (n * (row + 1)) / ROWS; i++) { if ((i % 3 === 0) !== !!j || rnd(i, 5.3) >= 0.25 + lush * 1.1) continue; const v = (i + 0.5) / n, y = at(v), x = rnd(i, 12.98) * f.w, h = s * 0.075 * (0.35 + v * 1.1) * (0.35 + lush * 0.95) * (0.7 + 0.6 * rnd(i, 8.1)), b = Math.sin(t * 1.3 + x * 0.013) * h * 0.18; for (const q of [-0.3, 0, 0.32]) { c.moveTo(x, y); c.quadraticCurveTo(x + q * h * 0.4, y - h * 0.6, x + q * h + b, y - h); } } c.stroke(); } };
      c.lineCap = "round";
      // প্রাণী, দূর থেকে কাছে
      type Beast = { y: number; go: () => void }; const zoo: Beast[] = [], half = Math.min(f.w / 2 / s - 0.2, 0.9), roam = (i: number, seed: number, max: number, u: number, art: typeof deer) => { const a = clamp(max - i); if (!a) return; const v = 0.12 + 0.84 * ((i * 0.755 + seed * 0.21) % 1), q = clock * (0.05 + 0.05 * rnd(i, seed + 1)) + i * 2.1, x = f.x + (Math.sin(q) * 0.3 + ((i * 0.618 + seed * 0.37) % 1) * 1.4 - 0.7) * half * s, y = hz + s * 0.05 + (low - hz) * v; zoo.push({ y, go: () => walk(c, art, x, y, s * u * (0.55 + 0.6 * v), Math.cos(q) > 0 ? 1 : -1, clock + i, a) }); };
      for (let i = 0; i < Math.min(64, Math.ceil(show.d)); i++) roam(i, 4.3, show.d, 0.17, deer); for (let i = 0; i < Math.min(16, Math.ceil(show.k)); i++) roam(i, 9.1, show.k, 0.245, tiger); zoo.sort((a, b) => a.y - b.y);
      let k = 0; for (let row = 0; row < ROWS; row++) { const y = at((row + 0.5) / ROWS); while (k < zoo.length && zoo[k].y < y) zoo[k++].go(); sward(row); } while (k < zoo.length) zoo[k++].go();
      if (show.dry > 0.02) { c.fillStyle = `rgb(255 150 40 / ${0.13 * show.dry})`; c.fillRect(0, 0, f.w, f.h); }

      if (mini()) return;
      // তিনজনের সংখ্যা সময়ের সঙ্গে
      const gx = f.x - s, gw = s * 2, gy = f.y + s * 0.56, gh = s * 0.41; c.fillStyle = "rgb(0 20 12 / .86)"; box(c, gx, gy, gw, gh, s * 0.06); c.fill(); line(c, "rgb(210 255 224 / .28)", 1); c.stroke();
      const top = gy + gh * 0.3, tall = gh * 0.62, X = (q: number) => gx + gw * (1 - (year - q) / SPAN), rows: [string, string, (q: Wood) => number, string][] = [["ঘাস", "#7dea8b", (q) => q.g, `${bn(Math.round(w.g * 100))}%`], ["হরিণ", "#ffd596", (q) => q.d / 70, bn(Math.round(w.d))], ["বাঘ", "#ff8a3c", (q) => q.k / 14, bn(Math.round(w.k))]];
      c.save(); box(c, gx, gy, gw, gh, s * 0.06); c.clip(); c.lineJoin = "round"; for (const [, col, v] of rows) { line(c, col, Math.max(2, s * 0.01)); c.beginPath(); past.forEach(([m, q], i) => { const y = top + tall * (1 - Math.min(1, v(q))); if (i) c.lineTo(X(m), y); else c.moveTo(X(m), y); }); c.stroke(); } c.restore();
      rows.forEach(([name, col, , v], i) => { const x = f.x + (i - 1) * s * 0.62; dot(c, x - s * 0.19, gy + gh * 0.14, s * 0.02, col); label(c, `${name} ${v}`, x, gy + gh * 0.145, s * 0.062, "#fff"); });
      if (p.poke.id && note < 2.4) { const q = p.poke, m = q.reset ? "নতুন বন" : q.dry ? "খরা নামল" : q.k === -99 ? "সব বাঘ সরানো হলো" : q.k ? `+${bn(q.k)} বাঘ` : q.d ? `+${bn(q.d)} হরিণ` : ""; c.save(); c.globalAlpha = clamp(2.4 - note); label(c, m, f.x, f.y - s * (0.74 + 0.05 * Math.min(1, note)), s * 0.12, "#fff"); c.restore(); }
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile(makeForest, () => ({ poke: { id: 0 }, run: true, tell: no }), 1.35, 0);
