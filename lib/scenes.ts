import type { SubjectId } from "./site";

/** হিরোর চলমান দৃশ্য। প্রতিটা একটা ফাংশন: ক্যানভাস, দৃশ্যের কেন্দ্র আর সময় পেলে একটা ফ্রেম আঁকে।
 *  সাইটের থিমের ওপর নির্ভর করে না: পেছনের রং CSS দেয়, এখানে শুধু হালকা রেখা আর আলো। */
export type Stage = { w: number; h: number; x: number; y: number; s: number; mx: number; my: number; zoom: number };
type C = CanvasRenderingContext2D;
type Scene = (c: C, f: Stage, t: number) => void;
const TAU = Math.PI * 2;

// ---- একবার এঁকে রাখা ছোট ছবি: আলোর আভা আর গোলক ----
const cache = new Map<string, HTMLCanvasElement>();
function sprite(key: string, size: number, paint: (c: C, r: number) => void) {
  let el = cache.get(key);
  if (!el) { el = document.createElement("canvas"); el.width = el.height = size; paint(el.getContext("2d")!, size / 2); cache.set(key, el); }
  return el;
}
function put(c: C, img: HTMLCanvasElement, x: number, y: number, r: number, a = 1) {
  if (r <= 0 || a <= 0) return;
  const old = c.globalAlpha; c.globalAlpha = old * Math.min(1, a); c.drawImage(img, x - r, y - r, r * 2, r * 2); c.globalAlpha = old;
}
const glow = (rgb: string) => sprite("g" + rgb, 256, (c, r) => {
  const g = c.createRadialGradient(r, r, 0, r, r, r);
  for (const [k, a] of [[0, 1], [0.18, 0.62], [0.4, 0.24], [0.7, 0.06], [1, 0]]) g.addColorStop(k, `rgb(${rgb} / ${a})`);
  c.fillStyle = g; c.fillRect(0, 0, r * 2, r * 2);
});
const ball = (hi: string, mid: string, low: string) => sprite(hi + mid + low, 160, (c, r) => {
  const g = c.createRadialGradient(r * 0.68, r * 0.58, r * 0.04, r, r, r * 1.02);
  g.addColorStop(0, "#fff"); g.addColorStop(0.16, hi); g.addColorStop(0.62, mid); g.addColorStop(1, low);
  c.fillStyle = g; c.beginPath(); c.arc(r, r, r - 1, 0, TAU); c.fill();
});
const rnd = (i: number, k: number) => { const v = Math.sin((i + 1) * k) * 43758.5453; return v - Math.floor(v); };
const line = (c: C, col: string, w: number) => { c.strokeStyle = col; c.lineWidth = w; };
const seg = (c: C, a: number, b: number, x: number, y: number) => { c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); };
const ring = (c: C, x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); };

// ছোট কার্ডে পুরো দৃশ্যটা ছোট করে আঁকা হয় (zoom); যে লেখা পড়া যাবে না সেটা তখন বাদ
let zoom = 1;
const text = (c: C, s: string, x: number, y: number, px: number, col: string, font = "600 {} system-ui, sans-serif") => { if (px * zoom < 8.5) return; c.font = font.replace("{}", `${px.toFixed(1)}px`); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = col; c.fillText(s, x, y); };
const MATH_FONT = "italic 400 {} KaTeX_Main, Georgia, serif";
const arrow = (c: C, x: number, y: number, dx: number, dy: number, col: string, w: number) => { const q = Math.atan2(dy, dx), h = w * 3.6, X = x + dx, Y = y + dy; line(c, col, w); c.lineCap = "round"; seg(c, x, y, X - Math.cos(q) * h * 0.7, Y - Math.sin(q) * h * 0.7); c.fillStyle = col; c.beginPath(); c.moveTo(X, Y); c.lineTo(X - h * Math.cos(q - 0.45), Y - h * Math.sin(q - 0.45)); c.lineTo(X - h * Math.cos(q + 0.45), Y - h * Math.sin(q + 0.45)); c.fill(); };

// ---- গণিত: তিনটা চাকা একটার মাথায় আরেকটা ঘোরে, শেষ বিন্দুটা ঢেউ আঁকে (sin θ + sin 3θ/3 + sin 5θ/5) ----
const TERMS = [1, 3, 5];
const math: Scene = (c, f, t) => {
  const g = 46, px = f.mx * -10, py = f.my * -10;
  line(c, "rgb(255 255 255 / .055)", 1); c.beginPath();
  for (let x = ((f.x + px) % g) - g; x < f.w + g; x += g) { c.moveTo(x, 0); c.lineTo(x, f.h); }
  for (let y = ((f.y + py) % g) - g; y < f.h + g; y += g) { c.moveTo(0, y); c.lineTo(f.w, y); }
  c.stroke();

  const R = f.s * 0.47, cx = f.x - f.s * 0.56 + px, cy = f.y + py, a = t * 0.85, x0 = cx + R * 1.86, k = R * 0.3;
  put(c, glow("120 180 255"), cx, cy, R * 3, 0.42);
  line(c, "rgb(255 255 255 / .22)", 1.2); seg(c, cx - R * 1.75, cy, f.w, cy); seg(c, cx, cy - R * 1.6, cx, cy + R * 1.6); seg(c, x0, cy - R * 1.25, x0, cy + R * 1.25);

  // শেষ বিন্দুর ফেলে আসা পথ
  const tip = (q: number): [number, number] => [cx + R * TERMS.reduce((s, n) => s + Math.cos(n * q) / n, 0), cy - R * TERMS.reduce((s, n) => s + Math.sin(n * q) / n, 0)];
  c.lineCap = "round"; for (let i = 0; i < 70; i++) { line(c, `rgb(190 224 255 / ${(0.6 * (1 - i / 70) ** 1.5).toFixed(3)})`, 2); seg(c, ...tip(a - i * 0.036), ...tip(a - (i + 1) * 0.036)); }
  // কোণ θ
  const th = ((a % TAU) + TAU) % TAU; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R * 0.27, 0, -th, true); c.closePath(); c.fillStyle = "rgb(190 224 255 / .22)"; c.fill(); line(c, "rgb(190 224 255 / .8)", 1.6); c.beginPath(); c.arc(cx, cy, R * 0.27, 0, -th, true); c.stroke();
  text(c, "θ", cx + R * 0.42 * Math.cos(th / 2), cy - R * 0.42 * Math.sin(th / 2), R * 0.2, "#fff", MATH_FONT);

  let x = cx, y = cy;
  TERMS.forEach((n, i) => {
    const r = R / n, nx = x + r * Math.cos(n * a), ny = y - r * Math.sin(n * a);
    if (i === 0) { c.fillStyle = "rgb(255 255 255 / .07)"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    line(c, `rgb(255 255 255 / ${0.72 - i * 0.14})`, 2.2 - i * 0.4); ring(c, x, y, r);
    line(c, "#bfe0ff", 3 - i * 0.6); c.lineCap = "round"; seg(c, x, y, nx, ny);
    c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, 4 - i, 0, TAU); c.fill();
    if (r > 24) text(c, ["1", "⅓", "⅕"][i], x + r * 0.64 * Math.cos(n * a) + 13 * Math.sin(n * a), y - r * 0.64 * Math.sin(n * a) + 13 * Math.cos(n * a), Math.max(11, R * 0.13), "rgb(255 255 255 / .8)");
    x = nx; y = ny;
  });
  // দাগ কাটা টিক চিহ্ন, বড় চাকার গায়ে
  line(c, "rgb(255 255 255 / .5)", 1.4); for (let i = 0; i < 72; i++) { const q = (i / 72) * TAU, l = i % 18 ? (i % 6 ? 4 : 7) : 12; seg(c, cx + R * Math.cos(q), cy + R * Math.sin(q), cx + (R - l) * Math.cos(q), cy + (R - l) * Math.sin(q)); }

  const wave = (px2: number) => { const th = a - px2 / k; return cy - R * TERMS.reduce((s, n) => s + Math.sin(n * th) / n, 0); };
  const end = f.w - x0 + 6, trace = () => { c.beginPath(); for (let p = 0; p <= end; p += 2) c.lineTo(x0 + p, wave(p)); };
  const fill = c.createLinearGradient(0, cy - R, 0, cy + R); fill.addColorStop(0, "rgb(160 208 255 / .3)"); fill.addColorStop(0.5, "rgb(160 208 255 / .03)"); fill.addColorStop(1, "rgb(160 208 255 / .3)");
  trace(); c.lineTo(x0 + end, cy); c.lineTo(x0, cy); c.fillStyle = fill; c.fill();
  // তিনটা আলাদা ঢেউ, যোগ হয়ে বড়টা
  TERMS.forEach((n, i) => { c.beginPath(); for (let p = 0; p <= end; p += 4) c.lineTo(x0 + p, cy - (R * Math.sin(n * (a - p / k))) / n); line(c, `rgb(190 224 255 / ${0.42 - i * 0.07})`, 1.3); c.setLineDash(i ? [2, 5] : [6, 5]); c.stroke(); c.setLineDash([]); });
  // অক্ষে π-র ঘর, ঢেউয়ের সঙ্গে সরে
  for (let m = 0; m < 12; m++) { const p = k * ((a % TAU) + m * Math.PI); if (p > 14 && p < end - 12) { line(c, "rgb(255 255 255 / .6)", 1.4); seg(c, x0 + p, cy - 5, x0 + p, cy + 5); text(c, m % 2 ? "π" : "2π", x0 + p, cy + 17, Math.max(11, R * 0.13), "rgb(255 255 255 / .72)", MATH_FONT); } }
  c.lineJoin = "round"; trace(); line(c, "rgb(140 196 255 / .28)", 11); c.stroke(); trace(); line(c, "#fff", 3.4); c.stroke();
  c.setLineDash([3, 7]); line(c, "rgb(255 255 255 / .75)", 1.6); seg(c, x, y, x0, y); c.setLineDash([]);
  put(c, glow("190 224 255"), x, y, 30, 0.9); put(c, glow("190 224 255"), x0, y, 26, 0.8);
  c.fillStyle = "#fff"; for (const q of [x, x0]) { c.beginPath(); c.arc(q, y, 6, 0, TAU); c.fill(); }
};

// ---- পদার্থ: ভারী নক্ষত্র জালটাকে বাঁকায়, গ্রহ ঘোরে কেপলারের নিয়মে (কাছেরটা জোরে, দূরেরটা ধীরে) ----
const PLANETS = [{ r: 0.62, z: 0.046, at: -3.6 }, { r: 1.02, z: 0.078, at: -1.1 }, { r: 1.72, z: 0.1, at: -0.75 }];
const physics: Scene = (c, f, t) => {
  const { s } = f, X = f.x + f.mx * -14, Y = f.y + s * 0.02 + f.my * -10, tilt = 0.37 + f.my * 0.05;
  for (let i = 0; i < 110; i++) { const a = 0.18 + 0.6 * rnd(i, 4.58) * (0.6 + 0.4 * Math.sin(t * 0.9 + i)); c.fillStyle = `rgb(255 232 208 / ${a.toFixed(3)})`; c.beginPath(); c.arc(rnd(i, 12.98) * f.w + f.mx * -5, rnd(i, 78.23) * f.h * 0.8 + f.my * -4, 0.5 + rnd(i, 37.7) ** 3 * 1.3, 0, TAU); c.fill(); }
  const dip = (r: number) => (s * 0.62) / (1 + (r * 2.1) ** 1.5), at = (r: number, q: number): [number, number] => [X + r * s * Math.cos(q), Y + r * s * Math.sin(q) * tilt + dip(r)];
  const fade = (r: number) => Math.max(0, 0.62 * (1 - r / 3.3) ** 1.3);
  put(c, glow("255 150 66"), X, Y + s * 0.3, s * 1.9, 0.5);
  // ধূমকেতু: লেজ সবসময় নক্ষত্রের উল্টো দিকে
  const cp = (t * 0.045) % 1, kx = X + (1.5 - cp * 3.3) * s, ky = Y - s * (0.98 - 0.42 * Math.sin(cp * Math.PI)), kq = Math.atan2(ky - Y - s * 0.4, kx - X), ka = Math.sin(cp * Math.PI);
  for (let k = 0; k < 26; k++) { const l = k * s * 0.02; put(c, glow("255 226 190"), kx + Math.cos(kq) * l, ky + Math.sin(kq) * l, s * (0.035 + k * 0.0022), ka * 0.5 * (1 - k / 26) ** 1.5); } put(c, glow("255 250 240"), kx, ky, s * 0.05, ka);
  const mesh = (from: number) => {
    for (let i = 0; i < 15; i++) { const r = 0.2 + 0.105 * i + 0.0072 * i * i; line(c, `rgb(255 214 176 / ${fade(r).toFixed(3)})`, 1.15); c.beginPath(); for (let k = 0; k <= 40; k++) c.lineTo(...at(r, from + (k / 40) * Math.PI)); c.stroke(); }
    for (let i = 0; i < 18; i++) { const q = from + ((i + ((t * 0.12) % 1)) / 18) * Math.PI; for (let k = 0; k < 13; k++) { const r = 0.2 + k * 0.22; line(c, `rgb(255 214 176 / ${(fade(r) * 0.72).toFixed(3)})`, 1); seg(c, ...at(r, q), ...at(r + 0.22, q)); } }
  };
  const planets = (front: boolean) => PLANETS.forEach((p) => {
    const w = 0.62 / p.r ** 1.5, q = p.at + t * w, z = Math.sin(q); if (z > 0 !== front) return;
    for (let k = 34; k > 0; k--) { const e = q - k * 0.034; line(c, `rgb(255 206 150 / ${(0.75 * (1 - k / 34) ** 1.6).toFixed(3)})`, 1 + 2.6 * (1 - k / 34)); const [a, b] = at(p.r, e), [d, g] = at(p.r, e + 0.036); seg(c, a, b - p.z * s, d, g - p.z * s); }
    const [x, y] = at(p.r, q), r = p.z * s * (1 + 0.22 * z);
    c.fillStyle = "rgb(20 6 0 / .3)"; c.beginPath(); c.ellipse(x, y + r * 0.35, r * 1.05, r * 0.4, 0, 0, TAU); c.fill();
    const py = y - p.z * s, lit = Math.atan2(sy - py, X - x) + 2.2, last = p === PLANETS[2], mid = p === PLANETS[1];
    const rings = (from: number) => { c.save(); c.translate(x, py); c.rotate(-0.38); for (const [k, a] of [[1.55, 0.75], [1.78, 0.5], [2.02, 0.3]]) { line(c, `rgb(255 224 188 / ${a})`, r * 0.13); c.beginPath(); c.ellipse(0, 0, r * k, r * k * 0.3, 0, from, from + Math.PI); c.stroke(); } c.restore(); };
    const mq = t * 1.9, mz = Math.sin(mq), moon = () => put(c, ball("#ffffff", "#e8d2bd", "#75503a"), x + Math.cos(mq) * r * 2.1, py + mz * r * 0.7, r * 0.26);
    if (last) rings(Math.PI); if (mid) { line(c, "rgb(255 224 188 / .3)", 1); c.beginPath(); c.ellipse(x, py, r * 2.1, r * 0.7, 0, 0, TAU); c.stroke(); if (mz < 0) moon(); }
    c.save(); c.translate(x, py); c.rotate(lit); put(c, last ? ball("#ffe3bd", "#d98a45", "#4a1a06") : mid ? ball("#fff4e4", "#f0b87e", "#5e260c") : ball("#ffe9d6", "#c98a5e", "#431804"), 0, 0, r); c.restore();
    if (last) { c.save(); c.beginPath(); c.arc(x, py, r, 0, TAU); c.clip(); c.translate(x, py); c.rotate(-0.38); for (const [o, a] of [[-0.42, 0.2], [-0.05, 0.28], [0.36, 0.2]]) { line(c, `rgb(94 34 8 / ${a})`, r * 0.17); c.beginPath(); c.ellipse(0, r * o, r * 1.1, r * 0.16, 0, 0, Math.PI); c.stroke(); } c.restore(); rings(0); }
    if (mid) { if (mz >= 0) moon();
      // নক্ষত্রের টান F, আর গ্রহের বেগ v
      const dx = X - x, dy = sy - py, l = Math.hypot(dx, dy), [vx, vy] = [-Math.sin(q), Math.cos(q) * tilt], F = s * 0.3, V = s * 0.3, fs = Math.max(12, s * 0.085);
      if (l > s * 0.5 && zoom === 1) { arrow(c, x + (dx / l) * r * 1.25, py + (dy / l) * r * 1.25, (dx / l) * F, (dy / l) * F, "rgb(255 255 255 / .92)", 2.2); text(c, "F", x + (dx / l) * (r * 1.25 + F * 0.55) - (dy / l) * fs * 0.8, py + (dy / l) * (r * 1.25 + F * 0.55) + (dx / l) * fs * 0.8, fs, "#fff", MATH_FONT); }
      if (zoom === 1) arrow(c, x + vx * r * 1.25, py + vy * r * 1.25, vx * V, vy * V, "rgb(255 206 140 / .95)", 2.2); text(c, "v", x + vx * (r * 1.25 + V) + fs * 0.7 * Math.sign(vx || 1), py + vy * (r * 1.25 + V) - fs * 0.35, fs, "#ffd9a4", MATH_FONT); }
  });
  const sy = Y + dip(0.2) - s * 0.1;
  c.lineCap = "round"; mesh(Math.PI); planets(false);
  const pulse = 1 + 0.025 * Math.sin(t * 1.7);
  put(c, glow("255 184 98"), X, sy, s * 0.86 * pulse, 0.95); put(c, glow("255 244 222"), X, sy, s * 0.42, 1); for (let i = 0; i < 16; i++) { const q = (i / 16) * TAU + t * 0.05, l = 0.25 + 0.07 * Math.sin(t * 1.3 + i * 2.1) + 0.05 * Math.sin(t * 2.1 + i * 5); line(c, "rgb(255 226 170 / .3)", s * 0.016); seg(c, X + Math.cos(q) * s * 0.17, sy + Math.sin(q) * s * 0.17, X + Math.cos(q) * s * l, sy + Math.sin(q) * s * l); }
  put(c, ball("#fffaf0", "#ffe0a6", "#ffb452"), X, sy, s * 0.185 * pulse); c.save(); c.beginPath(); c.arc(X, sy, s * 0.18, 0, TAU); c.clip(); for (let i = 0; i < 14; i++) put(c, glow(i % 3 ? "255 150 50" : "255 255 240"), X + (((rnd(i, 7.7) * 2 + t * 0.03) % 2) - 1) * s * 0.18, sy + (rnd(i, 3.9) - 0.5) * s * 0.34, s * (0.03 + rnd(i, 5.5) * 0.04), 0.5); c.restore();
  mesh(0); planets(true);
};

// ---- রসায়ন: ফ্লাস্ক থেকে ওঠা হাইড্রোজেন মুখে জ্বলছে; চারপাশে ২টা H₂, ১টা O₂ আর ২টা H₂O (সমীকরণটাই) ----
type Atom = [number, number, number, "O" | "H"];
const H2: Atom[] = [[-0.065, 0, 0.085, "H"], [0.065, 0, 0.085, "H"]], O2: Atom[] = [[-0.105, 0, 0.135, "O"], [0.105, 0, 0.135, "O"]], W: Atom[] = [[-0.125, 0.1, 0.085, "H"], [0.125, 0.1, 0.085, "H"], [0, 0, 0.14, "O"]];
const MOLS: { m: Atom[]; x: number; y: number }[] = [{ m: H2, x: -0.98, y: -0.42 }, { m: H2, x: -0.72, y: 0.12 }, { m: O2, x: -1.02, y: 0.62 }, { m: W, x: 0.74, y: -0.5 }, { m: W, x: 0.98, y: 0.2 }];
const chemistry: Scene = (c, f, t) => {
  const { s } = f, X = f.x + f.mx * -8, Y = f.y + f.my * -6, P = (x: number, y: number): [number, number] => [X + x * s, Y + y * s];
  for (let i = 0; i < 46; i++) { const a = rnd(i, 4.58), y = (((rnd(i, 78.23) - t * (0.012 + a * 0.02)) % 1) + 1) % 1; put(c, glow("255 170 214"), rnd(i, 12.98) * f.w + f.mx * -10 * a, y * f.h, 3 + a * 9, 0.14 + a * 0.2); }
  // পেছনে মৌচাকের মতো কার্বনের জাল
  { const h = 34, W3 = h * Math.sqrt(3); line(c, "rgb(255 200 228 / .075)", 1.1); c.beginPath(); for (let j = -1; j * h * 1.5 < f.h + h; j++) for (let i = -1; i * W3 < f.w + W3; i++) { const hx = i * W3 + (j % 2 ? W3 / 2 : 0) + f.mx * -5, hy = j * h * 1.5 + f.my * -5; for (let k = 0; k < 4; k++) { const q = (k * TAU) / 6 - Math.PI / 2; if (k) c.lineTo(hx + h * Math.cos(q), hy + h * Math.sin(q)); else c.moveTo(hx + h * Math.cos(q), hy + h * Math.sin(q)); } } c.stroke(); }
  put(c, glow("255 96 172"), ...P(0, 0.45), s * 1.7, 0.55);
  c.fillStyle = "rgb(20 2 14 / .28)"; for (const k of [1, 0.8, 0.62]) { c.beginPath(); c.ellipse(...P(0, 0.985), s * 0.86 * k, s * 0.06 * k, 0, 0, TAU); c.fill(); }
  const nk = 0.135, top = -0.36, sh = -0.02, bw = 0.66, bot = 0.96, body = () => { c.beginPath(); c.moveTo(...P(-nk, top)); c.lineTo(...P(-nk, sh)); c.lineTo(...P(-bw + 0.05, bot - 0.17)); c.quadraticCurveTo(...P(-bw - 0.06, bot), ...P(-bw + 0.13, bot)); c.lineTo(...P(bw - 0.13, bot)); c.quadraticCurveTo(...P(bw + 0.06, bot), ...P(bw - 0.05, bot - 0.17)); c.lineTo(...P(nk, sh)); c.lineTo(...P(nk, top)); };
  body(); c.fillStyle = "rgb(255 255 255 / .09)"; c.fill();
  c.save(); body(); c.closePath(); c.clip();
  const lv = 0.42, surf = (x: number) => lv + 0.016 * Math.sin(x * 9 + t * 2) + 0.011 * Math.sin(x * 15 - t * 2.7);
  const liquid = (d: number) => { c.beginPath(); for (let x = -0.8; x <= 0.8; x += 0.04) c.lineTo(...P(x, surf(x + d) + d * 0.1)); c.lineTo(...P(0.8, 1.1)); c.lineTo(...P(-0.8, 1.1)); c.closePath(); };
  const g = c.createLinearGradient(...P(0, lv), ...P(0, bot)); g.addColorStop(0, "#ff9ccb"); g.addColorStop(0.3, "#f2539f"); g.addColorStop(1, "#8d0f57");
  liquid(0.5); c.save(); c.translate(0, -s * 0.085); c.fillStyle = "rgb(255 188 220 / .55)"; c.fill(); c.restore(); liquid(0); c.fillStyle = g; c.fill();
  put(c, glow("255 214 234"), ...P(-0.12, 0.62), s * 0.4, 0.4);
  // তলায় ধাতুর টুকরো; বুদবুদ এখান থেকেই ওঠে
  for (let i = 0; i < 9; i++) { const zx = (i - 4) * 0.105 + (rnd(i, 6.1) - 0.5) * 0.05, zr = 0.032 + rnd(i, 2.7) * 0.022, a0 = rnd(i, 8.8) * 3; c.beginPath(); for (let k = 0; k < 6; k++) { const q = a0 + (k / 6) * TAU, m = zr * (0.8 + 0.35 * rnd(i * 7 + k, 4.4)); c.lineTo(...P(zx + m * Math.cos(q), bot - 0.035 + m * 0.75 * Math.sin(q))); } c.closePath(); c.fillStyle = i % 2 ? "#d9b9ca" : "#b58aa2"; c.fill(); line(c, "rgb(255 255 255 / .55)", 1); c.stroke(); }
  for (let i = 0; i < 38; i++) { const p = (t * (0.16 + rnd(i, 9.7) * 0.2) + rnd(i, 3.3)) % 1, x = (rnd(i, 21.4) - 0.5) * 0.9, y = bot - p * (bot - lv - 0.02), r = (0.009 + rnd(i, 5.1) * 0.02) * s * (0.6 + p * 0.6), [a, b] = P(x * (1 - p * 0.35) + 0.012 * Math.sin(t * 3 + i), y); line(c, "rgb(255 255 255 / .75)", 1.3); c.fillStyle = "rgb(255 255 255 / .2)"; c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); c.stroke(); }
  for (let i = 0; i < 9; i++) { const p = (t * 0.3 + i / 9) % 1; put(c, glow("255 220 238"), ...P(0.05 * Math.sin(i * 4 + t), lv - p * (lv - top)), s * 0.05, 0.75 * Math.sin(p * Math.PI)); }
  c.restore();
  c.lineJoin = c.lineCap = "round"; body(); line(c, "rgb(255 255 255 / .92)", 3.4); c.stroke(); line(c, "rgb(255 255 255 / .92)", 7); seg(c, ...P(-nk - 0.045, top), ...P(nk + 0.045, top));
  line(c, "rgb(255 255 255 / .55)", 5); c.beginPath(); c.moveTo(...P(-0.115 + 0.05, 0.05)); c.lineTo(...P(-0.44, 0.66)); c.stroke(); line(c, "rgb(255 255 255 / .28)", 3); c.beginPath(); c.moveTo(...P(0.56, 0.84)); c.quadraticCurveTo(...P(0.55, 0.89), ...P(0.46, 0.895)); c.stroke();
  // মাপের দাগ: ওপরে ফ্লাস্ক সরু, তাই একই আয়তনে ফাঁক বাড়ে
  [["50", 0.84], ["100", 0.71], ["150", 0.55], ["200", 0.34]].forEach(([n, y]) => { const e = nk + ((bw - 0.05 - nk) * ((y as number) - sh)) / (bot - 0.17 - sh), [a, b] = P(e - 0.035, y as number); line(c, "rgb(255 255 255 / .85)", 1.8); seg(c, a, b, a - s * 0.09, b); seg(c, a - s * 0.035, b + s * 0.08, a - s * 0.035 + s * 0.035, b + s * 0.08); text(c, n as string, a - s * 0.16, b, Math.max(10, s * 0.055), "rgb(255 255 255 / .85)"); });
  // শিখা
  const fl = (h: number, w: number, col: string) => { const q = 0.035 * Math.sin(t * 7.3) + 0.02 * Math.sin(t * 12.1), k = h * (1 + 0.05 * Math.sin(t * 9)); c.beginPath(); c.moveTo(...P(0, top - 0.03)); c.bezierCurveTo(...P(-w * 1.5, top - 0.06), ...P(-w * 0.9, top - k * 0.55), ...P(q, top - k)); c.bezierCurveTo(...P(w * 0.9, top - k * 0.55), ...P(w * 1.5, top - 0.06), ...P(0, top - 0.03)); c.fillStyle = col; c.fill(); };
  put(c, glow("255 190 160"), ...P(0, top - 0.22), s * 0.62, 0.75); fl(0.52, 0.12, "rgb(255 176 190 / .55)"); fl(0.4, 0.09, "rgb(255 214 190 / .85)"); fl(0.24, 0.055, "#fffaf2");
  for (let i = 0; i < 12; i++) { const p = (t * (0.35 + rnd(i, 2.2) * 0.3) + rnd(i, 6.6)) % 1; put(c, glow("255 224 196"), ...P((rnd(i, 9.1) - 0.5) * 0.34 * p + 0.03 * Math.sin(t * 4 + i), top - 0.3 - p * 0.5), s * 0.03 * (1 - p * 0.6), Math.sin(p * Math.PI)); }
  const pic = { O: ball("#ffc2dd", "#e23d8c", "#6f0a44"), H: ball("#ffffff", "#f6dbe8", "#b98aa2") };
  MOLS.forEach(({ m, x, y }, i) => { const q = t * 0.35 + i * 1.3, cs = Math.cos(q), sn = Math.sin(q), sp = 0.72 + 0.28 * Math.cos(t * 0.5 + i), [ox, oy] = P(x + 0.025 * Math.sin(t * 0.6 + i * 2) + f.mx * -0.05 * (i % 2 ? 1 : -1), y + 0.035 * Math.sin(t * 0.8 + i * 1.7)); m.forEach(([a, b, r, k]) => { const u = a * sp; put(c, pic[k], ox + (u * cs - b * sn) * s, oy + (u * sn + b * cs) * s, r * s); if (m.length > 2 || sp > 0.86) text(c, k, ox + (u * cs - b * sn) * s, oy + (u * sn + b * cs) * s + 1, r * s * 0.95, k === "O" ? "rgb(255 255 255 / .95)" : "#7c2a56"); }); });
};

// ---- জীববিজ্ঞান: ঘুরতে থাকা ডিএনএ, আসলটার মতো ডানহাতি প্যাঁচ। A সবসময় T-এর সঙ্গে, G সবসময় C-এর সঙ্গে জোড়া বাঁধে ----
const SEQ = "ATGCCGTAAGCTTGACGATCCAGTTACGGATCTAGC", PAIR: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" }, INK: Record<string, string> = { A: "215 255 190", T: "120 226 150", G: "245 255 235", C: "76 196 128" };
const biology: Scene = (c, f, t) => {
  const { s } = f, n = 30, gap = s * 0.128, R = s * 0.4, th = 0.42, ux = Math.sin(th), uy = -Math.cos(th), X = f.x + f.mx * -10, Y = f.y + f.my * -8;
  for (let i = 0; i < 40; i++) { const a = rnd(i, 4.58), y = (((rnd(i, 78.23) - t * (0.006 + a * 0.012)) % 1) + 1) % 1; put(c, glow("170 255 200"), (rnd(i, 12.98) + 0.012 * Math.sin(t * 0.5 + i)) * f.w + f.mx * -12 * a, y * f.h, 3 + a * 13, 0.1 + a * 0.2); }
  // দূরে ভাসা কোষ: ঝিল্লি, নিউক্লিয়াস, ছোট অঙ্গাণু
  for (let i = 0; i < 7; i++) { const r = 34 + rnd(i, 5.2) * 58, x = (rnd(i, 14.7) + 0.02 * Math.sin(t * 0.13 + i * 2)) * f.w + f.mx * -16, y = (rnd(i, 61.3) + 0.03 * Math.cos(t * 0.11 + i)) * f.h + f.my * -12, wob = (k: number) => { c.beginPath(); for (let j = 0; j <= 40; j++) { const q = (j / 40) * TAU, m = r * k * (1 + 0.045 * Math.sin(q * 3 + t * 0.5 + i) + 0.03 * Math.sin(q * 5 - t * 0.4)); c.lineTo(x + m * Math.cos(q), y + m * Math.sin(q)); } };
    c.fillStyle = "rgb(150 255 195 / .035)"; wob(1); c.fill(); line(c, "rgb(170 255 208 / .16)", 1.6); c.stroke(); line(c, "rgb(170 255 208 / .08)", 1); wob(0.92); c.stroke(); c.fillStyle = "rgb(170 255 208 / .1)"; c.beginPath(); c.arc(x + r * 0.16, y - r * 0.1, r * 0.3, 0, TAU); c.fill(); c.beginPath(); c.arc(x + r * 0.2, y - r * 0.13, r * 0.11, 0, TAU); c.fill(); for (let k = 0; k < 4; k++) { const q = k * 1.7 + i + t * 0.05; c.beginPath(); c.ellipse(x + r * 0.62 * Math.cos(q), y + r * 0.62 * Math.sin(q), r * 0.11, r * 0.055, q, 0, TAU); c.fill(); } }
  // দূরের আরেকটা ডিএনএ, ঝাপসা
  for (let i = 0; i < 44; i++) { const d = (i - 22) * s * 0.085, q = i * -0.36 + t * 0.35, bx = X - s * 1.02 - 0.5 * d + f.mx * -20, by = Y + d * 0.86; for (const k of [0, Math.PI]) { const l = Math.cos(q + k) * s * 0.17; put(c, glow("140 240 185"), bx + l * 0.86, by + l * 0.5, s * 0.075, 0.17 + 0.1 * Math.sin(q + k)); } }
  put(c, glow("90 230 150"), X, Y, s * 1.9, 0.42);
  type Item = { z: number; y: number; draw: () => void }; const items: Item[] = [], strand: [number, number, number][][] = [[], []];
  for (let i = -1; i <= n; i++) {
    const d = (i - n / 2 + 0.5) * gap, q = i * -0.44 + t * 0.6 + f.mx * 1.1, bx = X + ux * d, by = Y + uy * d, base = SEQ[(i + SEQ.length) % SEQ.length];
    for (const k of [0, 1]) {
      const o = q + k * Math.PI, z = Math.sin(o), l = Math.cos(o) * R, pr = 1 + z * 0.14, x = bx - uy * l * pr, y = by + ux * l * pr + z * s * 0.03, b = k ? PAIR[base] : base; strand[k].push([x, y, z]);
      const dim = 0.32 + 0.68 * ((z + 1) / 2);
      items.push({ z: z * 0.5, y: (y + by) / 2, draw: () => { c.lineCap = "butt"; line(c, `rgb(${INK[b]} / ${(dim * 0.92).toFixed(3)})`, s * 0.044 * pr); const ex = bx + (x - bx) * 0.2, ey = by + (y - by) * 0.2; seg(c, ex, ey, x, y); const w = Math.abs(l) / R; if (k && w > 0.3) { const hb = base === "A" || base === "T" ? 2 : 3; for (let h = 0; h < hb; h++) { const o2 = (h - (hb - 1) / 2) * s * 0.02; line(c, `rgb(255 255 255 / ${(0.9 * dim).toFixed(3)})`, s * 0.007); seg(c, bx - (x - bx) * 0.16 + ux * o2, by - (y - by) * 0.16 + uy * o2, bx + (x - bx) * 0.16 + ux * o2, by + (y - by) * 0.16 + uy * o2); } } if (zoom === 1 && w > 0.62 && z > -0.3) { const g0 = c.globalAlpha; c.globalAlpha = g0 * Math.min(1, (w - 0.62) * 5) * dim; c.fillStyle = "#04301f"; c.beginPath(); c.arc(bx + (x - bx) * 0.52, by + (y - by) * 0.52, s * 0.045, 0, TAU); c.fill(); c.fillStyle = "#eafff0"; c.font = `600 ${(s * 0.06).toFixed(1)}px system-ui, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(b, bx + (x - bx) * 0.52, by + (y - by) * 0.52 + s * 0.003); c.globalAlpha = g0; } } });
      items.push({ z: z + 0.02, y, draw: () => put(c, ball("#f2fff5", "#58d98a", "#06512f"), x, y, s * 0.056 * (1 + z * 0.3), 0.45 + 0.55 * ((z + 1) / 2)) });
    }
  }
  strand.forEach((p) => { for (let i = 1; i < p.length - 2; i++) { const [a, b, z1] = p[i], [d, e, z2] = p[i + 1], z = (z1 + z2) / 2, A = p[i - 1], D = p[i + 2]; items.push({ z, y: (b + e) / 2, draw: () => { c.lineCap = "round"; const k = (z + 1) / 2, curve = () => { c.beginPath(); c.moveTo(a, b); c.bezierCurveTo(a + (d - A[0]) / 6, b + (e - A[1]) / 6, d - (D[0] - a) / 6, e - (D[1] - b) / 6, d, e); c.stroke(); }; line(c, `rgb(${Math.round(14 + 130 * k)} ${Math.round(98 + 142 * k)} ${Math.round(62 + 118 * k)} / ${0.55 + 0.45 * k})`, s * 0.05 * (1 + z * 0.3)); curve(); line(c, `rgb(255 255 255 / ${(0.42 * k * k).toFixed(3)})`, s * 0.014); curve(); } }); } });
  // নিচে সূত্র আর লেখা থাকে (মোবাইলে ওপরেও), তাই কাছে গিয়ে মিলিয়ে যায়
  const near = (v: number) => Math.min(1, Math.max(0, v / (s * 0.32))), stacked = f.y > f.h * 0.5;
  items.sort((a, b) => a.z - b.z).forEach((i) => { const a = near(f.y + s * 1.12 - i.y) * (stacked ? near(i.y - f.y + s * 1.12) : 1); if (a > 0.01) { c.globalAlpha = a; i.draw(); } });
  c.globalAlpha = 1;
};

/** কোন মুহূর্ত থেকে শুরু করলে ছবিটা সবচেয়ে গোছানো দেখায় */
export const START: Record<SubjectId, number> = { math: 8.3, physics: 6, chemistry: 6, biology: 6 };
const SCENES: Record<SubjectId, Scene> = { math, physics, chemistry, biology };
export function drawScene(id: SubjectId, c: C, f: Stage, t: number) { zoom = f.zoom; c.save(); SCENES[id](c, f, t); c.restore(); }
