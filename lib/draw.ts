/** ছবি আঁকার ছোট ছোট হাতিয়ার: lib/scenes.ts (বিষয়) আর lib/arts.ts (কোর্স) দুটোই ব্যবহার করে */
export type Stage = { w: number; h: number; x: number; y: number; s: number; mx: number; my: number; zoom: number; /** প্রায় চারকোনা ছোট ছবি (ফোনের তালিকা): পাশের জিনিস ধরে না */ slim?: boolean };
export type C = CanvasRenderingContext2D;
export type Scene = (c: C, f: Stage, t: number) => void;
export const TAU = Math.PI * 2;

// ---- একবার এঁকে রাখা ছোট ছবি: আলোর আভা আর গোলক ----
const cache = new Map<string, HTMLCanvasElement>();
function sprite(key: string, size: number, paint: (c: C, r: number) => void) {
  let el = cache.get(key);
  if (!el) { el = document.createElement("canvas"); el.width = el.height = size; paint(el.getContext("2d")!, size / 2); cache.set(key, el); }
  return el;
}
export function put(c: C, img: HTMLCanvasElement, x: number, y: number, r: number, a = 1) {
  if (r <= 0 || a <= 0) return;
  const old = c.globalAlpha; c.globalAlpha = old * Math.min(1, a); c.drawImage(img, x - r, y - r, r * 2, r * 2); c.globalAlpha = old;
}
export const glow = (rgb: string) => sprite("g" + rgb, 256, (c, r) => {
  const g = c.createRadialGradient(r, r, 0, r, r, r);
  for (const [k, a] of [[0, 1], [0.18, 0.62], [0.4, 0.24], [0.7, 0.06], [1, 0]]) g.addColorStop(k, `rgb(${rgb} / ${a})`);
  c.fillStyle = g; c.fillRect(0, 0, r * 2, r * 2);
});
export const ball = (hi: string, mid: string, low: string) => sprite(hi + mid + low, 160, (c, r) => {
  const g = c.createRadialGradient(r * 0.68, r * 0.58, r * 0.04, r, r, r * 1.02);
  g.addColorStop(0, "#fff"); g.addColorStop(0.16, hi); g.addColorStop(0.62, mid); g.addColorStop(1, low);
  c.fillStyle = g; c.beginPath(); c.arc(r, r, r - 1, 0, TAU); c.fill();
});
export const rnd = (i: number, k: number) => { const v = Math.sin((i + 1) * k) * 43758.5453; return v - Math.floor(v); };
export const line = (c: C, col: string, w: number) => { c.strokeStyle = col; c.lineWidth = w; };
export const seg = (c: C, a: number, b: number, x: number, y: number) => { c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); };
export const ring = (c: C, x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); };

// ছোট কার্ডে পুরো দৃশ্যটা ছোট করে আঁকা হয় (zoom); যে লেখা পড়া যাবে না সেটা তখন বাদ
export let zoom = 1;
export const setZoom = (z: number) => { zoom = z; };
export const text = (c: C, s: string, x: number, y: number, px: number, col: string, font = "600 {} system-ui, sans-serif") => { if (px * zoom < 8.5) return; c.font = font.replace("{}", `${px.toFixed(1)}px`); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = col; c.fillText(s, x, y); };
export const MATH_FONT = "italic 400 {} KaTeX_Main, Georgia, serif";
export const arrow = (c: C, x: number, y: number, dx: number, dy: number, col: string, w: number) => { const q = Math.atan2(dy, dx), h = w * 3.6, X = x + dx, Y = y + dy; line(c, col, w); c.lineCap = "round"; seg(c, x, y, X - Math.cos(q) * h * 0.7, Y - Math.sin(q) * h * 0.7); c.fillStyle = col; c.beginPath(); c.moveTo(X, Y); c.lineTo(X - h * Math.cos(q - 0.45), Y - h * Math.sin(q - 0.45)); c.lineTo(X - h * Math.cos(q + 0.45), Y - h * Math.sin(q + 0.45)); c.fill(); };

// ---- পেছনের নকশা: প্রতি বিষয়ের একটা করে ----
/** গণিত: খাতার ঘর */
export const gridBack = (c: C, f: Stage) => {
  const g = 46, px = f.mx * -10, py = f.my * -10;
  line(c, "rgb(255 255 255 / .055)", 1); c.beginPath();
  for (let x = ((f.x + px) % g) - g; x < f.w + g; x += g) { c.moveTo(x, 0); c.lineTo(x, f.h); }
  for (let y = ((f.y + py) % g) - g; y < f.h + g; y += g) { c.moveTo(0, y); c.lineTo(f.w, y); }
  c.stroke();
};
/** পদার্থ: তারা */
export const starsBack = (c: C, f: Stage, t: number, n = 110) => { for (let i = 0; i < n; i++) { const a = 0.18 + 0.6 * rnd(i, 4.58) * (0.6 + 0.4 * Math.sin(t * 0.9 + i)); c.fillStyle = `rgb(255 232 208 / ${a.toFixed(3)})`; c.beginPath(); c.arc(rnd(i, 12.98) * f.w + f.mx * -5, rnd(i, 78.23) * f.h * 0.8 + f.my * -4, 0.5 + rnd(i, 37.7) ** 3 * 1.3, 0, TAU); c.fill(); } };
/** রসায়ন: ভাসা আলো আর কার্বনের মৌচাক */
export const hexBack = (c: C, f: Stage, t: number) => {
  for (let i = 0; i < 46; i++) { const a = rnd(i, 4.58), y = (((rnd(i, 78.23) - t * (0.012 + a * 0.02)) % 1) + 1) % 1; put(c, glow("255 170 214"), rnd(i, 12.98) * f.w + f.mx * -10 * a, y * f.h, 3 + a * 9, 0.14 + a * 0.2); }
  const h = 34, W3 = h * Math.sqrt(3); line(c, "rgb(255 200 228 / .075)", 1.1); c.beginPath(); for (let j = -1; j * h * 1.5 < f.h + h; j++) for (let i = -1; i * W3 < f.w + W3; i++) { const hx = i * W3 + (j % 2 ? W3 / 2 : 0) + f.mx * -5, hy = j * h * 1.5 + f.my * -5; for (let k = 0; k < 4; k++) { const q = (k * TAU) / 6 - Math.PI / 2; if (k) c.lineTo(hx + h * Math.cos(q), hy + h * Math.sin(q)); else c.moveTo(hx + h * Math.cos(q), hy + h * Math.sin(q)); } } c.stroke();
};
/** জীববিজ্ঞান: ভাসা রেণু */
export const motesBack = (c: C, f: Stage, t: number) => { for (let i = 0; i < 40; i++) { const a = rnd(i, 4.58), y = (((rnd(i, 78.23) - t * (0.006 + a * 0.012)) % 1) + 1) % 1; put(c, glow("170 255 200"), (rnd(i, 12.98) + 0.012 * Math.sin(t * 0.5 + i)) * f.w + f.mx * -12 * a, y * f.h, 3 + a * 13, 0.1 + a * 0.2); } };

// ---- কোর্সের ছবির জন্য বাড়তি হাতিয়ার ----
/** দৃশ্যের মাঝখান ধরে মাপ: x প্রায় -১.৭ থেকে ১.৭, y -১ থেকে ১ */
export const spot = (f: Stage, k = 8) => { const X = f.x + f.mx * -k, Y = f.y + f.my * -k; return { X, Y, s: f.s, P: (x: number, y: number): [number, number] => [X + x * f.s, Y + y * f.s] }; };
/** চারকোনা ছবিতে মূল জিনিসটা যেন পুরো ধরে: k গুণ ছোট করে (x, y) সরায়। চওড়া ছবিতে কিছুই বদলায় না */
export const snug = (f: Stage, k: number, x = 0, y = 0): Stage => { if (!f.slim) return f; const s = f.s * Math.min(1, (k * f.w) / f.s / 2.1); return { ...f, s, x: f.x + x * s, y: f.y + y * s }; };
export const dot = (c: C, x: number, y: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
export const poly = (c: C, pts: [number, number][], close = true) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); if (close) c.closePath(); };
export const mod = (v: number, m: number) => ((v % m) + m) % m;
/** দেয়ালে ধাক্কা খেয়ে ফেরা: ০ থেকে ১, আবার ০ */
export const bounce = (v: number) => 1 - Math.abs(mod(v, 2) - 1);
export const soft = (v: number) => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); };
let bangla = "";
/** সাইটের বাংলা ফন্টে ছবির ভেতরের লেখা */
export const label = (c: C, s: string, x: number, y: number, px: number, col: string) => { bangla ||= getComputedStyle(document.body).fontFamily; text(c, s, x, y, px, col, `600 {} ${bangla}`); };
/** পাতা: চারাগাছ, প্রজাপতির ছবি আর জিনের ল্যাবে */
export const leaf = (c: C, x: number, y: number, q: number, l: number, a = "#d2ffdd", b = "#1f9e5a") => { c.save(); c.translate(x, y); c.rotate(q); const g = c.createLinearGradient(0, -l * 0.25, l, l * 0.25); g.addColorStop(0, b); g.addColorStop(1, a); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(l * 0.25, -l * 0.42, l * 0.75, -l * 0.36, l, 0); c.bezierCurveTo(l * 0.7, l * 0.22, l * 0.25, l * 0.24, 0, 0); c.fill(); line(c, "rgb(255 255 255 / .6)", 1.5); c.beginPath(); c.moveTo(l * 0.04, 0); c.quadraticCurveTo(l * 0.5, -l * 0.07, l * 0.93, 0); c.stroke(); line(c, "rgb(255 255 255 / .28)", 1); for (let i = 1; i < 5; i++) { seg(c, l * 0.17 * i, -l * 0.03, l * (0.17 * i + 0.1), -l * 0.17); seg(c, l * 0.17 * i, -l * 0.03, l * (0.17 * i + 0.1), l * 0.1); } c.restore(); };
