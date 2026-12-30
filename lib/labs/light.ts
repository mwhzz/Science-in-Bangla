import { dot, glow, line, mod, poly, put, ring, seg, starsBack, TAU, type C, type Stage } from "../draw";
import { bn } from "../format";
import { box, clamp, label, mini, near, tall, no, tile, type Sim } from "./sim";

export type Trip = "in" | "out" | "pipe";
export type LightP = { step: Trip; mat: number; deg: number; run: boolean; aim: (deg: number) => void };
/** প্রতিসরাঙ্ক: সোডিয়ামের হলুদ আলোর জন্য প্রচলিত মান */
export const MATS = [{ n: 1.33, name: "পানি" }, { n: 1.5, name: "কাচ" }, { n: 2.42, name: "হীরা" }];
const RAD = Math.PI / 180;
export const least = (step: Trip) => (step === "pipe" ? 20 : 0);
export const HIGHEST = 85;
/** স্নেলের সূত্র: n₁ থেকে n₂ তে ঢুকলে নতুন কোণ। null মানে বেরোতেই পারে না */
export const bend = (deg: number, a: number, b: number) => { const q = (a * Math.sin(deg * RAD)) / b; return q >= 1 ? null : Math.asin(q) / RAD; };
export const limit = (n: number) => Math.asin(1 / n) / RAD;
/** ফ্রেনেলের সূত্র: পিঠে পড়া আলোর কত ভাগ ফিরে যায় (সাধারণ, অসমবর্তিত আলো) */
export const back = (deg: number, a: number, b: number) => {
  const r = bend(deg, a, b); if (r === null) return 1; const i = Math.cos(deg * RAD), t = Math.cos(r * RAD);
  return (((a * i - b * t) / (a * i + b * t)) ** 2 + ((a * t - b * i) / (a * t + b * i)) ** 2) / 2;
};
/** দণ্ডটা তার আধা-পুরুত্বের দশ গুণ লম্বা। কয়বার দেয়ালে লাগে, শেষে কত ভাগ আলো পৌঁছায় */
export const LONG = 10;
export const travel = (deg: number, n: number) => { const q = Math.tan(deg * RAD), hits = q > LONG ? 0 : Math.floor((LONG - q) / (2 * q)) + 1; return { hits, left: back(deg, n, 1) ** hits }; };

const INK = "rgb(26 9 2 / .92)", SOFT = "rgb(255 238 216 / .86)";
type P2 = [number, number];

export function makeLight(): Sim<LightP> {
  let hot = false, held = false, deg = 0, first = true, flow = 0, was = "", fade = 1;
  const low = (f: Stage) => f.y - tall(f) * 0.16, rod = (f: Stage) => ({ x: f.x - f.s * 0.53, y: low(f), h: f.s * 0.14, L: f.s * 1.4 });
  /** লেজার কোথায় বসে, আর কোন বিন্দুর দিকে তাকায় */
  const lamp = (f: Stage, p: LightP, d: number): { at: P2; to: P2 } => {
    const a = d * RAD, r = f.s * 0.93; if (p.step === "in") return { at: [f.x - Math.sin(a) * r, f.y - Math.cos(a) * r], to: [f.x, f.y] }; if (p.step === "out") return { at: [f.x - Math.sin(a) * r, f.y + Math.cos(a) * r], to: [f.x, f.y] };
    const q = rod(f), k = f.s * 0.385; return { at: [q.x - Math.sin(a) * k, q.y - Math.cos(a) * k], to: [q.x, q.y] };
  };
  const over = (x: number, y: number, f: Stage, p: LightP) => { const [a, b] = lamp(f, p, p.deg).at; return Math.hypot(x - a, y - b) < Math.max(30, f.s * 0.13); };
  const aim = (x: number, y: number, f: Stage, p: LightP) => { const [a, b] = lamp(f, p, 0).to, dx = Math.max(0, a - x), dy = p.step === "out" ? y - b : b - y; if (Math.hypot(a - x, y - b) < f.s * 0.05) return; const d = Math.round(clamp(Math.atan2(dx, Math.max(dy, 0)) / RAD, least(p.step), HIGHEST)); if (d !== p.deg) p.aim(d); };

  /** এক টুকরো আলো। far: এ পর্যন্ত আলোর চলা পথ। ঘন জিনিসে আলোর ফোঁটাগুলো ধীরে চলে, তাই কাছাকাছি আসে */
  const ray = (c: C, s: number, a: P2, b: P2, power: number, n: number, far: number, end = 1) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), go = far + len * n; if (power < 0.004 || len < 0.5) return go; const k = Math.min(1, 0.16 + 0.84 * Math.sqrt(power)) * fade, w = Math.max(1.8, s * (mini() ? 0.024 : 0.013));
    const g = (q: string, z: number) => { const h = c.createLinearGradient(...a, ...b); h.addColorStop(0, `rgb(${q} / ${z * k})`); h.addColorStop(1, `rgb(${q} / ${z * k * end})`); return h; };
    c.lineCap = "butt"; for (const [q, z, m] of [["255 128 40", 0.16, 6], ["255 150 60", 0.42, 2.8], ["255 244 224", 1, 1]] as const) { c.strokeStyle = g(q, z); c.lineWidth = w * m; seg(c, ...a, ...b); }
    const gap = s * 0.17; for (let d = Math.ceil((far - flow * s) / gap) * gap + flow * s; d < go; d += gap) { const u = (d - far) / (go - far); put(c, glow("255 214 150"), a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, w * 4.2, 0.95 * k * (1 - (1 - end) * u)); }
    return go;
  };
  const laser = (c: C, s: number, [x, y]: P2, to: P2, t: number) => {
    const a = Math.atan2(to[1] - y, to[0] - x), k = s * (mini() ? 1.25 : 1); put(c, glow("255 160 80"), x, y, k * 0.2, hot || held ? 0.85 : 0.5); c.save(); c.translate(x, y); c.rotate(a);
    const g = c.createLinearGradient(0, -k * 0.045, 0, k * 0.045); g.addColorStop(0, "#fff0dc"); g.addColorStop(0.35, "#c9722f"); g.addColorStop(1, "#4a1a06"); c.fillStyle = g; box(c, -k * 0.11, -k * 0.045, k * 0.17, k * 0.09, k * 0.02); c.fill(); c.fillStyle = "#ffd9a6"; box(c, k * 0.06, -k * 0.028, k * 0.03, k * 0.056, k * 0.008); c.fill(); c.fillStyle = "rgb(40 14 4 / .7)"; for (const q of [-0.075, -0.05, -0.025]) { box(c, k * q, -k * 0.045, k * 0.01, k * 0.09, 0); c.fill(); } c.restore();
    if (mini()) return; const u = 0.5 + 0.5 * Math.sin(t * 4); line(c, `rgb(255 236 210 / ${hot || held ? 0.9 : 0.2 + 0.35 * u})`, 1.6); ring(c, x, y, s * (0.125 + (hot || held ? 0 : 0.012 * u)));
  };
  /** জিনিসটার গা: তিনটাই উষ্ণ কাচের মতো, ভেতরের নকশা আলাদা */
  const skin = (c: C, f: Stage, mat: number, t: number, x: number, y: number, r: number) => {
    if (mat === 0) { line(c, "rgb(255 236 210 / .16)", 1.4); for (let j = 1; j < 5; j++) { const Y = y + (r * j) / 5; poly(c, Array.from({ length: 41 }, (_, i): P2 => [x - r + (i / 40) * 2 * r, Y + Math.sin(i * 0.55 + t * 0.9 + j * 2) * r * 0.014]), false); c.stroke(); } for (let i = 0; i < 7; i++) { const u = mod(i * 0.37 + t * 0.05, 1); line(c, `rgb(255 244 228 / ${0.34 * Math.sin(u * Math.PI)})`, 1.2); ring(c, x + r * (((i * 0.53) % 1) * 1.1 - 0.55), y + r * (0.82 - u * 0.75), r * (0.012 + 0.008 * (i % 3))); } }
    else if (mat === 1) { line(c, "rgb(255 246 232 / .34)", r * 0.022); c.lineCap = "round"; c.beginPath(); c.arc(x, y, r * 0.9, 0.62 * Math.PI, 0.86 * Math.PI); c.stroke(); line(c, "rgb(255 246 232 / .2)", r * 0.012); c.beginPath(); c.arc(x, y, r * 0.84, 0.66 * Math.PI, 0.78 * Math.PI); c.stroke(); }
    else { const P = (q: number, k: number): P2 => [x + Math.cos(q) * r * k, y + Math.sin(q) * r * k], n = 8; for (let i = 0; i < n; i++) { const a = (i * Math.PI) / n, b = ((i + 1) * Math.PI) / n, m = (a + b) / 2; for (const [tri, k] of [[[P(a, 1), P(b, 1), P(m, 0.6)], i], [[P(a, 1), P(m, 0.6), P(a - Math.PI / n / 2, 0.6)], i + 3], [[P(m, 0.6), P(m + Math.PI / n, 0.6), [x, y]], i + 5]] as [P2[], number][]) { const z = 0.03 + 0.1 * (0.5 + 0.5 * Math.sin(k * 2.3 + t * 0.7)); c.fillStyle = `rgb(255 240 220 / ${z})`; poly(c, tri); c.fill(); line(c, "rgb(255 244 228 / .2)", 1); c.stroke(); } } }
  };
  const glass = (c: C, y0: number, y1: number, mat: number) => { const g = c.createLinearGradient(0, y0, 0, y1), k = [0.26, 0.2, 0.3][mat]; g.addColorStop(0, `rgb(255 206 150 / ${k})`); g.addColorStop(1, `rgb(255 150 70 / ${k * 0.42})`); return g; };

  return {
    over: (x, y, f, p) => { hot = over(x, y, f, p); return hot ? "grab" : ""; },
    grab: (x, y, f, p) => (held = over(x, y, f, p)),
    drag: aim, drop: () => { held = false; },
    tap: (x, y, f, p) => { const [a, b] = lamp(f, p, 0).to; if (x < a && Math.hypot(x - a, y - b) < f.s * 1.1 && (p.step === "out" ? y > b : y < b)) aim(x, y, f, p); },
    draw(c, f, t, dt, p) {
      const { s } = f, v = tall(f), small = mini(), n = MATS[p.mat].n, key = p.step + p.mat; if (key !== was) { was = key; fade = first ? 1 : 0.15; if (!first && deg < least(p.step)) deg = least(p.step); }
      fade = near(fade, 1, dt, 5); deg = first || small ? p.deg : near(deg, p.deg, dt, 16); if (Math.abs(deg - p.deg) < 0.05) deg = p.deg; first = false; if (p.run) flow += dt * 0.42;
      starsBack(c, f, t, 60); put(c, glow("255 150 70"), f.x, f.y, s * 1.5, 0.26); const { at, to } = lamp(f, p, deg), aimed = Math.atan2(to[1] - at[1], to[0] - at[0]), nose: P2 = [at[0] + Math.cos(aimed) * s * 0.09, at[1] + Math.sin(aimed) * s * 0.09];

      if (p.step === "pipe") {
        const { x, y, h, L } = rod(f), end = x + L, tan = Math.tan(deg * RAD), R = back(deg, n, 1), out = bend(deg, n, 1), body = () => { c.beginPath(); c.moveTo(x, y - h); c.lineTo(end, y - h); c.lineTo(end, y + h); c.lineTo(x, y + h); c.arc(x, y, h, Math.PI / 2, -Math.PI / 2); c.closePath(); };
        body(); c.fillStyle = "rgb(20 7 2 / .4)"; c.fill(); c.fillStyle = glass(c, y - h, y + h, p.mat); c.fill();
        c.save(); body(); c.clip(); if (p.mat === 2) for (let i = 0; i < 12; i++) { const q = x - h + (i * (L + h)) / 11; line(c, "rgb(255 244 228 / .14)", 1); seg(c, q, y - h, q + h, y); seg(c, q + h, y, q, y + h); } else { line(c, `rgb(255 246 232 / ${p.mat ? 0.3 : 0.14})`, Math.max(1.4, h * 0.07)); seg(c, x, y - h * 0.72, end - h, y - h * 0.72); } c.restore();
        let far = ray(c, s, nose, [x - Math.sin(deg * RAD) * h, y - Math.cos(deg * RAD) * h], 1, 1, 0), power = 1, X = x, Y = y, side = 1; const steps: [number, number][] = [[x, 1]]; far = ray(c, s, [x - Math.sin(deg * RAD) * h, y - Math.cos(deg * RAD) * h], [x, y], 1, n, far);
        for (let i = 0; i < 60; i++) {
          const wall = y + side * h, nx = X + Math.abs(wall - Y) * tan; if (nx >= end) { ray(c, s, [X, Y], [end, Y + (side * (end - X)) / tan], power, n, far); break; }
          far = ray(c, s, [X, Y], [nx, wall], power, n, far); if (out !== null) { const z = s * 0.34; ray(c, s, [nx, wall], [nx + Math.sin(out * RAD) * z, wall + side * Math.cos(out * RAD) * z], power * (1 - R), 1, far, 0); }
          else if (!small) put(c, glow("255 214 150"), nx, wall, s * 0.06, 0.8 * fade); power *= R; steps.push([nx, power]); X = nx; Y = wall; side = -side;
        }
        line(c, "rgb(255 240 220 / .62)", 1.5); body(); c.stroke();
        // শেষ মাথায় গায়ে লাগানো আলোর মাপক
        put(c, glow("255 206 130"), end + s * 0.05, y, s * 0.42 * Math.sqrt(power), 0.95 * fade); c.fillStyle = "#3a1607"; box(c, end, y - h * 1.25, s * 0.085, h * 2.5, s * 0.02); c.fill(); line(c, "rgb(255 220 178 / .7)", 1.4); c.stroke(); c.fillStyle = `rgb(255 226 170 / ${0.12 + 0.88 * power})`; box(c, end + s * 0.022, y - h * 0.9, s * 0.04, h * 1.8, s * 0.012); c.fill();
        laser(c, s, at, to, t); if (small) return;
        // লম্ব আর কোণ, প্রথম ধাক্কার জায়গায়
        const fx = x + h * tan; if (fx < end - h) { const fy = y + h, r = h * 1.05; line(c, "rgb(255 240 220 / .6)", 1.2); c.setLineDash([3, 4]); seg(c, fx, fy - h * 1.7, fx, fy + h * 1.6); c.setLineDash([]); c.beginPath(); c.arc(fx, fy, r, -Math.PI / 2 - deg * RAD, -Math.PI / 2); c.stroke(); label(c, `${bn(p.deg)}°`, fx, fy + h * 2.1, s * 0.066, "#fff", INK); }
        // দণ্ড ধরে কত আলো বাকি
        const g0 = f.y + v * 0.82, H = v * 0.3, G = (q: number) => g0 - H * q; steps.push([end, power]); const pts: P2[] = []; steps.forEach(([q, k], i) => { if (i) pts.push([q, G(steps[i - 1][1])]); pts.push([q, G(k)]); });
        const area = c.createLinearGradient(0, g0 - H, 0, g0); area.addColorStop(0, "rgb(255 180 96 / .55)"); area.addColorStop(1, "rgb(255 140 50 / .06)"); c.fillStyle = area; poly(c, [[x, g0], ...pts, [end, g0]]); c.fill(); line(c, "#ffe1b8", 2.2); poly(c, pts, false); c.stroke(); line(c, "rgb(255 238 216 / .45)", 1.3); seg(c, x, g0, end, g0);
        label(c, "দণ্ডের ভেতরে কত আলো বাকি", (x + end) / 2, g0 + s * 0.085, s * 0.056, SOFT, INK); label(c, bn("100%"), x - s * 0.13, G(1), s * 0.052, SOFT, INK); label(c, bn("0"), x - s * 0.07, g0, s * 0.052, SOFT, INK);
        return;
      }

      const { x, y } = f, R = s * 0.66, inside = p.step === "out", a = inside ? n : 1, b = inside ? 1 : n, r = bend(deg, a, b), part = back(deg, a, b), up = inside ? -1 : 1, D = (q: number, k: number, z: number): P2 => [x + Math.sin(q * RAD) * k, y + z * Math.cos(q * RAD) * k];
      if (!small) for (let i = 0; i < 36; i++) { const q = (i * TAU) / 36, big = i % 3 === 0; line(c, `rgb(255 232 204 / ${big ? 0.5 : 0.22})`, 1.2); seg(c, x + Math.sin(q) * R * 1.07, y - Math.cos(q) * R * 1.07, x + Math.sin(q) * R * (big ? 1.13 : 1.1), y - Math.cos(q) * R * (big ? 1.13 : 1.1)); }
      const disc = () => { c.beginPath(); c.arc(x, y, R, 0, Math.PI); c.closePath(); }; disc(); c.fillStyle = "rgb(20 7 2 / .4)"; c.fill(); c.fillStyle = glass(c, y, y + R, p.mat); c.fill(); c.save(); disc(); c.clip(); skin(c, f, p.mat, t, x, y, R); c.restore(); line(c, "rgb(255 240 220 / .7)", small ? 1.4 : 1.8); disc(); c.stroke();
      line(c, "rgb(255 240 220 / .5)", 1.3); c.setLineDash([4, 6]); seg(c, x, y - R * 1.02, x, y + R * 0.98); c.setLineDash([]);
      // আসা আলো, তারপর পিঠে পড়ে ভাগ: একটা ফেরে, একটা পেরোয়। গোল পিঠে লম্বভাবে পড়ে, তাই সেখানে বাঁকে না
      const rim: P2 = D(-deg, R, -up); let far = 0; if (inside) far = ray(c, s, nose, rim, 1, 1, 0); far = ray(c, s, inside ? rim : nose, [x, y], 1, a, far);
      const go = (q: number, z: number, k: number, m: number) => { const e = D(q, R, z); if (m > 1) { const w = ray(c, s, [x, y], e, k, m, far); ray(c, s, e, D(q, s * 0.93, z), k, 1, w, 0.1); } else ray(c, s, [x, y], D(q, s * 0.93, z), k, 1, far, 0.35); };
      go(deg, -up, part, a); if (r !== null) go(r, up, 1 - part, b); put(c, glow("255 226 180"), x, y, s * 0.1, 0.9 * fade); laser(c, s, at, to, t); if (small) return;
      const arc = (q: number, side: number, z: number, k: number) => { if (q < 1) return; line(c, "rgb(255 240 220 / .85)", 1.6); const m = z < 0 ? -Math.PI / 2 : Math.PI / 2, e = m + side * -z * q * RAD; c.beginPath(); c.arc(x, y, s * k, Math.min(m, e), Math.max(m, e)); c.stroke(); const word = `${bn(+q.toFixed(1))}°`, d = q > 62 ? q / 2 : q + 9 + word.length * 3.2, [X, Y] = D(side * d, s * (k + 0.13), z); label(c, word, X, Y, s * 0.066, "#fff", INK); };
      arc(deg, -1, -up, 0.24); if (r !== null) arc(r, 1, up, 0.24);
      const air = `বাতাস ${bn("1.00")}`, stuff = `${MATS[p.mat].name} ${bn(n.toFixed(2))}`, e = s * 0.5, h = s * 0.94; label(c, air, x + (inside ? -e : e), y - h, s * 0.06, SOFT, INK); label(c, stuff, x + (inside ? e : -e), y + h, s * 0.06, SOFT, INK);
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile<LightP>(makeLight, (t) => ({ step: "out", mat: 1, deg: 38 - 20 * Math.cos(t * 0.7), run: true, aim: no }), 1.02, -0.17);
