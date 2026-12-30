import { ball, dot, glow, gridBack, line, MATH_FONT, poly, put, ring, rnd, seg, starsBack, TAU, text, zoom, type Stage } from "../draw";
import { clamp, label, left, mini, near, no, tile, type Sim } from "./sim";

/** took: ধাক্কার কত সেকেন্ড পরে স্থির হলো (এখনো না হলে ০); round: নিয়ন্ত্রণ ছাড়া পুরো এক পাক ঘুরেছে; swing: ধাক্কার পর কত সেকেন্ড ধরে দুলছে */
export type Tell = { deg: number; moving: boolean; took: number; round: boolean; swing: number };
export type SatP = { on: boolean; brake: number; kick: number; tell: (r: Tell) => void };

// ---- হিসাব ----
// θ'' = −k θ − c θ'  (θ: লক্ষ্য থেকে কতটা ঘুরে গেছে)। মহাকাশে ঘর্ষণ নেই, তাই নিয়ন্ত্রণ বন্ধ থাকলে θ'' = ০।
export const W = 1.5, K = W * W, KICK = (102 * Math.PI) / 180, OK = 2, BEST = 40;
/** স্লাইডার ০–১০০ থেকে c; ৪০-এ ঠিক c = ২√k */
export const drag = (brake: number) => (2 * W * brake) / BEST;
const turn = (a: number) => a - TAU * Math.round(a / TAU);
export const step = (a: number, w: number, dt: number, on: boolean, brake: number): [number, number] => {
  const c = drag(brake), f = (x: number, v: number) => (on ? -K * x - c * v : 0), n = Math.max(1, Math.ceil(dt * 200)), h = dt / n;
  for (let i = 0; i < n; i++) { const k1 = f(a, w), k2 = f(a + (w * h) / 2, w + (k1 * h) / 2), k3 = f(a + (w * h) / 2 + (k1 * h * h) / 4, w + (k2 * h) / 2), k4 = f(a + w * h + (k2 * h * h) / 2, w + k3 * h); a = turn(a + w * h + ((k1 + k2 + k3) * h * h) / 6); w += ((k1 + 2 * k2 + 2 * k3 + k4) * h) / 6; }
  return [a, w];
};

const DEG = 180 / Math.PI, SPAN = 9, TOP = 80, ROCK = 0.45;

export function makeSatellite(): Sim<SatP> {
  let a = 0, w = 0, seen = -1, rock = -1, flash = 9, held = false, hot = false, from = 0, clock = 0, out = 0, since = 0, spun = 0, sent = "", kicked = false, gas = 0; const past: [number, number][] = [];
  const vs = (f: Stage) => f.s * (!mini() && f.y > f.h * 0.35 ? clamp((f.h / 2 - 34) / f.s, 1, 1.35) : 1);
  const mid = (f: Stage) => (mini() ? { x: f.x, y: f.y - f.s * 0.24, r: f.s * 0.3 } : { x: f.x - f.s * 0.54, y: f.y - vs(f) * 0.34, r: f.s * 0.24 });
  const calm = () => { since = 0; out = 0; spun = 0; kicked = false; };
  return {
    over: (x, y, f) => { const m = mid(f); hot = Math.hypot(x - m.x, y - m.y) < m.r * 1.9; return hot ? "grab" : ""; },
    grab: (x, y, f) => { const m = mid(f); if (Math.hypot(x - m.x, y - m.y) > m.r * 1.9) return false; held = true; w = 0; rock = -1; calm(); from = Math.atan2(y - m.y, x - m.x) - a; return true; },
    drag: (x, y, f) => { const m = mid(f); if (Math.hypot(x - m.x, y - m.y) > m.r * 0.25) a = turn(Math.atan2(y - m.y, x - m.x) - from); },
    drop: () => { held = false; },
    draw(c, f, t, dt, p) {
      const { s } = f, m = mid(f), V = vs(f), R = m.r;
      if (seen < 0) seen = p.kick; if (p.kick !== seen) { seen = p.kick; rock = 0; }
      if (rock >= 0) { rock += dt; if (rock >= ROCK) { rock = -1; flash = 0; w = clamp(w + KICK, -2 * KICK, 2 * KICK); calm(); kicked = true; } }
      flash += dt; const was = w; if (!held) { [a, w] = step(a, w, dt, p.on, p.brake); spun += Math.abs(w) * dt; }
      clock += dt; since += dt; const deg = a * DEG; if (Math.abs(deg) > OK) out = since;
      const moving = Math.abs(w) * DEG > 1.5 || Math.abs(deg) > OK, took = p.on && kicked && rock < 0 && since - out > 0.8 && !moving ? out : 0;
      const r: Tell = { deg: Math.round(deg), moving, took, round: !p.on && kicked && spun > TAU, swing: p.on && kicked && moving ? Math.floor(since) : 0 }, key = JSON.stringify(r); if (key !== sent) { sent = key; p.tell(r); }
      if (dt) past.push([clock, deg]); while (past.length && past[0][0] < clock - SPAN) past.shift();
      const push = held || !p.on ? 0 : -K * a - drag(p.brake) * was; gas = near(gas, clamp(push / 1.6, -1, 1), dt, 18);

      gridBack(c, f); starsBack(c, f, t, 70);
      // পৃথিবী আর তার ওপরের অ্যান্টেনা: স্যাটেলাইটের লক্ষ্য
      const er = s * 0.62, ex = m.x, ey = mini() ? f.y + s * 1.08 : f.y + V * 0.62 + er, top = ey - er; put(c, glow("110 180 255"), ex, ey, er * 1.75, 0.75); put(c, ball("#9fd2ff", "#2f74e0", "#0b2a78"), ex, ey, er);
      c.save(); c.beginPath(); c.arc(ex, ey, er, 0, TAU); c.clip(); c.fillStyle = "rgb(190 226 255 / .3)"; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(ex + (rnd(i, 3.1) - 0.5) * er * 1.8, ey - er * (0.95 - rnd(i, 9.7) * 1.1), er * (0.1 + 0.2 * rnd(i, 5.3)), er * (0.05 + 0.07 * rnd(i, 7.9)), 0.3, 0, TAU); c.fill(); } c.restore();
      const lock = Math.abs(deg) <= OK, by = top - s * 0.055; line(c, "#fff", Math.max(1.6, s * 0.01)); seg(c, ex, top + 2, ex, by + s * 0.02); c.fillStyle = "#eaf4ff"; c.beginPath(); c.arc(ex, by, s * 0.05, 0, Math.PI); c.fill(); if (lock) put(c, glow("160 225 255"), ex, by, s * 0.2, 0.7 + 0.3 * Math.sin(t * 5));
      line(c, "rgb(226 240 255 / .4)", 1.4); c.setLineDash([4, 7]); seg(c, m.x, m.y + R * 0.7, m.x, by - s * 0.03); c.setLineDash([]);

      // স্যাটেলাইট, নিজের অক্ষে ঘোরানো
      c.save(); c.translate(m.x, m.y); c.rotate(a);
      const far = by - m.y, g = c.createLinearGradient(0, R * 0.5, 0, far); g.addColorStop(0, `rgb(127 212 255 / ${lock ? 0.8 : 0.5})`); g.addColorStop(1, `rgb(127 212 255 / ${lock ? 0.35 : 0})`); c.fillStyle = g; poly(c, [[-R * 0.08, R * 0.6], [R * 0.08, R * 0.6], [s * 0.075, far], [-s * 0.075, far]]); c.fill();
      put(c, glow("120 180 255"), 0, 0, R * 1.9, hot || held ? 0.75 : 0.45);
      // ছোট জেট: যেদিকে ঘোরাতে চায় তার উল্টো দিকে গ্যাস ছাড়ে
      if (Math.abs(gas) > 0.03) for (const d of [-1, 1]) { const dir = -d * Math.sign(gas), h = R * (0.25 + 0.6 * Math.abs(gas)); put(c, glow("205 230 255"), d * R * 1.36, dir * (R * 0.2 + h * 0.5), h * 0.7, 0.9 * Math.min(1, Math.abs(gas) * 2)); c.fillStyle = `rgb(235 246 255 / ${(0.85 * Math.min(1, Math.abs(gas) * 2)).toFixed(2)})`; poly(c, [[d * R * 1.32, dir * R * 0.2], [d * R * 1.4, dir * R * 0.2], [d * R * 1.44, dir * (R * 0.2 + h)], [d * R * 1.28, dir * (R * 0.2 + h)]]); c.fill(); }
      line(c, "#cfe2ff", R * 0.07); seg(c, -R * 0.5, 0, R * 0.5, 0);
      for (const d of [-1, 1]) { const x = d > 0 ? R * 0.44 : -R * 1.44; const q = c.createLinearGradient(0, -R * 0.2, 0, R * 0.2); q.addColorStop(0, "#6fb2ff"); q.addColorStop(1, "#1c4fc0"); c.fillStyle = q; c.fillRect(x, -R * 0.21, R, R * 0.42); line(c, "rgb(226 240 255 / .8)", 1.2); c.strokeRect(x, -R * 0.21, R, R * 0.42); for (let i = 1; i < 4; i++) seg(c, x + (R * i) / 4, -R * 0.21, x + (R * i) / 4, R * 0.21); seg(c, x, 0, x + R, 0); }
      const b = c.createLinearGradient(-R * 0.3, 0, R * 0.3, 0); b.addColorStop(0, "#fff"); b.addColorStop(0.5, "#dcebff"); b.addColorStop(1, "#86a6e0"); c.fillStyle = b; c.beginPath(); c.roundRect(-R * 0.3, -R * 0.38, R * 0.6, R * 0.76, R * 0.08); c.fill(); c.fillStyle = "#16307c"; c.beginPath(); c.roundRect(-R * 0.17, -R * 0.22, R * 0.34, R * 0.26, R * 0.05); c.fill(); dot(c, 0, -R * 0.09, R * 0.07, lock ? "#a8f0ff" : "#c3a6ff");
      line(c, "#cfe2ff", R * 0.06); seg(c, 0, R * 0.38, 0, R * 0.5); c.fillStyle = "#eaf4ff"; c.beginPath(); c.ellipse(0, R * 0.62, R * 0.27, R * 0.17, 0, Math.PI, 0); c.fill(); c.restore();
      // ছোট পাথর এসে ডান ডানায় লাগে
      const hx = m.x + Math.cos(a) * R * 1.2, hy = m.y + Math.sin(a) * R * 1.2 - R * 0.2; if (rock >= 0) { const u = 1 - rock / ROCK, x = hx + s * 0.5 * u, y = hy - s * 0.75 * u; put(c, glow("200 220 255"), x, y, s * 0.09, 0.6); dot(c, x, y, s * 0.03, "#c9d6ee"); }
      if (flash < 0.5) for (let i = 0; i < 12; i++) { const q = i * 2.4, d = flash * s * (0.3 + 0.5 * rnd(i, 4.1)); put(c, glow("225 238 255"), hx + Math.cos(q) * d, hy + Math.sin(q) * d, s * 0.05, 1 - flash * 2); }
      if (zoom === 1 && !held) { line(c, `rgb(255 255 255 / ${hot ? 0.6 : 0.1 + 0.12 * (0.5 + 0.5 * Math.sin(t * 3))})`, 1.6); ring(c, m.x, m.y, R * 1.7); }
      if (mini()) return;

      // কতটা সরে গেছে, সময়ের সঙ্গে
      const gx = f.x + s * 0.1, gw = s * 0.86, gy = f.y - V * 0.1, gh = V * 0.56, X = (q: number) => gx + gw * (1 - (clock - q) / SPAN), Y = (d: number) => gy - (gh * d) / TOP, soft = "rgb(226 240 255 / .92)";
      c.fillStyle = "rgb(3 14 48 / .5)"; c.beginPath(); c.roundRect(gx, gy - gh, gw, gh * 2, s * 0.05); c.fill(); line(c, "rgb(226 240 255 / .3)", 1.3); c.stroke(); c.fillStyle = "rgb(127 212 255 / .22)"; c.fillRect(gx, Y(OK * 2), gw, Y(-OK * 2) - Y(OK * 2)); line(c, "rgb(127 212 255 / .85)", 1.5); c.setLineDash([5, 6]); seg(c, gx, gy, gx + gw, gy); c.setLineDash([]);
      c.save(); c.beginPath(); c.roundRect(gx, gy - gh, gw, gh * 2, s * 0.05); c.clip(); c.lineJoin = "round"; line(c, "#fff", s * 0.014); c.beginPath(); past.forEach(([q, d], i) => { if (!i || Math.abs(d - past[i - 1][1]) > 180) c.moveTo(X(q), Y(d)); else c.lineTo(X(q), Y(d)); }); c.stroke(); put(c, glow("150 215 255"), gx + gw, Y(deg), s * 0.14, 0.9); dot(c, gx + gw - s * 0.02, Y(deg), s * 0.026, "#fff"); c.restore();
      left(c, "কতটা সরেছে", gx, gy - gh - Math.max(s * 0.06, 12), s * 0.058, "#fff"); label(c, "লক্ষ্য", gx + Math.max(s * 0.11, 21), gy - Math.max(s * 0.055, 11), s * 0.05, "#7fd4ff", "rgb(3 14 48 / .9)"); label(c, "সময়", gx + gw / 2, gy + gh + Math.max(s * 0.075, 14), s * 0.058, soft);
      if (Math.abs(deg) > 6) { const u = R * 1.95, q = Math.PI / 2; line(c, "#fff", 1.8); c.beginPath(); c.arc(m.x, m.y, u, q, q + a, a < 0); c.stroke(); const mv = q + a / 2; text(c, "θ", m.x + Math.cos(mv) * (u + s * 0.07), m.y + Math.sin(mv) * (u + s * 0.07), s * 0.08, "#fff", MATH_FONT); }
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile(makeSatellite, (t) => ({ on: true, brake: 14, kick: Math.floor(t / 6), tell: no }), 1.02, -0.07);
