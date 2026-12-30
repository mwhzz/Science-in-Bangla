import { ball, dot, glow, gridBack, label, line, MATH_FONT, mod, poly, put, ring, rnd, seg, snug, soft, spot, TAU, text, type Scene } from "../draw";

const SKY = "120 180 255", ICE = "190 224 255";
const pearl = () => ball("#ffffff", "#9cc8ff", "#1d4fa8");

/** এক থেকে পাঁচ: ঘনকের সিঁড়ি, আলোটা এক ধাপ করে গোনে */
const count: Scene = (c, f, t) => {
  gridBack(c, f); const { X, Y, s, P } = spot(f), u = s * 0.216, now = mod(t * 0.8, 6);
  put(c, glow(SKY), X, Y, s * 1.7, 0.5);
  const iso = (x: number, y: number, z: number): [number, number] => [X + (x - y) * u * 0.866 + u * 1.75, Y + (x + y) * u * 0.42 - z * u * 0.94 + u * 1.55];
  poly(c, [iso(-0.4, -0.4, 0), iso(1.4, -0.4, 0), iso(1.4, 5.4, 0), iso(-0.4, 5.4, 0)]); c.fillStyle = "rgb(3 14 52 / .3)"; c.fill();
  for (let i = 0; i < 5; i++) {
    const lit = soft(1.2 - Math.abs(now - 0.6 - i) * 1.4);
    for (let z = 0; z < 5 - i; z++) {
      const face = (p: [number, number, number][], col: string) => { poly(c, p.map((q) => iso(...q))); c.fillStyle = col; c.fill(); line(c, "rgb(255 255 255 / .5)", 1); c.stroke(); };
      c.lineJoin = "round"; const g = 0.05, a = g, b = 1 - g, k = lit * 40;
      face([[a, i + b, z + a], [b, i + b, z + a], [b, i + b, z + b], [a, i + b, z + b]], `rgb(${74 + k} ${138 + k} ${238} / .96)`);
      face([[b, i + a, z + a], [b, i + b, z + a], [b, i + b, z + b], [b, i + a, z + b]], `rgb(${34 + k} ${88 + k} ${196 + k} / .96)`);
      face([[a, i + a, z + b], [b, i + a, z + b], [b, i + b, z + b], [a, i + b, z + b]], `rgb(${182 + k} ${216 + k * 0.8} 255 / .98)`);
    }
    const [x, y] = iso(0.5, i + 0.5, 5 - i); put(c, glow(ICE), x, y - u * 0.62, u * (0.8 + lit * 0.7), 0.35 + lit * 0.6); label(c, "৫৪৩২১"[i], x, y - u * 0.6, u * (0.62 + lit * 0.16), "#fff");
  }
  if (!f.slim) for (let i = 0; i < 3; i++) { const [x, y] = P(-1.3 + i * 0.3, -0.5 + 0.22 * i + 0.04 * Math.sin(t + i)); put(c, pearl(), x, y, s * (0.075 + i * 0.012), 0.85); }
};

/** ছয় সমান ভাগের পিৎজা, এক টুকরো আলাদা হচ্ছে */
const pie: Scene = (c, f, t) => {
  gridBack(c, f); const { X, Y, s } = spot(snug(f, 0.95, 0.1)), cx = X - s * 0.22, R = s * 0.8, out = 0.13 + 0.09 * (0.5 - 0.5 * Math.cos(t * 0.9));
  put(c, glow(SKY), cx, Y, s * 1.7, 0.5); c.fillStyle = "rgb(3 14 52 / .32)"; c.beginPath(); c.ellipse(cx, Y + s * 0.09, R * 1.03, R * 1.01, 0, 0, TAU); c.fill();
  dot(c, cx, Y, R * 1.09, "rgb(255 255 255 / .1)"); line(c, "rgb(255 255 255 / .4)", 1.4); ring(c, cx, Y, R * 1.09);
  for (let k = 0; k < 6; k++) {
    const a = (k * TAU) / 6 - TAU / 6, b = a + TAU / 6, m = (a + b) / 2, o = k === 0 ? out * s * 1.6 : 0, x = cx + Math.cos(m) * o, y = Y + Math.sin(m) * o;
    const wedge = (r: number) => { c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, a, b); c.closePath(); };
    c.save(); if (k === 0) { c.shadowColor = "rgb(3 14 52 / .5)"; c.shadowBlur = s * 0.14; c.shadowOffsetY = s * 0.05; } wedge(R); c.fillStyle = "#6fa6f2"; c.fill(); c.restore();
    c.save(); wedge(R); c.clip();
    const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, k ? "#e3f0ff" : "#fff"); g.addColorStop(0.84, k ? "#b9d8ff" : "#eaf4ff"); g.addColorStop(0.85, "#5b93e6"); g.addColorStop(0.93, "#a9cdfb"); g.addColorStop(1, "#4f86da"); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2);
    for (let i = 0; i < 7; i++) { const q = a + 0.16 + rnd(i + k * 9, 3.7) * (TAU / 6 - 0.32), r = R * (0.26 + 0.5 * rnd(i + k * 9, 8.3)); if (i < 3) { dot(c, x + Math.cos(q) * r, y + Math.sin(q) * r, s * 0.062, "#3f78d2"); dot(c, x + Math.cos(q) * r - s * 0.01, y + Math.sin(q) * r - s * 0.012, s * 0.048, "#6d9fec"); } else dot(c, x + Math.cos(q) * r, y + Math.sin(q) * r, s * 0.018, "rgb(255 255 255 / .85)"); }
    c.restore(); wedge(R); line(c, "rgb(10 34 105 / .75)", 2.4); c.stroke();
  }
  if (f.slim) return;
  const x = X + s * 1.2, y = Y + s * 0.24, p = s * 0.3; label(c, "১", x, y - p * 0.62, p, "#fff"); line(c, "#fff", 2.6); c.lineCap = "round"; seg(c, x - p * 0.45, y, x + p * 0.45, y); label(c, "৬", x, y + p * 0.74, p, "#fff");
};

/** দাঁড়িপাল্লা: একদিকে অজানা x, অন্যদিকে তিনটা বল */
const balance: Scene = (c, f, t) => {
  gridBack(c, f); const { X, Y, s, P } = spot(snug(f, 0.75)), q = 0.075 * Math.sin(t * 1.1) * (0.6 + 0.4 * Math.sin(t * 0.37)), L = s * 0.92, py = Y - s * 0.56;
  put(c, glow(SKY), X, Y - s * 0.1, s * 1.8, 0.5); c.lineCap = "round"; c.lineJoin = "round";
  c.fillStyle = "rgb(3 14 52 / .3)"; c.beginPath(); c.ellipse(X, Y + s * 0.82, s * 0.62, s * 0.06, 0, 0, TAU); c.fill();
  const g = c.createLinearGradient(X - s * 0.06, 0, X + s * 0.06, 0); g.addColorStop(0, "#5f9bee"); g.addColorStop(0.4, "#fff"); g.addColorStop(1, "#3f78d2");
  poly(c, [P(-0.035, -0.5), P(0.035, -0.5), P(0.06, 0.68), P(-0.06, 0.68)]); c.fillStyle = g; c.fill(); poly(c, [P(-0.1, 0.66), P(0.1, 0.66), P(0.42, 0.8), P(-0.42, 0.8)]); c.fillStyle = g; c.fill();
  for (const d of [-1, 1]) {
    const x = X + d * L * Math.cos(q), y = py + d * L * Math.sin(q), pw = s * 0.4, by = y + s * 0.78;
    line(c, "rgb(255 255 255 / .6)", 1.3); seg(c, x, y, x - pw, by); seg(c, x, y, x + pw, by); seg(c, x, y, x, by);
    if (d < 0) { const w = s * 0.42; c.fillStyle = "rgb(255 255 255 / .2)"; const h = c.createLinearGradient(x - w / 2, by - w, x + w / 2, by); h.addColorStop(0, "#e6f1ff"); h.addColorStop(1, "#5c97ee"); c.fillStyle = h; c.beginPath(); c.roundRect(x - w / 2, by - w, w, w, w * 0.18); c.fill(); line(c, "#fff", 1.4); c.stroke(); text(c, "x", x, by - w * 0.53, w * 0.78, "#0d2f7d", MATH_FONT); }
    else for (const [a, b] of [[-0.17, 0], [0.17, 0], [0, -0.28]]) put(c, pearl(), x + a * s, by - s * 0.165 + b * s, s * 0.165);
    const h = c.createLinearGradient(0, by, 0, by + s * 0.2); h.addColorStop(0, "#d5e8ff"); h.addColorStop(1, "#3f7bdb"); c.fillStyle = h; c.beginPath(); c.moveTo(x - pw, by); c.quadraticCurveTo(x - pw * 0.6, by + s * 0.19, x, by + s * 0.19); c.quadraticCurveTo(x + pw * 0.6, by + s * 0.19, x + pw, by); c.closePath(); c.fill(); line(c, "#fff", 2); seg(c, x - pw, by, x + pw, by);
  }
  const bx = L * Math.cos(q), by = L * Math.sin(q); line(c, "rgb(140 196 255 / .35)", 11); seg(c, X - bx, py - by, X + bx, py + by); line(c, "#fff", 4.6); seg(c, X - bx, py - by, X + bx, py + by);
  for (const d of [-1, 1]) dot(c, X + d * bx, py + d * by, 5.5, "#fff"); put(c, glow(ICE), X, py, s * 0.26, 0.9); put(c, pearl(), X, py, s * 0.09);
};

/** ছায়া মেপে গাছের উচ্চতা: সূর্য, গাছের মাথা আর ছায়ার শেষ মাথা সবসময় এক রেখায় */
const triangle: Scene = (c, f, t) => {
  gridBack(c, f); const { s, P } = spot(snug(f, 0.82, 0.19)), gy = 0.66, tx = 0.42, H = 1.02, q = 0.62 + 0.13 * Math.sin(t * 0.4), sh = H / Math.tan(q), tip = tx - sh, top = gy - H, sun = P(tx + 0.64 * Math.cos(q), top - 0.64 * Math.sin(q));
  put(c, glow("255 240 200"), ...sun, s * 0.62, 0.9); put(c, ball("#fffef6", "#fff0c4", "#ffd886"), ...sun, s * 0.12);
  c.fillStyle = "rgb(3 14 52 / .3)"; c.fillRect(0, P(0, gy)[1], f.w, f.h); line(c, "rgb(255 255 255 / .75)", 2); seg(c, 0, P(0, gy)[1], f.w, P(0, gy)[1]);
  poly(c, [P(tip, gy), P(tx, gy), P(tx, top)]); const g = c.createLinearGradient(...P(tip, 0), ...P(tx, 0)); g.addColorStop(0, "rgb(190 224 255 / .5)"); g.addColorStop(1, "rgb(190 224 255 / .06)"); c.fillStyle = g; c.fill();
  c.lineCap = "round"; line(c, "rgb(3 14 52 / .5)", 7); seg(c, ...P(tip, gy + 0.03), ...P(tx, gy + 0.03));
  // গাছ
  line(c, "#d5e8ff", s * 0.05); seg(c, ...P(tx, gy), ...P(tx, gy - 0.45)); line(c, "#d5e8ff", s * 0.022); seg(c, ...P(tx, gy - 0.3), ...P(tx - 0.13, gy - 0.47)); seg(c, ...P(tx, gy - 0.34), ...P(tx + 0.13, gy - 0.5));
  for (const [x, y, r] of [[-0.17, 0.56, 0.17], [0.17, 0.56, 0.17], [-0.1, 0.72, 0.18], [0.12, 0.74, 0.17], [0, 0.84, 0.18]]) put(c, ball("#f3f9ff", "#7fb4f7", "#1b4aa6"), ...P(tx + x + 0.008 * Math.sin(t * 1.3 + x * 9), gy - y), s * r);
  line(c, "rgb(255 240 200 / .95)", 2.2); c.setLineDash([7, 6]); c.lineDashOffset = t * -14; seg(c, ...sun, ...P(tip, gy)); c.setLineDash([]);
  const o = P(tip, gy), r = s * 0.34; c.beginPath(); c.moveTo(...o); c.arc(...o, r, -q, 0); c.closePath(); c.fillStyle = "rgb(255 240 200 / .28)"; c.fill(); line(c, "#fff", 1.8); c.beginPath(); c.arc(...o, r, -q, 0); c.stroke(); text(c, "θ", o[0] + r * 1.36 * Math.cos(q / 2), o[1] - r * 1.36 * Math.sin(q / 2), s * 0.17, "#fff", MATH_FONT);
  const hx = tx + 0.52; line(c, "rgb(255 255 255 / .85)", 1.5); if (!f.slim) { seg(c, ...P(hx, gy - 0.02), ...P(hx, top)); seg(c, ...P(hx - 0.05, top), ...P(hx + 0.05, top)); text(c, "h", ...P(hx + 0.13, gy - H / 2), s * 0.19, "#fff", MATH_FONT); } seg(c, ...P(tip, gy + 0.13), ...P(tx, gy + 0.13)); seg(c, ...P(tip, gy + 0.09), ...P(tip, gy + 0.17)); seg(c, ...P(tx, gy + 0.09), ...P(tx, gy + 0.17));
  dot(c, ...o, 5, "#fff");
};

/** বক্ররেখা, তার স্পর্শক আর নিচের ক্ষেত্রফল */
const curve: Scene = (c, f, t) => {
  gridBack(c, f); const { s, P } = spot(snug(f, 0.77, -0.04)), y = (x: number) => 0.62 - 0.26 * (x + 1.15) ** 2 * 0.86, x0 = 0.05 + 0.62 * Math.sin(t * 0.55), slope = -0.52 * 0.86 * (x0 + 1.15), n = 13, a = -1.15, b = 1.05;
  put(c, glow(SKY), ...P(0.4, 0.1), s * 1.6, 0.5); line(c, "rgb(255 255 255 / .55)", 1.8); c.lineCap = "round"; seg(c, ...P(-1.32, 0.66), ...P(1.4, 0.66)); seg(c, ...P(-1.2, 0.78), ...P(-1.2, -0.86));
  for (let i = 0; i < n; i++) { const w = (b - a) / n, x = a + i * w, h = y(x + w / 2), [px, py] = P(x, h), H = P(0, 0.65)[1] - py, lit = soft(1 - Math.abs(x + w / 2 - x0) * 2.2), g = c.createLinearGradient(0, py, 0, py + H); g.addColorStop(0, `rgb(190 224 255 / ${0.42 + lit * 0.45})`); g.addColorStop(1, "rgb(120 180 255 / .1)"); c.fillStyle = g; c.fillRect(px + 1, py, w * s - 2, H); line(c, "rgb(255 255 255 / .34)", 1); c.strokeRect(px + 1, py, w * s - 2, H); }
  const trace = () => { c.beginPath(); for (let x = -1.15; x <= 1.3; x += 0.05) c.lineTo(...P(x, y(x))); }; trace(); line(c, "rgb(140 196 255 / .3)", 12); c.stroke(); trace(); line(c, "#fff", 3.6); c.stroke();
  const d = 0.62 / Math.hypot(1, slope); line(c, "rgb(255 240 200 / .95)", 2.4); seg(c, ...P(x0 - d, y(x0) - d * slope), ...P(x0 + d, y(x0) + d * slope)); const [px, py] = P(x0, y(x0)); c.setLineDash([3, 6]); line(c, "rgb(255 255 255 / .8)", 1.5); seg(c, px, py, px, P(0, 0.66)[1]); c.setLineDash([]); put(c, glow("255 240 200"), px, py, s * 0.24, 0.95); dot(c, px, py, 6.5, "#fff");
  text(c, "f(x)", ...P(0.72, -0.72), s * 0.17, "#fff", MATH_FONT);
};

/** উলামের সর্পিল: ১ থেকে প্যাঁচিয়ে লেখা সংখ্যা, মৌলিকগুলো জ্বলে আর কোনাকুনি সারি বানায় */
const SPIRAL = (() => { const o: { x: number; y: number; n: number; p: boolean }[] = []; let x = 0, y = 0, dx = 1, dy = 0, run = 1, left = 1, turn = 0; for (let n = 1; n <= 729; n++) { let p = n > 1; for (let d = 2; d * d <= n; d++) if (n % d === 0) { p = false; break; } o.push({ x, y, n, p }); x += dx; y += dy; if (--left === 0) { [dx, dy] = [dy, -dx]; if (++turn % 2 === 0) run++; left = run; } } return o; })();
const primes: Scene = (c, f, t) => {
  gridBack(c, f); const { X, Y, s } = spot(f), g = s * 0.118, w = mod(t * 90, 900); put(c, glow(SKY), X, Y, s * 1.6, 0.6);
  for (const o of SPIRAL) { const x = X + o.x * g, y = Y + o.y * g, d = Math.hypot(o.x, o.y), a = Math.max(0, 1 - d / 17.5), lit = soft(1 - Math.abs(o.n - w) / 60); if (o.p) { put(c, glow(ICE), x, y, g * (0.95 + lit), a * (0.55 + lit * 0.4)); dot(c, x, y, g * (0.3 + lit * 0.1), `rgb(255 255 255 / ${(a * 0.98).toFixed(3)})`); } else dot(c, x, y, g * 0.13, `rgb(190 224 255 / ${(a * (0.32 + lit * 0.5)).toFixed(3)})`); }
  line(c, "rgb(255 255 255 / .9)", 2); ring(c, X, Y, g * 0.42);
};

/** কম্পাস দিয়ে আঁকা ষড়ভুজ: একই ব্যাসার্ধের বৃত্ত দিয়ে সমান ছয় ভাগ */
const compass: Scene = (c, f, t) => {
  gridBack(c, f); const { X, Y, s } = spot(f), cx = X, cy = Y + s * 0.04, R = s * 0.46, step = mod(t * 0.55, 8), k0 = Math.floor(step), at = (k: number): [number, number] => [cx + R * Math.cos((k * TAU) / 6 - TAU / 12), cy + R * Math.sin((k * TAU) / 6 - TAU / 12)];
  put(c, glow(SKY), cx, cy, s * 1.7, 0.55); for (let k = 0; k < 6; k++) { dot(c, ...at(k), R, "rgb(190 224 255 / .05)"); line(c, "rgb(190 224 255 / .5)", 1.4); ring(c, ...at(k), R); }
  dot(c, cx, cy, R, "rgb(190 224 255 / .12)"); line(c, "#fff", 2.4); ring(c, cx, cy, R); poly(c, [0, 1, 2, 3, 4, 5].map(at)); const g = c.createLinearGradient(cx, cy - R, cx, cy + R); g.addColorStop(0, "rgb(255 255 255 / .38)"); g.addColorStop(1, "rgb(120 180 255 / .16)"); c.fillStyle = g; c.fill(); c.lineJoin = "round"; line(c, "#fff", 3.2); c.stroke();
  line(c, "rgb(255 255 255 / .5)", 1.3); for (let k = 0; k < 3; k++) seg(c, ...at(k), ...at(k + 3));
  c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R * 0.3, -TAU / 12, TAU / 12); c.closePath(); c.fillStyle = "rgb(255 240 200 / .5)"; c.fill(); text(c, "60°", cx + R * 0.54, cy, R * 0.2, "#fff");
  const o = at(Math.min(k0, 5)), q = (Math.min(k0, 5) * TAU) / 6 + TAU / 3 + soft(step - k0) * (TAU / 3), pen: [number, number] = [o[0] + R * Math.cos(q), o[1] + R * Math.sin(q)]; line(c, "rgb(255 240 200 / .95)", 3); c.lineCap = "round"; c.beginPath(); c.arc(...o, R, (Math.min(k0, 5) * TAU) / 6 + TAU / 3, q); c.stroke(); line(c, "rgb(255 240 200 / .7)", 1.6); seg(c, ...o, ...pen); put(c, glow("255 240 200"), ...pen, s * 0.17, 0.95); dot(c, ...pen, 5, "#fff");
  for (let k = 0; k < 6; k++) dot(c, ...at(k), 4.6, "#fff"); dot(c, cx, cy, 4, "#fff");
};

/** গ্যালটন বোর্ড: এলোমেলো পড়া বল থেকে ঘণ্টার মতো রেখা */
const galton: Scene = (c, f, t) => {
  gridBack(c, f); const { s, P } = spot(snug(f, 0.95)), rows = 8, g = 0.155, top = -0.86, step = 0.105, base = 0.86, B = [1, 8, 28, 56, 70, 56, 28, 8, 1]; put(c, glow(SKY), ...P(0, 0), s * 1.6, 0.5);
  for (let r = 0; r < rows; r++) for (let k = 0; k <= r; k++) { const p = P((k - r / 2) * g, top + r * step); dot(c, ...p, s * 0.02, "rgb(255 255 255 / .85)"); }
  const H = (v: number) => (v / 70) * 0.62;
  B.forEach((v, i) => { const [x, y] = P((i - 4) * g - g * 0.42, base - H(v)), h = H(v) * s, q = c.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, "#e6f2ff"); q.addColorStop(1, "#3f7fe4"); c.fillStyle = q; c.beginPath(); c.roundRect(x, y, g * 0.84 * s, h, [s * 0.025, s * 0.025, 0, 0]); c.fill(); });
  line(c, "rgb(255 255 255 / .75)", 2); c.lineCap = "round"; seg(c, ...P(-1.05, base), ...P(1.05, base));
  c.beginPath(); for (let x = -1; x <= 1; x += 0.04) c.lineTo(...P(x, base - 0.045 - 0.62 * Math.exp(-((x / g) ** 2) / 4))); line(c, "rgb(255 240 200 / .3)", 9); c.stroke(); line(c, "rgb(255 240 200 / .95)", 2.6); c.stroke();
  for (let i = 0; i < 7; i++) { const life = t * 0.32 + i / 7, id = Math.floor(life) * 7 + i, p = mod(life, 1) * (rows + 3), r = Math.min(rows, Math.floor(p)), u = p - Math.floor(p); let k = 0; for (let j = 0; j < r; j++) if (rnd(id * 13 + j, 5.17) > 0.5) k++; let x = (k - r / 2) * g, y = top - 0.09 + r * step; if (p < rows) { const d = rnd(id * 13 + r, 5.17) > 0.5 ? 1 : -1; x += (d * g * u) / 2; y += step * u * u - 0.05 * Math.sin(u * Math.PI); } else y += ((p - rows) / 3) ** 2 * (base - H(B[k]) - y - 0.04); const a = p > rows + 2.7 ? (rows + 3 - p) / 0.3 : 1; put(c, glow(ICE), ...P(x, y), s * 0.1, 0.7 * a); put(c, pearl(), ...P(x, y), s * 0.042, a); }
};

export const MATH = { count, pie, balance, triangle, curve, primes, compass, galton } satisfies Record<string, Scene>;

