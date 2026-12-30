import { arrow, ball, dot, glow, hexBack, line, mod, put, ring, rnd, seg, snug, soft, spot, TAU, text, type C, type Scene } from "../draw";

const ROSE = "255 96 172", BLUSH = "255 214 234";
const O = () => ball("#ffc2dd", "#e23d8c", "#6f0a44"), H = () => ball("#ffffff", "#f6dbe8", "#b98aa2"), CC = () => ball("#d9b7cc", "#5b2447", "#1d0616");
/** তিন মাত্রার বিন্দুকে ঘুরিয়ে পর্দায় বসানো */
const turn = (x: number, y: number, z: number, a: number, b: number): [number, number, number] => { const X = x * Math.cos(a) + z * Math.sin(a), Z = z * Math.cos(a) - x * Math.sin(a); return [X, y * Math.cos(b) - Z * Math.sin(b), Z * Math.cos(b) + y * Math.sin(b)]; };
const stick = (c: C, a: [number, number], b: [number, number], w: number, k = 1) => { c.lineCap = "round"; line(c, `rgb(120 30 84 / ${0.9 * k})`, w * 1.35); seg(c, ...a, ...b); line(c, `rgb(255 214 234 / ${0.85 * k})`, w * 0.75); seg(c, ...a, ...b); };

/** রং মেশানো: হলুদ, নীল, লাল আর তাদের মাঝের নতুন রং */
const colors: Scene = (c, f, t) => {
  hexBack(c, f, t); const { X, Y, s } = spot(f), R = s * 0.5, near = 0.33 + 0.045 * Math.sin(t * 0.9), at = [0, 1, 2].map((k): [number, number] => { const q = -Math.PI / 2 + (k * TAU) / 3 + 0.08 * Math.sin(t * 0.5); return [X + Math.cos(q) * near * s * 1.12, Y + s * 0.08 + Math.sin(q) * near * s]; }); put(c, glow(ROSE), X, Y, s * 1.8, 0.5);
  const disc = (k: number) => { c.beginPath(); c.arc(...at[k], R, 0, TAU); }, fill = (ids: number[], col: string) => { c.save(); ids.slice(1).forEach((k) => { disc(k); c.clip(); }); disc(ids[0]); c.fillStyle = col; c.fill(); c.restore(); };
  c.save(); c.shadowColor = "rgb(20 2 14 / .5)"; c.shadowBlur = s * 0.2; c.shadowOffsetY = s * 0.07; ["#ffcf3a", "#3d8bff", "#f5486b"].forEach((k, i) => fill([i], k)); c.restore(); fill([0, 1], "#3cbf6c"); fill([0, 2], "#ff8a35"); fill([1, 2], "#8b4fe0"); fill([0, 1, 2], "#6b4152");
  for (const p of at) { const g = c.createRadialGradient(p[0] - R * 0.35, p[1] - R * 0.45, 0, ...p, R); g.addColorStop(0, "rgb(255 255 255 / .5)"); g.addColorStop(0.5, "rgb(255 255 255 / .06)"); g.addColorStop(1, "rgb(255 255 255 / 0)"); c.fillStyle = g; c.beginPath(); c.arc(...p, R, 0, TAU); c.fill(); line(c, "rgb(255 255 255 / .6)", 1.8); ring(c, ...p, R); }
  if (f.slim) return;
  [["#ffcf3a", -1.28, -0.42], ["#3d8bff", 1.3, 0.3], ["#f5486b", -1.12, 0.5], ["#3cbf6c", 1.12, -0.46]].forEach(([col, x, y], i) => { const px = X + (x as number) * s, py = Y + ((y as number) + 0.05 * Math.sin(t * 1.1 + i * 2)) * s, r = s * (0.07 + 0.02 * (i % 3)); dot(c, px, py, r, col as string); dot(c, px - r * 0.3, py - r * 0.35, r * 0.28, "rgb(255 255 255 / .75)"); });
};

/** কার্বন পরমাণু: ৬ প্রোটন, ৬ নিউট্রন, খোলসে ২ আর ৪ ইলেকট্রন */
const NUC = Array.from({ length: 12 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 12, q = i * 2.39996, r = Math.sqrt(1 - y * y); return [Math.cos(q) * r, y, Math.sin(q) * r]; });
const atom: Scene = (c, f, t) => {
  hexBack(c, f, t); const { X, Y, s } = spot(snug(f, 0.88)); put(c, glow(ROSE), X, Y, s * 1.8, 0.6);
  const shells = [[0.52, 0.2, 2, 1.1], [1.12, 0.36, 4, 0.55]].map(([a, b, n, v], k) => ({ a: a * s, b: b * s, n, v, rot: k ? -0.22 : 0.3 }));
  const pt = (o: (typeof shells)[0], q: number): [number, number] => { const x = o.a * Math.cos(q), y = o.b * Math.sin(q); return [X + x * Math.cos(o.rot) - y * Math.sin(o.rot), Y + x * Math.sin(o.rot) + y * Math.cos(o.rot)]; };
  const arc = (o: (typeof shells)[0], from: number, a: number) => { c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(...pt(o, from + (i / 40) * Math.PI)); line(c, `rgb(255 214 234 / ${a})`, 1.7); c.stroke(); };
  const electrons = (front: boolean) => shells.forEach((o) => { for (let i = 0; i < o.n; i++) { const q = t * o.v + (i * TAU) / o.n; if (Math.sin(q) > 0 !== front) continue; for (let k = 16; k > 0; k--) { line(c, `rgb(255 214 234 / ${(0.7 * (1 - k / 16) ** 1.5).toFixed(3)})`, 3 * (1 - k / 18)); seg(c, ...pt(o, q - k * 0.035), ...pt(o, q - (k - 1) * 0.035)); } const p = pt(o, q); put(c, glow(BLUSH), ...p, s * 0.16, 0.9); put(c, ball("#fff", "#ffd3e8", "#d14b92"), ...p, s * 0.055); } });
  shells.forEach((o) => arc(o, Math.PI, 0.38)); electrons(false); put(c, glow("255 150 200"), X, Y, s * 0.6, 0.9);
  NUC.map(([x, y, z], i) => ({ p: turn(x, y, z, t * 0.4, 0.4), i })).sort((a, b) => a.p[2] - b.p[2]).forEach(({ p, i }) => put(c, i % 2 ? O() : H(), X + p[0] * s * 0.155, Y + p[1] * s * 0.155, s * 0.105)); shells.forEach((o) => arc(o, 0, 0.8)); electrons(true);
};

/** টাইট্রেশন: ফোঁটায় ফোঁটায় ক্ষার পড়ছে, দ্রবণ গোলাপি হয়ে উঠছে */
const flask: Scene = (c, f, t) => {
  hexBack(c, f, t); const { s, P } = spot(f), lv = 0.34, bot = 0.86, W = 0.56, k = mod(t * 0.7, 1), pink = 0.5 - 0.5 * Math.cos(t * 0.3 + 1.6); put(c, glow(ROSE), ...P(0, 0.4), s * 1.6, 0.6); c.lineCap = c.lineJoin = "round";
  c.fillStyle = "rgb(20 2 14 / .3)"; c.beginPath(); c.ellipse(...P(0, bot + 0.02), s * 0.74, s * 0.055, 0, 0, TAU); c.fill();
  // বিউরেট
  const [bx, by] = P(-0.085, -1.2), bw = 0.17 * s, bh = 0.98 * s, fillTop = 0.3 * bh; c.fillStyle = "rgb(255 255 255 / .12)"; c.fillRect(bx, by, bw, bh); c.fillStyle = "rgb(255 214 234 / .55)"; c.fillRect(bx, by + fillTop, bw, bh - fillTop); line(c, "rgb(255 255 255 / .9)", 2.6); seg(c, bx, by, bx, by + bh); seg(c, bx + bw, by, bx + bw, by + bh); for (let i = 0; i < 9; i++) { line(c, "rgb(255 255 255 / .8)", 1.4); seg(c, bx, by + fillTop + i * s * 0.075, bx + bw * (i % 3 ? 0.35 : 0.6), by + fillTop + i * s * 0.075); }
  line(c, "#fff", 2.6); c.beginPath(); c.moveTo(bx, by + bh); c.lineTo(...P(-0.022, -0.1)); c.moveTo(bx + bw, by + bh); c.lineTo(...P(0.022, -0.1)); c.stroke(); line(c, "#ffc2dd", s * 0.05); seg(c, ...P(-0.15, -0.17), ...P(0.15, -0.17));
  // পাত্র ও দ্রবণ
  const [x, y] = P(-W, lv), w = W * 2 * s, h = (bot - lv) * s, g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, `rgb(255 ${Math.round(210 - pink * 90)} ${Math.round(232 - pink * 40)} / ${0.45 + pink * 0.45})`); g.addColorStop(1, `rgb(${Math.round(214 - pink * 24)} 50 140 / ${0.35 + pink * 0.6})`);
  c.save(); c.beginPath(); c.roundRect(x, P(0, -0.12)[1], w, (bot + 0.12) * s, [0, 0, s * 0.12, s * 0.12]); c.fillStyle = "rgb(255 255 255 / .07)"; c.fill(); c.clip(); c.beginPath(); for (let i = -1; i <= 1.01; i += 0.05) c.lineTo(...P(i * W, lv + 0.02 * Math.exp(-Math.abs(i) * 4) * Math.sin(t * 9 - Math.abs(i) * 14) * (1 - k))); c.lineTo(...P(W, bot)); c.lineTo(...P(-W, bot)); c.closePath(); c.fillStyle = g; c.fill();
  for (let i = 0; i < 26; i++) { const p = mod(k * 0.9 + rnd(i, 3.3), 1), a = rnd(i, 7.7) * TAU; put(c, glow("242 60 150"), ...P(Math.cos(a) * 0.32 * p + 0.03 * Math.sin(t * 2 + i), lv + 0.05 + p * 0.36 * (0.5 + rnd(i, 5.2))), s * (0.07 + p * 0.12), 0.5 * (1 - p)); } c.fillStyle = "rgb(255 255 255 / .3)"; c.beginPath(); c.ellipse(...P(0, lv), W * s, s * 0.035, 0, 0, TAU); c.fill(); c.restore();
  line(c, "rgb(255 255 255 / .92)", 3.6); c.beginPath(); c.moveTo(...P(-W - 0.07, -0.14)); c.lineTo(...P(-W, -0.1)); c.lineTo(...P(-W, bot - 0.12)); c.quadraticCurveTo(...P(-W, bot), ...P(-W + 0.12, bot)); c.lineTo(...P(W - 0.12, bot)); c.quadraticCurveTo(...P(W, bot), ...P(W, bot - 0.12)); c.lineTo(...P(W, -0.12)); c.stroke(); line(c, "rgb(255 255 255 / .4)", 5); seg(c, ...P(-W + 0.09, 0.06), ...P(-W + 0.09, 0.66)); for (let i = 0; i < 4; i++) { line(c, "rgb(255 255 255 / .8)", 1.8); seg(c, ...P(W - 0.02, 0.7 - i * 0.17), ...P(W - 0.16, 0.7 - i * 0.17)); }
  // ফোঁটা
  const dy = -0.06 + (lv + 0.04) * k * k, r = s * 0.034 * Math.min(1, k * 5); const [px, py] = P(0, dy); c.fillStyle = "#ffe3f0"; c.beginPath(); c.moveTo(px, py - r * 2.3); c.quadraticCurveTo(px + r * 1.3, py - r * 0.2, px + r, py + r * 0.2); c.arc(px, py + r * 0.2, r, 0, Math.PI); c.quadraticCurveTo(px - r * 1.3, py - r * 0.2, px, py - r * 2.3); c.fill();
};

/** বেনজিন: ছয় কার্বনের বলয়, ওপরে-নিচে ছড়ানো ইলেকট্রনের মেঘ */
const benzene: Scene = (c, f, t) => {
  hexBack(c, f, t); const { X, Y, s } = spot(snug(f, 0.92)), a = t * 0.35, tilt = 1.02 + 0.12 * Math.sin(t * 0.4), R = 0.56, at = (k: number, r: number, lift = 0): [number, number, number] => { const q = (k * TAU) / 6 + a, x = r * Math.cos(q), z = r * Math.sin(q); return [X + x * s, Y + (z * Math.cos(tilt) - lift * Math.sin(tilt)) * s * 1.25, z]; };
  put(c, glow(ROSE), X, Y, s * 1.8, 0.6); const cloud = (lift: number) => { for (let i = 0; i < 40; i++) { const [x, y] = at((i / 40) * 6, R * 0.9, lift); put(c, glow("255 130 196"), x, y, s * 0.19, 0.26); } c.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = at((i / 40) * 6, R * 0.8, lift); c.lineTo(x, y); } line(c, "rgb(255 226 240 / .75)", 2); c.stroke(); for (let i = 0; i < 3; i++) { const [x, y] = at(i * 2 + t * (lift > 0 ? 1.6 : -1.6), R * 0.8, lift); put(c, glow("255 240 248"), x, y, s * 0.13, 1); } };
  cloud(-0.24); const items: { z: number; d: () => void }[] = []; for (let k = 0; k < 6; k++) { const p = at(k, R), n = at(k + 1, R), h = at(k, R * 1.78); items.push({ z: (p[2] + n[2]) / 2 - 0.02, d: () => stick(c, [p[0], p[1]], [n[0], n[1]], s * 0.055) }, { z: (p[2] + h[2]) / 2 - 0.02, d: () => stick(c, [p[0], p[1]], [h[0], h[1]], s * 0.04) }, { z: p[2], d: () => { const r = s * 0.15 * (1 + p[2] * 0.25); put(c, CC(), p[0], p[1], r); text(c, "C", p[0], p[1], r * 0.95, "rgb(255 255 255 / .92)"); } }, { z: h[2], d: () => { const r = s * 0.1 * (1 + h[2] * 0.25); put(c, H(), h[0], h[1], r); text(c, "H", h[0], h[1], r, "#7c2a56"); } }); } items.sort((u, v) => u.z - v.z).forEach((i) => i.d()); cloud(0.24);
};

/** পর্যায় সারণি: আসল গড়নটাই, আলোটা এক দল থেকে আরেক দলে যায় */
const CELLS = (() => { const o: [number, number, number][] = []; let z = 1; const rows = [[1, 18], [1, 2, 13, 14, 15, 16, 17, 18], [1, 2, 13, 14, 15, 16, 17, 18]]; rows.forEach((r, y) => r.forEach((g) => o.push([g, y, z++]))); for (let y = 3; y < 7; y++) for (let g = 1; g <= 18; g++) o.push([g, y, z++]); return o; })();
const table: Scene = (c, f, t) => {
  hexBack(c, f, t); const { X, Y, s } = spot(f), w = Math.min(s * 0.183, (f.w * 0.94) / 18), h = w * 1.18, x0 = X - w * 9, y0 = Y - h * 3.5, lit = mod(t * 2.2, 26); put(c, glow(ROSE), X, Y, s * 1.9, 0.6);
  for (const [g, y] of CELLS) { const k = soft(1 - Math.abs(g - lit) / 2.6), block = g <= 2 ? 0 : g >= 13 ? 2 : 1, px = x0 + (g - 1) * w, py = y0 + y * h - k * h * 0.13, noble = g === 18, col = noble ? "255 232 244" : block === 0 ? "255 158 206" : block === 1 ? "222 84 160" : "255 112 182"; c.fillStyle = `rgb(${col} / ${(noble ? 0.7 : block === 1 ? 0.5 : 0.68) + k * 0.3})`; c.beginPath(); c.roundRect(px + 1, py + 1, w - 2.4, h - 2.4, w * 0.16); c.fill(); if (k > 0.05) { line(c, `rgb(255 255 255 / ${(k * 0.95).toFixed(2)})`, 1.6); c.stroke(); } }
  const show = [[1, 2, "Na"], [18, 2, "Ar"], [14, 1, "C"], [16, 1, "O"], [1, 0, "H"], [11, 3, "Cu"], [8, 3, "Fe"], [17, 2, "Cl"], [2, 3, "Ca"], [11, 5, "Au"]] as const; for (const [g, y, n] of show) { const k = soft(1 - Math.abs(g - lit) / 2.6), px = x0 + (g - 0.5) * w, py = y0 + (y + 0.5) * h - k * h * 0.13; text(c, n, px, py, w * 0.6, g === 18 ? "#7c2a56" : "#fff"); }
};

/** খাবার লবণের কেলাস: প্রতিটা Na⁺ এর চারপাশে Cl⁻ */
const lattice: Scene = (c, f, t) => {
  hexBack(c, f, t); const { X, Y, s } = spot(f), g = 0.46, a = t * 0.3, b = 0.42 + 0.08 * Math.sin(t * 0.5); put(c, glow(ROSE), X, Y, s * 1.8, 0.65); type N = { p: [number, number, number]; i: number[] }; const N: N[] = []; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) N.push({ p: turn(x * g, y * g, z * g, a, b), i: [x, y, z] });
  const items: { z: number; d: () => void }[] = []; for (const n of N) { const k = 1 + n.p[2] * 0.22, x = X + n.p[0] * s * k, y = Y + n.p[1] * s * k, cl = mod(n.i[0] + n.i[1] + n.i[2], 2) === 0, dim = 0.62 + 0.38 * ((n.p[2] + 0.8) / 1.6); for (const m of N) { const d = m.i.map((v, j) => v - n.i[j]); if (d.filter((v) => v === 1).length === 1 && d.filter(Boolean).length === 1) { const q = 1 + m.p[2] * 0.22; items.push({ z: (n.p[2] + m.p[2]) / 2 - 0.03, d: () => { line(c, `rgb(255 214 234 / ${(0.55 * dim).toFixed(2)})`, 2.2); seg(c, x, y, X + m.p[0] * s * q, Y + m.p[1] * s * q); } }); } } items.push({ z: n.p[2], d: () => { const r = s * (cl ? 0.155 : 0.095) * k; put(c, cl ? O() : ball("#ffffff", "#ffe6f1", "#c48aa8"), x, y, r); if (n.p[2] > 0.1) text(c, cl ? "Cl⁻" : "Na⁺", x, y, r * (cl ? 0.62 : 0.72), cl ? "#fff" : "#7c2a56"); } }); } items.sort((u, v) => u.z - v.z).forEach((i) => i.d());
};

/** মিথেন পোড়া: বাঁয়ে যত পরমাণু, ডানেও ঠিক তত (CH₄ + 2O₂ → CO₂ + 2H₂O) */
type A = [number, number, number, "C" | "H" | "O"];
const CH4: A[] = [[-0.14, -0.13, 0.085, "H"], [0.14, -0.13, 0.085, "H"], [0, 0, 0.145, "C"], [-0.13, 0.14, 0.085, "H"], [0.13, 0.14, 0.085, "H"]], O2: A[] = [[-0.1, 0, 0.125, "O"], [0.1, 0, 0.125, "O"]], CO2: A[] = [[-0.21, 0, 0.125, "O"], [0.21, 0, 0.125, "O"], [0, 0, 0.14, "C"]], H2O: A[] = [[-0.12, 0.1, 0.085, "H"], [0.12, 0.1, 0.085, "H"], [0, 0, 0.13, "O"]];
const reaction: Scene = (c, f, t) => {
  hexBack(c, f, t); const { X, Y, s, P } = spot(snug(f, 0.74)), pic = { C: CC, H, O }; put(c, glow(ROSE), X, Y, s * 1.7, 0.5); put(c, glow("255 190 160"), X, Y, s * (0.72 + 0.05 * Math.sin(t * 5)), 0.85); for (let i = 0; i < 16; i++) { const p = mod(t * 0.4 + rnd(i, 3.3), 1), q = rnd(i, 8.1) * TAU; put(c, glow("255 224 196"), X + Math.cos(q) * p * s * 0.55, Y + Math.sin(q) * p * s * 0.45, s * 0.045 * (1 - p * 0.5), Math.sin(p * Math.PI)); }
  arrow(c, X - s * 0.25, Y, s * 0.5, 0, "#fff", 4);
  const mols: [A[], number, number, number][] = [[CH4, -1.02, -0.44, 1], [O2, -0.72, 0.18, 1], [O2, -1.12, 0.62, 1], [CO2, 1, -0.5, -1], [H2O, 0.72, 0.14, -1], [H2O, 1.18, 0.54, -1]]; mols.forEach(([m, x, y, side], i) => { const q = 0.3 * Math.sin(t * 0.7 + i * 2), co = Math.cos(q), si = Math.sin(q), [ox, oy] = P(x + 0.05 * side * Math.sin(t * 0.8 + i), y + 0.04 * Math.sin(t + i * 1.7)); m.forEach(([a, b, r, k]) => { const px = ox + (a * co - b * si) * s, py = oy + (a * si + b * co) * s; put(c, pic[k](), px, py, r * s); text(c, k, px, py + 1, r * s, k === "H" ? "#7c2a56" : "rgb(255 255 255 / .95)"); }); });
};

export const CHEMISTRY = { colors, atom, flask, benzene, table, lattice, reaction } satisfies Record<string, Scene>;
