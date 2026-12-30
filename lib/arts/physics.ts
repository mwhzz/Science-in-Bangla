import { arrow, ball, bounce, dot, glow, line, MATH_FONT, mod, poly, put, ring, rnd, seg, snug, spot, starsBack, TAU, text, type Scene } from "../draw";

const EMBER = "255 150 66", CREAM = "255 226 190";
const sunBall = () => ball("#fffaf0", "#ffe0a6", "#ffb452"), bronze = () => ball("#fff4e4", "#f0b87e", "#5e260c");

/** ফুটকির পৃথিবী ঘুরছে: সূর্যের দিকে দিন, উল্টো দিকে রাত। উত্তর ওপরে, তাই মাটি বাঁ থেকে ডানে (পশ্চিম থেকে পূবে) সরে */
const daynight: Scene = (c, f, t) => {
  starsBack(c, f, t, 70); const { X, Y, s, P } = spot(snug(f, 1, -0.13)), cx = X + s * 0.2, cy = Y, R = s * 0.72, sun = P(-1.42, -0.18);
  put(c, glow(EMBER), ...sun, s * 1.5, 0.75); put(c, glow("255 244 222"), ...sun, s * 0.62, 1); put(c, sunBall(), ...sun, s * 0.27);
  c.lineCap = "round"; for (let i = 0; i < 6; i++) { const y = (i - 2.5) * 0.2, k = mod(t * 0.35 + i * 0.31, 1); line(c, `rgb(255 226 170 / ${0.55 * Math.sin(k * Math.PI)})`, 2); seg(c, ...P(-1.02 + k * 0.42, y), ...P(-0.88 + k * 0.42, y)); }
  put(c, glow("255 190 120"), cx - s * 0.1, cy, R * 1.5, 0.45); const g = c.createLinearGradient(cx - R, 0, cx + R, 0); g.addColorStop(0, "#ffd9a6"); g.addColorStop(0.36, "#e08a3c"); g.addColorStop(0.52, "#5a2208"); g.addColorStop(1, "#1b0702"); dot(c, cx, cy, R, "#000"); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
  for (let i = 0; i < 1300; i++) { const v = 1 - (2 * (i + 0.5)) / 1300, lon = i * 2.39996, r = Math.sqrt(1 - v * v), land = Math.sin(lon * 2 + v * 3) + Math.sin(lon * 3 - v * 5 + 1) + Math.cos(v * 7 + lon) * 0.8 > 0.2, a = lon - t * 0.28, z = Math.sin(a) * r; if (z < 0.02) continue; const x = Math.cos(a) * r, day = x < -0.03; dot(c, cx + x * R * 0.97, cy + v * R * 0.97, s * (land ? 0.0135 : 0.0045) * (0.5 + z * 0.6), day ? (land ? "rgb(110 42 6 / .8)" : "rgb(255 255 255 / .5)") : land ? `rgb(255 206 130 / ${0.28 + 0.5 * rnd(i, 3.1)})` : "rgb(255 220 180 / .16)"); }
  line(c, "rgb(255 236 210 / .55)", 1.4); ring(c, cx, cy, R); c.save(); c.translate(cx, cy); c.rotate(0.4); line(c, "rgb(255 236 210 / .8)", 2); seg(c, 0, -R * 1.03, 0, -R * 1.2); seg(c, 0, R * 1.03, 0, R * 1.2); c.restore();
  const m = P(1.38, -0.5); put(c, glow(CREAM), ...m, s * 0.3, 0.4); put(c, ball("#fff", "#ead2ba", "#6b4630"), ...m, s * 0.095);
};

/** চুম্বকের চারপাশে লোহার গুঁড়া ক্ষেত্ররেখা বরাবর সাজে */
const magnet: Scene = (c, f, t) => {
  starsBack(c, f, t, 30); const { X, Y, s, P } = spot(f), L = 0.52, field = (x: number, y: number): [number, number] => { const a = Math.hypot(x + L, y) ** 3 + 0.004, b = Math.hypot(x - L, y) ** 3 + 0.004; return [(x - L) / b - (x + L) / a, y / b - y / a]; };
  put(c, glow(EMBER), X, Y, s * 1.8, 0.55); c.lineCap = "round"; const W = f.w / s / 2 + 0.2, g = 0.125;
  for (let i = -Math.ceil(W / g); i * g < W; i++) for (let j = -9; j <= 9; j++) { const x = i * g + (rnd(i * 31 + j, 4.1) - 0.5) * 0.07, y = j * g + (rnd(i * 17 + j, 6.3) - 0.5) * 0.07; if (Math.abs(x) < L + 0.22 && Math.abs(y) < 0.23) continue; const [u, v] = field(x, y), m = Math.hypot(u, v), a = Math.min(0.95, 0.24 + m * 0.2), q = Math.atan2(v, u) + 0.05 * Math.sin(t * 2.4 + i + j), l = 0.034 + Math.min(0.022, m * 0.006), [px, py] = P(x, y); line(c, `rgb(255 220 184 / ${a.toFixed(2)})`, 1.7); seg(c, px - Math.cos(q) * l * s, py - Math.sin(q) * l * s, px + Math.cos(q) * l * s, py + Math.sin(q) * l * s); }
  for (const d of [-1, 1]) for (let k = 0; k < 3; k++) { let x = L + 0.13, y = d * (0.2 + k * 0.012); const a0 = d * (0.5 + k * 0.5); x = L + 0.16 * Math.cos(a0) + 0.05; y = 0.2 * Math.sin(a0) + d * 0.06; const pts: [number, number][] = []; for (let i = 0; i < 170; i++) { const [u, v] = field(x, y), m = Math.hypot(u, v); pts.push([x, y]); x += (u / m) * 0.03; y += (v / m) * 0.03; if (Math.hypot(x + L, y) < 0.16) break; } c.beginPath(); pts.forEach((p) => c.lineTo(...P(...p))); line(c, "rgb(255 236 210 / .5)", 1.6); c.stroke(); const n = pts[Math.floor(mod(t * 0.16 + k * 0.33, 1) * pts.length)]; put(c, glow("255 240 214"), ...P(...n), s * 0.09, 0.95); }
  const [x, y] = P(-L - 0.2, -0.17), w = (L + 0.2) * s, h = 0.34 * s; c.save(); c.shadowColor = "rgb(20 6 0 / .6)"; c.shadowBlur = s * 0.16; c.shadowOffsetY = s * 0.06; c.fillStyle = "#c2551a"; c.beginPath(); c.roundRect(x, y, w * 2, h, s * 0.05); c.fill(); c.restore();
  const half = (dx: number, a: string, b: string, r: number[]) => { const q = c.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, a); q.addColorStop(1, b); c.fillStyle = q; c.beginPath(); c.roundRect(x + dx, y, w, h, r); c.fill(); }; const r = s * 0.05; half(0, "#fff6ea", "#d9a878", [r, 0, 0, r]); half(w, "#ff9d4d", "#b8410a", [0, r, r, 0]); c.fillStyle = "rgb(255 255 255 / .3)"; c.fillRect(x + r, y + h * 0.1, w * 2 - r * 2, h * 0.13);
  text(c, "S", x + w * 0.5, y + h * 0.54, h * 0.6, "#6a2606"); text(c, "N", x + w * 1.5, y + h * 0.54, h * 0.6, "#fff");
};

/** ছোড়া বল: পাশে সমান বেগ, নিচের দিকে সমান ত্বরণ */
const motion: Scene = (c, f, t) => {
  starsBack(c, f, t, 60); const { s, P } = spot(snug(f, 0.78)), gy = 0.72, pos = (u: number): [number, number] => [-1.25 + 2.5 * u, gy - 0.07 - 5.4 * u * (1 - u)], u = mod(t * 0.3, 1.12) / 1, p = Math.min(1, u);
  put(c, glow(EMBER), ...P(0, -0.1), s * 1.7, 0.5); c.fillStyle = "rgb(20 6 0 / .3)"; c.fillRect(0, P(0, gy)[1], f.w, f.h); line(c, "rgb(255 236 210 / .8)", 2); seg(c, 0, P(0, gy)[1], f.w, P(0, gy)[1]); line(c, "rgb(255 220 184 / .2)", 1.2); for (let i = 0; i <= 10; i++) seg(c, ...P(-1.25 + i * 0.25, gy), ...P(-1.25 + i * 0.25, pos(i / 10)[1]));
  c.beginPath(); for (let i = 0; i <= 50; i++) c.lineTo(...P(...pos(i / 50))); c.setLineDash([3, 7]); c.lineCap = "round"; line(c, "rgb(255 236 210 / .75)", 2); c.stroke(); c.setLineDash([]);
  for (let i = 0; i <= 10; i++) put(c, bronze(), ...P(...pos(i / 10)), s * 0.055, 0.45);
  for (let k = 22; k > 0; k--) { const a = p - k * 0.011; if (a > 0) put(c, glow("255 206 150"), ...P(...pos(a)), s * 0.1 * (1 - k / 26), 0.35 * (1 - k / 22)); }
  const [x, y] = P(...pos(p)), vx = 0.36, vy = -(0.36 * 5.4 * (1 - 2 * p)) / 2.5; put(c, glow("255 214 160"), x, y, s * 0.36, 0.9); put(c, ball("#fff8ee", "#ffb866", "#8a3406"), x, y, s * 0.125);
  if (u < 1) { arrow(c, x, y, vx * s, vy * s * 0.9, "#fff", 2.8); text(c, "v", x + vx * s + s * 0.08, y + vy * s * 0.9 - s * 0.07, s * 0.17, "#fff", MATH_FONT); arrow(c, x, y + s * 0.1, 0, s * 0.27, "rgb(255 190 110)", 2.6); text(c, "g", x + s * 0.1, y + s * 0.31, s * 0.16, "#ffd9a4", MATH_FONT); }
};

/** দুই চিড়: ঢেউ মিশে পর্দায় উজ্জ্বল আর অন্ধকার ডোরা */
const quantum: Scene = (c, f, t) => {
  starsBack(c, f, t, 30); const { s, P } = spot(snug(f, 0.74, -0.18)), bx = -0.62, d = 0.26, lam = 0.155, sx = 1.18, up = f.slim ? 1.5 : 1.1, I = (y: number) => { const q = Math.sin(Math.atan2(y, sx - bx)), a = (Math.PI * d * 2 * q) / lam, b = (Math.PI * 0.09 * q) / lam; return Math.cos(a) ** 2 * (b ? (Math.sin(b) / b) ** 2 : 1); };
  put(c, glow(EMBER), ...P(bx, 0), s * 1.7, 0.6); const ph = mod(t * 0.13, lam); for (let i = 0; i < 9; i++) { const x = bx - 1.24 + i * lam + ph; if (x < bx - 0.02) { line(c, `rgb(255 226 190 / ${0.15 + 0.07 * i})`, 2.4); seg(c, ...P(x, 0.18 - up), ...P(x, up - 0.18)); } }
  c.save(); c.beginPath(); c.rect(...P(bx, -1.6), (sx - bx) * s, 3.2 * s); c.clip(); for (const k of [-1, 1]) { const o = P(bx, k * d); for (let i = 0; i < 13; i++) { const r = i * lam + ph; line(c, `rgb(255 226 190 / ${Math.max(0, 0.62 - r * 0.28).toFixed(3)})`, 1.9); c.beginPath(); c.arc(...o, r * s, -Math.PI / 2, Math.PI / 2); c.stroke(); } put(c, glow("255 240 214"), ...o, s * 0.22, 0.9); } c.restore();
  c.fillStyle = "#ffe9d0"; const w = s * 0.05; for (const [a, b] of [[-1.7, -d - 0.05], [-d + 0.05, d - 0.05], [d + 0.05, 1.7]]) { const [x, y] = P(bx, a); c.beginPath(); c.roundRect(x - w / 2, y, w, (b - a) * s, w * 0.4); c.fill(); }
  const [qx] = P(sx, 0); for (let y = -up; y < up; y += 0.022) { const v = I(y); put(c, glow("255 214 160"), qx, P(0, y)[1], s * 0.085, v * 0.55); c.fillStyle = `rgb(255 246 230 / ${(0.1 + v * 0.9).toFixed(3)})`; c.fillRect(qx - s * 0.018, P(0, y)[1], s * 0.036, s * 0.023); }
  c.beginPath(); for (let y = -up; y < up; y += 0.015) c.lineTo(...P(sx + 0.08 + I(y) * 0.34, y)); line(c, "rgb(255 255 255 / .9)", 2.2); c.stroke();
  for (let i = 0; i < 40; i++) { const k = Math.floor(t * 0.5 + i / 40) * 40 + i; let y = 0; for (let j = 0; j < 9; j++) { y = (rnd(k * 9 + j, 2.93) - 0.5) * 2; if (rnd(k * 9 + j, 7.71) < I(y)) break; } dot(c, ...P(sx - 0.05 - rnd(k, 1.7) * 0.05, y), 1.5, `rgb(255 255 255 / ${(1 - mod(t * 0.5 + i / 40, 1)).toFixed(2)})`); }
};

/** বাটির ভেতরে বল: ওপরে বিভবশক্তি, নিচে গতিশক্তি, যোগফল একই */
const energy: Scene = (c, f, t) => {
  starsBack(c, f, t, 60); const { s, P } = spot(snug(f, 0.96, 0.35)), y = (x: number) => 0.6 - 0.98 * ((x + 0.35) / 0.98) ** 2, x = -0.35 + 0.84 * Math.sin(t * 1.5), E = 0.98 * (0.84 / 0.98) ** 2, U = 0.6 - y(x), pe = U / E;
  put(c, glow(EMBER), ...P(-0.35, 0.2), s * 1.5, 0.55); const g = c.createLinearGradient(0, P(0, -0.4)[1], 0, P(0, 0.95)[1]); g.addColorStop(0, "rgb(255 200 140 / .34)"); g.addColorStop(1, "rgb(255 150 66 / .05)");
  c.beginPath(); for (let i = -1; i <= 1.001; i += 0.05) c.lineTo(...P(-0.35 + i * 0.98, y(-0.35 + i * 0.98))); c.lineTo(...P(0.63, 0.92)); c.lineTo(...P(-1.33, 0.92)); c.closePath(); c.fillStyle = g; c.fill();
  c.beginPath(); for (let i = -1; i <= 1.001; i += 0.05) c.lineTo(...P(-0.35 + i * 0.98, y(-0.35 + i * 0.98))); c.lineCap = "round"; line(c, "rgb(255 180 98 / .3)", 13); c.stroke(); line(c, "#fff0dc", 4); c.stroke();
  const on = (q: number): [number, number] => { const m = (-2 * (q + 0.35)) / 0.98, n = Math.hypot(1, m); return [q + (m / n) * 0.13, y(q) - (1 / n) * 0.13]; };
  c.setLineDash([4, 7]); line(c, "rgb(255 236 210 / .5)", 1.5); seg(c, ...P(-1.3, 0.6 - E - 0.11), ...P(0.62, 0.6 - E - 0.11)); c.setLineDash([]);
  for (let k = 14; k > 0; k--) put(c, glow("255 206 150"), ...P(...on(-0.35 + 0.84 * Math.sin((t - k * 0.028) * 1.5))), s * 0.13, 0.26 * (1 - k / 14)); const b = P(...on(x)); put(c, glow("255 214 160"), ...b, s * 0.36, 0.8); put(c, ball("#fff8ee", "#ffb866", "#8a3406"), ...b, s * 0.125);
  if (f.slim) return;
  [[0.98, pe, "U", "#fff0dc", "#d98a45"], [1.32, 1 - pe, "K", "#ffc27a", "#c8500e"]].forEach(([bx, v, n, a, d]) => { const [px, top] = P(bx as number, -0.28), w = s * 0.2, h = s * 0.92, q = Math.max(0.03, v as number) * h; c.fillStyle = "rgb(255 236 210 / .13)"; c.beginPath(); c.roundRect(px - w / 2, top, w, h, w * 0.3); c.fill(); const l = c.createLinearGradient(0, top, 0, top + h); l.addColorStop(0, a as string); l.addColorStop(1, d as string); c.save(); c.clip(); c.fillStyle = l; c.fillRect(px - w / 2, top + h - q, w, q); c.restore(); line(c, "rgb(255 255 255 / .6)", 1.4); c.beginPath(); c.roundRect(px - w / 2, top, w, h, w * 0.3); c.stroke(); text(c, n as string, px, top + h + s * 0.15, s * 0.17, "#fff", MATH_FONT); });
};

/** শব্দ: বাতাসের কণা ঘন আর পাতলা হয়ে এগোয়, নিচে সেটারই চাপের রেখা */
const sound: Scene = (c, f, t) => {
  starsBack(c, f, t, 24); const { s, P } = spot(snug(f, 0.72, 0.5)), sx = -1.18, sy = -0.14, k = 11, w = 4.2; put(c, glow(EMBER), ...P(sx, sy), s * 1.7, 0.7); const right = f.w / s;
  for (let r = 0.34; r < right; r += 0.075) { const n = Math.max(5, Math.round(r * 15)); for (let i = 0; i <= n; i++) { const q = -0.78 + (1.56 * i) / n, d = r + 0.045 * Math.sin(k * r - w * t), p = -Math.cos(k * r - w * t), a = Math.max(0, 0.9 - r * 0.3) * (0.45 + 0.4 * p); dot(c, ...P(sx + d * Math.cos(q), sy + d * Math.sin(q)), s * (0.0125 + 0.006 * p), `rgb(255 226 190 / ${Math.max(0.05, a).toFixed(3)})`); } }
  const push = 0.028 * Math.sin(-w * t), [bx, by] = P(sx, sy); const g = c.createLinearGradient(bx - s * 0.3, 0, bx + s * 0.2, 0); g.addColorStop(0, "#8a3406"); g.addColorStop(1, "#ffe9d0"); c.fillStyle = g; c.beginPath(); c.roundRect(bx - s * 0.42, by - s * 0.15, s * 0.22, s * 0.3, s * 0.05); c.fill(); poly(c, [P(sx - 0.22, sy - 0.13), P(sx + 0.1 + push, sy - 0.34), P(sx + 0.1 + push, sy + 0.34), P(sx - 0.22, sy + 0.13)]); c.fill(); c.fillStyle = "#fff6ea"; c.beginPath(); c.ellipse(bx + (0.1 + push) * s, by, s * 0.075, s * 0.35, 0, 0, TAU); c.fill(); c.fillStyle = "#d98a45"; c.beginPath(); c.ellipse(bx + (0.11 + push) * s, by, s * 0.03, s * 0.14, 0, 0, TAU); c.fill();
  const yy = 0.74, wave = () => { c.beginPath(); for (let x = -0.75; x < right; x += 0.02) c.lineTo(...P(x, yy + 0.13 * Math.cos(k * (x - sx) - w * t))); }; line(c, "rgb(255 255 255 / .25)", 1.2); seg(c, ...P(-0.75, yy), ...P(right, yy)); wave(); line(c, "rgb(255 180 98 / .3)", 10); c.stroke(); wave(); line(c, "#fff", 3); c.stroke();
};

/** পিস্টন: গরম করলে অণু জোরে ছোটে, গ্যাস ফুলে ওঠে */
const heat: Scene = (c, f, t) => {
  starsBack(c, f, t, 40); const { s, P } = spot(f), W = 0.62, bot = 0.56, hot = 0.5 - 0.5 * Math.cos(t * 0.45), top = -0.06 - 0.4 * hot, flow = t * 1.1 - 0.75 * Math.sin(t * 0.45); put(c, glow(EMBER), ...P(0, 0.5), s * 1.6, 0.45 + hot * 0.35);
  const g = c.createLinearGradient(0, P(0, top)[1], 0, P(0, bot)[1]); g.addColorStop(0, "rgb(255 200 140 / .12)"); g.addColorStop(1, `rgb(255 140 50 / ${0.3 + hot * 0.35})`); const [x, y] = P(-W, top); c.fillStyle = g; c.fillRect(x, y, W * 2 * s, (bot - top) * s);
  for (let i = 0; i < 34; i++) { const a = rnd(i, 3.1) * TAU, v = 0.35 + rnd(i, 5.9) * 0.4, px = (q: number) => -W + 0.06 + (W * 2 - 0.12) * bounce(rnd(i, 7.3) * 2 + q * v * Math.cos(a)), py = (q: number) => top + 0.07 + (bot - top - 0.13) * bounce(rnd(i, 9.1) * 2 + q * v * Math.sin(a) * 1.5); c.lineCap = "round"; for (let k = 5; k > 0; k--) dot(c, ...P(px(flow - k * 0.03), py(flow - k * 0.03)), s * 0.02 * (1 - k / 8), `rgb(255 206 150 / ${(0.3 * (1 - k / 6)).toFixed(2)})`); put(c, i % 3 ? bronze() : ball("#fffaf0", "#ffe0b4", "#c06a22"), ...P(px(flow), py(flow)), s * 0.036); }
  const plate = c.createLinearGradient(x, 0, x + W * 2 * s, 0); plate.addColorStop(0, "#a4541c"); plate.addColorStop(0.35, "#fff2e0"); plate.addColorStop(1, "#8a3406"); c.fillStyle = plate; c.beginPath(); c.roundRect(x + 3, y - s * 0.13, W * 2 * s - 6, s * 0.13, s * 0.02); c.fill(); c.fillRect(P(-0.05, 0)[0], y - s * 0.62, s * 0.1, s * 0.5); c.beginPath(); c.roundRect(P(-0.24, 0)[0], y - s * 0.68, s * 0.48, s * 0.09, s * 0.03); c.fill();
  line(c, "rgb(255 255 255 / .92)", 4); c.lineJoin = c.lineCap = "round"; c.beginPath(); c.moveTo(...P(-W, -0.72)); c.lineTo(...P(-W, bot)); c.lineTo(...P(W, bot)); c.lineTo(...P(W, -0.72)); c.stroke();
  for (let i = -2; i <= 2; i++) { const h = (0.2 + 0.13 * hot) * (1 + 0.14 * Math.sin(t * 8 + i * 2)) * (1 - Math.abs(i) * 0.12), fx = i * 0.24, fl = (k: number, col: string) => { c.beginPath(); c.moveTo(...P(fx - 0.055 * k, 0.94)); c.quadraticCurveTo(...P(fx - 0.075 * k, 0.94 - h * 0.45 * k), ...P(fx + 0.015 * Math.sin(t * 6 + i), 0.94 - h * k)); c.quadraticCurveTo(...P(fx + 0.075 * k, 0.94 - h * 0.45 * k), ...P(fx + 0.055 * k, 0.94)); c.fillStyle = col; c.fill(); }; put(c, glow("255 170 80"), ...P(fx, 0.8), s * 0.26, 0.6); fl(1, "rgb(255 176 80 / .85)"); fl(0.55, "#fff6dc"); }
};

/** বলয়ওয়ালা গ্রহ আর তার চাঁদেরা */
const space: Scene = (c, f, t) => {
  starsBack(c, f, t, 130); const { X, Y, s } = spot(snug(f, 0.86)), tilt = -0.36, R = s * 0.52; put(c, glow(EMBER), X - s * 0.5, Y - s * 0.4, s * 2, 0.4); put(c, glow("255 214 160"), X, Y, s * 1.15, 0.35);
  const half = (from: number) => { c.save(); c.translate(X, Y); c.rotate(tilt); for (let i = 0; i < 17; i++) { const k = 1.34 + i * 0.058; if (i === 10 || i === 11) continue; line(c, `rgb(255 ${228 - i * 2} ${196 - i * 4} / ${(0.34 + 0.5 * rnd(i, 4.7)).toFixed(2)})`, R * 0.05); c.beginPath(); c.ellipse(0, 0, R * k, R * k * 0.27, 0, from, from + Math.PI); c.stroke(); } c.restore(); };
  const moons = (front: boolean) => (f.slim ? [] : [[2.75, 0.54, 0.07, 0], [3.15, 0.44, 0.045, 2.4], [2.55, 0.6, 0.038, 4.2]]).forEach(([k, v, r, at]) => { const q = at - t * v, z = Math.sin(q); if (z > 0 !== front) return; const a = Math.cos(q) * R * k, b = z * R * k * 0.2; put(c, ball("#fff", "#ecd3b8", "#5e3820"), X + a * Math.cos(tilt) - b * Math.sin(tilt), Y + a * Math.sin(tilt) + b * Math.cos(tilt), r * s * (1 + z * 0.15)); });
  moons(false); half(Math.PI); put(c, ball("#ffe9c8", "#e39a52", "#3d1404"), X, Y, R);
  c.save(); c.beginPath(); c.arc(X, Y, R * 0.995, 0, TAU); c.clip(); c.translate(X, Y); c.rotate(tilt); for (let i = 0; i < 9; i++) { const o = -0.8 + i * 0.2; line(c, i % 2 ? "rgb(255 240 214 / .17)" : "rgb(110 42 8 / .2)", R * (0.07 + 0.05 * rnd(i, 3.3))); c.beginPath(); c.ellipse(0, o * R - R * 0.1, R * 1.1, R * 0.2, 0, 0, Math.PI); c.stroke(); } { const q = t * 0.25, z = Math.cos(q); if (z > 0) { c.fillStyle = "rgb(255 244 224 / .4)"; c.beginPath(); c.ellipse(Math.sin(q) * R * 0.9, R * (0.24 + 0.1 * z), R * 0.09 * z, R * 0.06, 0, 0, TAU); c.fill(); } } c.restore();
  const sh = c.createRadialGradient(X - R * 0.45, Y - R * 0.5, R * 0.5, X - R * 0.2, Y - R * 0.2, R * 1.45); sh.addColorStop(0, "rgb(20 4 0 / 0)"); sh.addColorStop(1, "rgb(20 4 0 / .8)"); c.fillStyle = sh; c.beginPath(); c.arc(X, Y, R, 0, TAU); c.fill(); half(0); moons(true);
};

export const PHYSICS = { daynight, magnet, motion, quantum, energy, sound, heat, space } satisfies Record<string, Scene>;
