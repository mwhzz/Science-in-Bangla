import { dot, glow, gridBack, line, put, rnd, seg, TAU, zoom, type C, type Stage } from "../draw";
import { bn } from "../format";
import { box, mini, clamp, near, label, no, tile, type Sim } from "./sim";

export type FractionP = { d: number; on: number[]; flip: (k: number) => void };
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** পুরো পিৎজাটা একবার এঁকে রাখা; পরে শুধু টুকরো করে কেটে বসানো হয়, তাই ছুরি টপিংয়ের মাঝ দিয়েও যায় */
let pizza: HTMLCanvasElement | null = null;
function bake() {
  if (pizza) return pizza;
  const N = 900, r = N / 2; pizza = document.createElement("canvas"); pizza.width = pizza.height = N; const c = pizza.getContext("2d")!; c.translate(r, r);
  const blob = (R: number, wob: number, n: number, seed: number) => { c.beginPath(); for (let i = 0; i <= 90; i++) { const q = (i / 90) * TAU, k = R + wob * Math.sin(q * n + seed) + wob * 0.6 * Math.sin(q * (n * 2 + 1) + seed * 2); if (i) c.lineTo(Math.cos(q) * k, Math.sin(q) * k); else c.moveTo(k, 0); } c.closePath(); };
  let g = c.createRadialGradient(0, 0, r * 0.8, 0, 0, r * 0.99); g.addColorStop(0, "#a85a1c"); g.addColorStop(0.3, "#e9a653"); g.addColorStop(0.62, "#f6c983"); g.addColorStop(0.88, "#cf8234"); g.addColorStop(1, "#8a4712"); c.fillStyle = g; blob(r * 0.975, 4, 11, 1); c.fill();
  for (let i = 0; i < 46; i++) { const q = rnd(i, 7.3) * TAU, k = r * (0.88 + 0.075 * rnd(i, 3.1)); c.fillStyle = `rgb(122 58 12 / ${0.1 + 0.24 * rnd(i, 5.7)})`; c.beginPath(); c.ellipse(Math.cos(q) * k, Math.sin(q) * k, 10 + 18 * rnd(i, 2.6), 5 + 6 * rnd(i, 8.4), q + Math.PI / 2, 0, TAU); c.fill(); }
  c.fillStyle = "#b52a10"; blob(r * 0.845, 6, 9, 2); c.fill();
  g = c.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.05, 0, 0, r * 0.84); g.addColorStop(0, "#ffe79a"); g.addColorStop(0.55, "#fccb5c"); g.addColorStop(1, "#ec9c34"); c.fillStyle = g; blob(r * 0.8, 10, 8, 0.4); c.fill();
  for (let i = 0; i < 60; i++) { const q = rnd(i, 21.7) * TAU, k = r * 0.76 * Math.sqrt(rnd(i, 13.3)), a = rnd(i, 4.9); c.fillStyle = a > 0.45 ? `rgb(255 244 200 / ${0.3 + 0.3 * a})` : "rgb(226 126 34 / .32)"; c.beginPath(); c.ellipse(Math.cos(q) * k, Math.sin(q) * k, 12 + 26 * rnd(i, 3.9), 8 + 14 * rnd(i, 6.1), q * 3, 0, TAU); c.fill(); }
  const at = (i: number, n: number, k: number, off: number): [number, number] => { const q = (i / n) * TAU + off; return [Math.cos(q) * r * k, Math.sin(q) * r * k]; };
  const pep = (x: number, y: number, R: number) => { c.fillStyle = "rgb(96 26 4 / .4)"; c.beginPath(); c.arc(x + 4, y + 6, R, 0, TAU); c.fill(); const h = c.createRadialGradient(x - R * 0.3, y - R * 0.35, R * 0.1, x, y, R); h.addColorStop(0, "#f2694b"); h.addColorStop(0.7, "#cf3117"); h.addColorStop(1, "#8e1a08"); c.fillStyle = h; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); for (let i = 0; i < 6; i++) dot(c, x + R * 0.62 * Math.cos(i * 2.4 + x), y + R * 0.62 * Math.sin(i * 2.4 + x), R * 0.09, "rgb(255 190 160 / .7)"); };
  for (let i = 0; i < 12; i++) pep(...at(i, 12, 0.6 + 0.03 * Math.sin(i * 5), 0.262), r * 0.105); for (let i = 0; i < 6; i++) pep(...at(i, 6, 0.3, 0.1), r * 0.1);
  for (let i = 0; i < 13; i++) { const [x, y] = at(i, 13, 0.46 + 0.1 * Math.sin(i * 3.1), 0.55); line(c, "#2b2b22", 13); c.beginPath(); c.arc(x, y, 15, 0, TAU); c.stroke(); line(c, "rgb(255 255 255 / .4)", 2.5); c.beginPath(); c.arc(x, y, 18, 3.5, 4.8); c.stroke(); }
  for (let i = 0; i < 9; i++) { const [x, y] = at(i, 9, 0.68 - 0.24 * (i % 3) * 0.7, 0.08); c.save(); c.translate(x, y); c.rotate(i * 1.9); c.fillStyle = "#2f8f3c"; c.beginPath(); c.moveTo(-34, 0); c.quadraticCurveTo(-4, -26, 34, 0); c.quadraticCurveTo(-4, 22, -34, 0); c.fill(); line(c, "rgb(214 255 206 / .7)", 2.5); seg(c, -28, 0, 26, 0); c.restore(); }
  for (let i = 0; i < 170; i++) { const q = rnd(i, 91.7) * TAU, k = r * 0.8 * Math.sqrt(rnd(i, 53.3)); dot(c, Math.cos(q) * k, Math.sin(q) * k, 1.6 + 1.6 * rnd(i, 2.2), i % 3 ? "rgb(50 88 22 / .7)" : "rgb(120 30 8 / .6)"); }
  return pizza;
}

export function makeFraction(): Sim<FractionP> {
  let d = 0, cut = 1, hover = -1, fill = -1; const out: number[] = [], lit: number[] = [];
  const mid = (f: Stage) => ({ x: f.x, y: f.y - f.s * 0.29, R: f.s * 0.6 });
  const pick = (x: number, y: number, f: Stage, n: number) => { const m = mid(f), a = x - m.x, b = y - m.y; if (Math.hypot(a, b) > m.R * 1.2) return -1; return Math.floor((((Math.atan2(b, a) + Math.PI / 2) / TAU + 1) % 1) * n); };
  const frac = (c: C, n: number, m: number, x: number, y: number, px: number, col: string) => { if (px * zoom < 8.5) return; label(c, bn(n), x, y - px * 0.62, px, col); line(c, col, 1.6); seg(c, x - px * 0.6, y, x + px * 0.6, y); label(c, bn(m), x, y + px * 0.72, px, col); };
  return {
    over: (x, y, f, p) => { hover = pick(x, y, f, p.d); return hover < 0 ? "" : "pointer"; },
    tap: (x, y, f, p) => { const k = pick(x, y, f, p.d); if (k >= 0) p.flip(k); },
    draw(c, f, t, dt, p) {
      const { s } = f, n = p.on.length;
      if (d !== p.d) { const first = !d; d = p.d; cut = first ? 1 : 0; for (let i = 0; i < 12; i++) { out[i] = first && p.on.includes(i) ? 1 : 0; lit[i] = out[i]; } hover = -1; }
      if (fill < 0) fill = n / d; fill = near(fill, n / d, dt, 9); cut = Math.min(1, cut + dt * 2.2);
      gridBack(c, f); const { x, y, R } = mid(f);
      put(c, glow("110 170 255"), x, y, R * 2.7, 0.55); put(c, glow("255 190 100"), x, y, R * 1.5, 0.4);
      // কাচের থালা
      c.fillStyle = "rgb(4 16 52 / .5)"; c.beginPath(); c.ellipse(x, y + R * 0.1, R * 1.2, R * 1.2, 0, 0, TAU); c.fill(); const g = c.createRadialGradient(x - R * 0.4, y - R * 0.5, R * 0.1, x, y, R * 1.2); g.addColorStop(0, "rgb(210 230 255 / .34)"); g.addColorStop(0.8, "rgb(120 170 255 / .13)"); g.addColorStop(1, "rgb(220 236 255 / .4)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, R * 1.18, 0, TAU); c.fill(); line(c, "rgb(226 240 255 / .7)", 1.8); c.stroke();

      const img = bake(), w = TAU / d, slice = (k: number) => {
        const a = k * w - Math.PI / 2, m = a + w / 2; out[k] = near(out[k] || 0, p.on.includes(k) ? 1 : 0, dt, 11); lit[k] = near(lit[k] || 0, hover === k ? 1 : 0, dt, 14);
        const go = R * (0.012 + 0.13 * out[k] + 0.035 * lit[k]), X = x + Math.cos(m) * go, Y = y + Math.sin(m) * go - out[k] * s * 0.008;
        const wedge = (r: number) => { c.beginPath(); c.moveTo(X, Y); c.arc(X, Y, r, a, a + w); c.closePath(); };
        c.save(); if (out[k] > 0.02) { c.shadowColor = "rgb(120 200 255 / .95)"; c.shadowBlur = 26 * out[k]; c.fillStyle = "#9fd4ff"; wedge(R * 1.01); c.fill(); } c.restore();
        c.save(); wedge(R * 1.01); c.clip(); c.drawImage(img, X - R, Y - R, R * 2, R * 2); const dim = 0.44 * (1 - out[k]) * (n ? 1 : 0.25) * (1 - lit[k] * 0.7); if (dim > 0.01) { c.fillStyle = `rgb(6 20 66 / ${dim})`; c.fillRect(X - R * 1.1, Y - R * 1.1, R * 2.2, R * 2.2); } c.restore();
        line(c, `rgb(${out[k] > 0.5 ? "214 240 255 / .95" : "20 30 70 / .55"})`, out[k] > 0.5 ? 2.4 : 1.6); c.lineJoin = "round"; wedge(R * 1.0); c.stroke();
      };
      for (let k = 0; k < d; k++) if (!p.on.includes(k)) slice(k); for (const k of p.on) if (k < d) slice(k);
      // ছুরির আলো
      if (cut < 1) for (let k = 0; k < d; k++) { const q = k * w - Math.PI / 2, u = clamp(cut * 1.5 - k * 0.04); line(c, `rgb(255 255 255 / ${1 - cut})`, 4 * (1 - cut) + 1); seg(c, x, y, x + Math.cos(q) * R * 1.12 * u, y + Math.sin(q) * R * 1.12 * u); }

      if (mini()) return;
      // একই ভাগ দুইভাবে: ওপরে যত টুকরো কেটেছ, নিচে সবচেয়ে ছোট করে লেখা (আর ছোট না হলে শতকরায়)
      const g1 = gcd(n, d) || 1, bar = (yy: number, a: number, b: number, col: string, name?: string) => {
        const bx = f.x - s * 0.76, bw = s * 1.76, bh = s * 0.125; c.fillStyle = "rgb(3 14 48 / .62)"; box(c, bx, yy, bw, bh, bh * 0.32); c.fill();
        if (fill > 0.004) { c.save(); box(c, bx, yy, bw, bh, bh * 0.32); c.clip(); const q = c.createLinearGradient(0, yy, 0, yy + bh); q.addColorStop(0, "#e9f6ff"); q.addColorStop(0.4, col); q.addColorStop(1, "#1f62d8"); c.fillStyle = q; c.fillRect(bx, yy, bw * fill, bh); c.restore(); put(c, glow("150 215 255"), bx + bw * fill, yy + bh / 2, bh * 1.2, 0.75); }
        line(c, "rgb(226 240 255 / .55)", 1.4); for (let k = 1; k < b; k++) seg(c, bx + (bw * k) / b, yy, bx + (bw * k) / b, yy + bh); line(c, "rgb(226 240 255 / .75)", 1.6); box(c, bx, yy, bw, bh, bh * 0.32); c.stroke();
        if (name) label(c, name, bx - s * 0.15, yy + bh / 2, s * 0.07, "#fff"); else frac(c, a, b, bx - s * 0.15, yy + bh / 2, s * 0.068, "#fff");
      };
      bar(f.y + s * 0.6, n, d, "#8cc8ff"); if (g1 > 1) bar(f.y + s * 0.82, n / g1, d / g1, "#b9a8ff"); else bar(f.y + s * 0.82, 0, 10, "#b9a8ff", `${bn(Math.round((n / d) * 100))}%`);
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile(makeFraction, (t) => { const n = Math.floor(t / 1.1) % 6; return { d: 6, on: Array.from({ length: n }, (_, i) => i), flip: no }; }, 1.42, 0.29);
