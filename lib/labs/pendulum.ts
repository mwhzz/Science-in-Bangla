import { arrow, ball, dot, glow, line, put, ring, rnd, seg, starsBack, TAU, text, MATH_FONT, type C, type Stage } from "../draw";
import { bn } from "../format";
import { box, mini, clamp, near, label, type Sim } from "./sim";

export const PLACES = [{ n: "পৃথিবী", at: "পৃথিবীতে", g: 9.81 }, { n: "মঙ্গল", at: "মঙ্গলে", g: 3.71 }, { n: "চাঁদ", at: "চাঁদে", g: 1.62 }];
/** ছোট দোলার সূত্র */
export const period = (cm: number, g: number) => TAU * Math.sqrt(cm / 100 / g);
export type PendulumP = { L: number; place: number; run: boolean; force: boolean; report: (T: number | null, amp: number) => void; release: () => void };

const RAD = Math.PI / 180, MAX = 75 * RAD, REACH = 1.2, SPAN = 7;

/** যে গ্রহে আছি তার আকাশ আর মাটি */
export function land(c: C, f: Stage, t: number, place: number, sun = -0.72) {
  const { x, y, s, w, h } = f, top = y + s * 0.56;
  const hill = (base: number, amp: number, k: number, a: string, b: string) => {
    const g = c.createLinearGradient(0, base - amp, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g;
    c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 48; i++) { const u = i / 48; c.lineTo(u * w, base - amp * (0.5 + 0.5 * Math.sin(u * 7 * k + k * 3)) - amp * 0.35 * Math.sin(u * 17 * k)); } c.lineTo(w, h); c.fill();
  };
  if (place === 0) {
    starsBack(c, f, t, 46); put(c, glow("255 176 90"), x + s * sun, top - s * 0.02, s * 1.5, 0.75); put(c, ball("#fff3d6", "#ffd08a", "#ff9d3c"), x + s * sun, top - s * 0.1, s * 0.15);
    for (let i = 0; i < 4; i++) { const u = ((rnd(i, 12.9) + t * 0.004 * (1 + i * 0.3)) % 1.2) - 0.1, cy = y - s * (0.62 - i * 0.24); c.fillStyle = "rgb(255 220 186 / .11)"; c.beginPath(); for (let k = 0; k < 4; k++) { const q = u * w + (k - 1.5) * s * 0.13, z = cy - (k % 2) * s * 0.03; c.moveTo(q + s * 0.14, z); c.ellipse(q, z, s * 0.14, s * (0.036 + 0.022 * (k % 2)), 0, 0, TAU); } c.fill(); }
    hill(top, s * 0.13, 0.8, "#8a4317", "#3a1706"); hill(top + s * 0.1, s * 0.09, 1.3, "#5c2a0d", "#1f0b03");
    for (let i = 0; i < Math.min(9, w / s / 0.55); i++) { const tx = rnd(i, 45.1) * w, ty = top + s * 0.1, k = s * (0.05 + 0.035 * rnd(i, 9.7)); line(c, "#2a1005", k * 0.24); seg(c, tx, ty + k, tx, ty - k); dot(c, tx, ty - k * 1.5, k, "#3a1a08"); dot(c, tx - k * 0.6, ty - k, k * 0.7, "#321506"); dot(c, tx + k * 0.6, ty - k, k * 0.7, "#321506"); }
  } else if (place === 1) {
    starsBack(c, f, t, 70); put(c, glow("255 120 60"), x, top + s * 0.1, s * 2.4, 0.5); put(c, ball("#f7dcc4", "#c08a66", "#5a3520"), x - s * 0.84, y - s * 0.62, s * 0.055); put(c, ball("#f7dcc4", "#a87656", "#4a2a18"), x - s * 0.6, y - s * 0.74, s * 0.03);
    for (const [u, k] of [[0.1, 0.3], [0.32, 0.18], [0.83, 0.26]]) { c.fillStyle = "#7d3110"; c.beginPath(); c.moveTo(u * w - s * k, top + s * 0.1); c.lineTo(u * w - s * k * 0.62, top - s * k * 0.7); c.lineTo(u * w + s * k * 0.5, top - s * k * 0.7); c.lineTo(u * w + s * k, top + s * 0.1); c.fill(); }
    hill(top + s * 0.03, s * 0.08, 0.7, "#b5501f", "#5a1e08"); hill(top + s * 0.14, s * 0.07, 1.2, "#8a3512", "#2c0d03");
    for (let i = 0; i < 16; i++) { c.fillStyle = "rgb(60 20 6 / .7)"; c.beginPath(); c.ellipse(rnd(i, 71.3) * w, top + s * (0.16 + 0.3 * rnd(i, 23.4)), s * (0.012 + 0.024 * rnd(i, 5.5)), s * 0.012, 0, 0, TAU); c.fill(); }
  } else {
    c.fillStyle = "rgb(0 0 0 / .4)"; c.fillRect(0, 0, w, h); starsBack(c, f, t, 150);
    const ex = x - s * 0.74, ey = y - s * 0.52, r = s * 0.17; put(c, glow("140 190 255"), ex, ey, r * 2.3, 0.45); put(c, ball("#cfe6ff", "#3f7fd0", "#0c2450"), ex, ey, r);
    c.save(); c.beginPath(); c.arc(ex, ey, r * 0.98, 0, TAU); c.clip(); c.fillStyle = "rgb(150 205 130 / .75)"; for (const [a, b, q, z] of [[-0.35, -0.3, 0.4, 0.26], [0.3, 0.1, 0.28, 0.4], [-0.2, 0.55, 0.3, 0.2]]) { c.beginPath(); c.ellipse(ex + a * r, ey + b * r, q * r, z * r, 0.5, 0, TAU); c.fill(); } c.fillStyle = "rgb(255 255 255 / .6)"; for (const [a, b, q] of [[0.1, -0.55, 0.5], [-0.3, 0.12, 0.45], [0.3, 0.55, 0.36]]) { c.beginPath(); c.ellipse(ex + a * r, ey + b * r, q * r, r * 0.07, 0.15, 0, TAU); c.fill(); } c.restore();
    hill(top + s * 0.06, s * 0.05, 0.6, "#a8927f", "#3a2d25");
    for (let i = 0; i < 13; i++) { const u = rnd(i, 33.3) * w, v = rnd(i, 8.8), cy = top + s * (0.11 + 0.32 * v), q = s * (0.03 + 0.09 * v); c.fillStyle = "rgb(40 28 20 / .55)"; c.beginPath(); c.ellipse(u, cy, q, q * 0.3, 0, 0, TAU); c.fill(); line(c, "rgb(255 236 214 / .4)", 1.4); c.beginPath(); c.ellipse(u, cy + q * 0.05, q, q * 0.3, 0, 0.15, Math.PI - 0.15); c.stroke(); }
  }
}

export function makePendulum(): Sim<PendulumP> {
  let th = 22 * RAD, om = 0, L = 0, g = 0, show = 0, time = 0, held = false, hover = false, place = -1, fade = 1, was = -1, ups: number[] = [];
  let past: [number, number][] = [];
  const pivot = (f: Stage): [number, number] => [f.x, f.y - f.s * 0.9];
  const bob = (f: Stage): [number, number, number] => { const [x, y] = pivot(f), l = (show / 200) * REACH * f.s; return [x + l * Math.sin(th), y + l * Math.cos(th), l]; };
  const amp = () => Math.acos(clamp(Math.cos(th) - (om * om * L) / 100 / (2 * g), -1, 1));
  const clear = (p: PendulumP) => { ups = []; p.report(null, 0); };
  const step = (dt: number, p: PendulumP) => {
    const n = 6, k = dt / n, w2 = g / (L / 100), acc = (q: number) => -w2 * Math.sin(q);
    for (let i = 0; i < n; i++) {
      const old = th; const a1 = acc(th), o2 = om + a1 * k / 2, a2 = acc(th + om * k / 2), o3 = om + a2 * k / 2, a3 = acc(th + o2 * k / 2), o4 = om + a3 * k, a4 = acc(th + o3 * k);
      th += (k / 6) * (om + 2 * o2 + 2 * o3 + o4); om += (k / 6) * (a1 + 2 * a2 + 2 * a3 + a4); time += k;
      // মাঝখান পেরোনোর মুহূর্ত থেকে আসল দোলনকাল মাপা
      if (old < 0 && th >= 0) { ups.push(time - k * (th / (th - old))); if (ups.length > 1) p.report(ups[ups.length - 1] - ups[ups.length - 2], amp()); if (ups.length > 6) ups.shift(); }
    }
  };
  return {
    over: (x, y, f) => { const [a, b] = bob(f); hover = Math.hypot(x - a, y - b) < Math.max(34, f.s * 0.15); return hover ? "grab" : ""; },
    grab: (x, y, f, p) => { const [a, b] = bob(f); if (Math.hypot(x - a, y - b) > Math.max(38, f.s * 0.17)) return false; held = true; om = 0; clear(p); return true; },
    drag: (x, y, f) => { const [a, b] = pivot(f); th = clamp(Math.atan2(x - a, y - b), -MAX, MAX); om = 0; },
    drop: (p) => { held = false; past = []; p.release(); },
    draw(c, f, t, dt, p) {
      const G = PLACES[p.place].g;
      if (!L) { L = p.L; g = G; show = L; place = p.place; /* গ্রাফটা যেন খালি না লাগে, তাই আগের কয়েক সেকেন্ড আগেই চালানো */ for (let i = 0; p.run && i < SPAN * 60; i++) { step(1 / 60, p); past.push([time, th]); } }
      // দৈর্ঘ্য বা গ্রহ বদলালেও দোলার কোণ একই থাকে, তাই তুলনাটা ন্যায্য হয়
      if (L !== p.L || g !== G) { om *= Math.sqrt((G / p.L) / (g / L)); L = p.L; g = G; clear(p); past = []; }
      if (place !== p.place) { was = place; place = p.place; fade = 0; }
      show = near(show, L, dt, 9); fade = Math.min(1, fade + dt * 2);
      if (p.run && !held) step(dt, p);
      if ((p.run && !held && dt > 0) || !past.length) { past.push([time, th]); while (past.length && past[0][0] < time - SPAN) past.shift(); }

      const { s } = f;
      if (fade < 1 && was >= 0) land(c, f, t, was); c.save(); c.globalAlpha = fade; land(c, f, t, place); c.restore();
      const [X, Y] = pivot(f), [bx, by, l] = bob(f), A = Math.abs(held ? th : amp());

      // চাঁদা আর মাপকাঠি
      const R = s * 0.235, ink = "rgb(30 12 4 / .8)"; line(c, "rgb(255 236 214 / .5)", 1.2); c.beginPath(); c.arc(X, Y, R, Math.PI / 2 - MAX, Math.PI / 2 + MAX); c.stroke();
      for (let d = -70; d <= 70; d += 10) { const q = d * RAD, k = d % 30 ? 0.94 : 0.88; seg(c, X + R * Math.sin(q), Y + R * Math.cos(q), X + R * k * Math.sin(q), Y + R * k * Math.cos(q)); }
      c.fillStyle = "rgb(255 196 120 / .2)"; c.beginPath(); c.moveTo(X, Y); c.arc(X, Y, R, Math.PI / 2 - A, Math.PI / 2 + A); c.closePath(); c.fill();
      label(c, `${bn(Math.round(A / RAD))}°`, X + s * 0.33, Y + s * 0.085, s * 0.062, "#fff", ink);
      c.setLineDash([3, 7]); line(c, "rgb(255 236 214 / .42)", 1.4); seg(c, X, Y, X, Y + REACH * s + s * 0.06); c.setLineDash([]);
      for (let k = 50; k <= 200; k += 50) { const yy = Y + (k / 200) * REACH * s; line(c, "rgb(255 236 214 / .6)", 1.6); seg(c, X - s * 0.028, yy, X + s * 0.028, yy); if (!p.force) label(c, bn(k), X - s * 0.1, yy, s * 0.05, "rgb(255 240 222 / .85)"); }

      // বলের ফেলে আসা পথ
      c.lineCap = "round"; for (let i = Math.max(1, past.length - 46); i < past.length; i++) { const k = 1 - (past.length - i) / 46, q = past[i - 1][1], r = past[i][1]; line(c, `rgb(255 200 130 / ${(0.5 * k * k).toFixed(3)})`, s * 0.075 * k); seg(c, X + l * Math.sin(q), Y + l * Math.cos(q), X + l * Math.sin(r), Y + l * Math.cos(r)); }

      // কাঠামো
      const bar = c.createLinearGradient(0, Y - s * 0.05, 0, Y + s * 0.03); bar.addColorStop(0, "#fff0dc"); bar.addColorStop(0.35, "#d99a5e"); bar.addColorStop(1, "#5a2a0c"); c.fillStyle = bar; box(c, X - s * 0.42, Y - s * 0.055, s * 0.84, s * 0.07, s * 0.035); c.fill();
      line(c, "rgb(255 244 230 / .95)", Math.max(1.6, s * 0.009)); seg(c, X, Y, bx, by); put(c, ball("#fff", "#f0c79a", "#7a4218"), X, Y, s * 0.034);

      // বল
      const r = s * 0.082; put(c, glow("255 170 80"), bx, by, r * (held || hover ? 4.6 : 3.7), 0.85); put(c, ball("#ffe9c9", "#ff9a34", "#a53a02"), bx, by, r);
      if (held || hover) { line(c, "rgb(255 255 255 / .85)", 2); ring(c, bx, by, r * 1.42); }
      if (held === false && !p.force && time < SPAN + 4 && f.zoom === 1) { const q = 0.5 + 0.5 * Math.sin(t * 4); line(c, `rgb(255 255 255 / ${0.25 + 0.35 * q})`, 1.6); ring(c, bx, by, r * (1.5 + q * 0.4)); }

      if (p.force) {
        const k = s * 0.24, ten = (Math.cos(th) + (om * om * L) / 100 / g) * k, v = (om * Math.sqrt(L / 100 / g)) * s * 0.4;
        arrow(c, bx, by, 0, k, "#ffd9b0", s * 0.014); label(c, "ওজন", bx, by + k + s * 0.055, s * 0.055, "#ffe6cb", ink);
        arrow(c, bx, by, -Math.sin(th) * ten, -Math.cos(th) * ten, "#fff", s * 0.014); label(c, "টান", bx - Math.sin(th) * ten + s * 0.1, by - Math.cos(th) * ten, s * 0.055, "#fff", ink);
        if (Math.abs(v) > s * 0.03) { arrow(c, bx, by, Math.cos(th) * v, -Math.sin(th) * v, "#ffc247", s * 0.014); label(c, "বেগ", bx + Math.cos(th) * (v + Math.sign(v) * s * 0.1), by - Math.sin(th) * (v + Math.sign(v) * s * 0.1), s * 0.055, "#ffd98a", ink); }
      }

      if (mini()) return;
      // সময়ের সঙ্গে কোণ
      const gx = f.x - s * 1.0, gw = s * 2, gy = f.y + s * 0.6, gh = s * 0.36, my = gy + gh * 0.5, px = (q: number) => gx + gw * (1 - (time - q) / SPAN);
      c.fillStyle = "rgb(18 6 2 / .62)"; box(c, gx, gy, gw, gh, s * 0.06); c.fill(); line(c, "rgb(255 230 204 / .22)", 1); c.stroke(); seg(c, gx + s * 0.04, my, gx + gw - s * 0.04, my);
      const top = Math.max(A, 12 * RAD), high = gh * 0.22; c.save(); box(c, gx, gy, gw, gh, s * 0.06); c.clip();
      line(c, "#ffb45e", Math.max(2, s * 0.011)); c.lineJoin = "round"; c.beginPath(); past.forEach(([q, v], i) => { const yy = my - (v / top) * high; if (i) c.lineTo(px(q), yy); else c.moveTo(px(q), yy); }); c.stroke(); c.restore();
      if (past.length > 1) { const [q, v] = past[past.length - 1]; put(c, glow("255 190 110"), px(q) - 2, my - (v / top) * high, s * 0.09); dot(c, px(q) - 2, my - (v / top) * high, s * 0.018, "#fff"); }
      const n = ups.length; if (n > 1 && ups[n - 2] > time - SPAN + 0.1) { const a = px(ups[n - 2]), b = px(ups[n - 1]), yy = gy + gh * 0.12; line(c, "rgb(255 255 255 / .8)", 1.4); seg(c, a, yy, b, yy); seg(c, a, yy - 4, a, yy + 4); seg(c, b, yy - 4, b, yy + 4); c.fillStyle = "#2a1006"; const tw = s * 0.07; c.fillRect((a + b) / 2 - tw / 2, yy - tw / 2, tw, tw); text(c, "T", (a + b) / 2, yy, s * 0.065, "#fff", MATH_FONT); }
      label(c, "কোণ ↕", gx + s * 0.13, gy + gh * 0.87, s * 0.045, "rgb(255 236 214 / .75)"); label(c, "সময় →", gx + gw - s * 0.13, gy + gh * 0.87, s * 0.045, "rgb(255 236 214 / .75)");
    },
  };
}
