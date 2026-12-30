import { arrow, ball, dot, glow, line, put, seg, TAU, type C, type Stage } from "../draw";
import { bn } from "../format";
import { land, PLACES } from "./places";
import { box, mini, clamp, near, label, no, tile, type Sim } from "./sim";

const RAD = Math.PI / 180, X0 = -0.9, WIDE = 1.9, GY = 0.46;
/** একেক গ্রহে মাঠটা কত মিটার চওড়া দেখাবে */
export const FIELD = [110, 280, 640];
export const reach = (deg: number, v: number, g: number) => (v * v * Math.sin(2 * deg * RAD)) / g;
/** লক্ষ্যের মাঝখান থেকে এতটুকু এদিক-ওদিক হলেও লাগা ধরা হয় */
export const near2 = (place: number) => FIELD[place] * 0.022;
export type CannonP = { deg: number; v: number; place: number; shot: number; target: number; aim: (deg: number) => void; landed: (r: number, deg: number) => void };
type Shot = { deg: number; v: number; g: number; T: number; W: number; t: number; hit: boolean; done: boolean };

export function makeCannon(): Sim<CannonP> {
  let shot = -1, place = -1, deg = 0, goal = 0, aim = 0, kick = 0, boom = 9, shots: Shot[] = [];
  const base = (f: Stage): [number, number] => [f.x + X0 * f.s, f.y + (GY - 0.09) * f.s];
  return {
    over: (x, y, f) => { const [a, b] = base(f); return Math.hypot(x - a - f.s * 0.08, y - b) < f.s * 0.32 ? "grab" : ""; },
    grab: (x, y, f) => { const [a, b] = base(f); return Math.hypot(x - a - f.s * 0.08, y - b) < f.s * 0.32; },
    drag: (x, y, f, p) => { const [a, b] = base(f); if (Math.hypot(x - a, y - b) > f.s * 0.08) p.aim(Math.round(clamp(Math.atan2(b - y, x - a) / RAD, 10, 80))); },
    draw(c: C, f: Stage, t: number, dt: number, p: CannonP) {
      const { s } = f, g = PLACES[p.place].g;
      if (shot < 0) { shot = p.shot; deg = p.deg; goal = p.target; }
      if (place !== p.place) { place = p.place; shots = []; goal = aim = p.target; }
      if (aim !== p.target) { if (aim) shots = []; aim = p.target; } // নতুন লক্ষ্যে আগের পথগুলো আর লাগে না
      const go = shot !== p.shot; shot = p.shot; if (go) { shots = shots.filter((q) => q.done).slice(-3); shots.push({ deg: p.deg, v: p.v, g, T: (2 * p.v * Math.sin(p.deg * RAD)) / g, W: FIELD[p.place], t: 0, hit: false, done: false }); kick = 1; }
      deg = near(deg, p.deg, dt, 14); goal = near(goal, p.target, dt, 6); kick = near(kick, 0, dt, 5); boom += dt;
      const gy = f.y + GY * s, m = (WIDE * s) / FIELD[p.place], X = (k: number) => f.x + X0 * s + k * m, Y = (k: number) => gy - k * m, at = (q: Shot, k: number): [number, number] => [X(q.v * Math.cos(q.deg * RAD) * k), Y(q.v * Math.sin(q.deg * RAD) * k - (q.g * k * k) / 2)];

      land(c, f, t, p.place, 0.78);
      const field = c.createLinearGradient(0, gy, 0, f.h); field.addColorStop(0, ["#6b3412", "#8f3b14", "#857262"][p.place]); field.addColorStop(0.3, ["#3a1a08", "#4a1a07", "#463a31"][p.place]); field.addColorStop(1, "#120602"); c.fillStyle = field; c.fillRect(0, gy, f.w, f.h - gy); line(c, "rgb(255 226 190 / .6)", 1.6); seg(c, 0, gy, f.w, gy);
      const step = [20, 50, 100][p.place]; for (let k = 0; k * step <= FIELD[p.place]; k++) { const x = X(k * step); line(c, "rgb(255 236 214 / .75)", 1.5); seg(c, x, gy, x, gy + s * 0.035); label(c, bn(k * step), x, gy + s * 0.085, s * 0.048, "rgb(255 240 222 / .92)"); }

      // লক্ষ্য
      const tx = X(goal), R = s * 0.085; line(c, "#e9b581", s * 0.014); seg(c, tx - R * 0.5, gy, tx, gy - R * 2); seg(c, tx + R * 0.5, gy, tx, gy - R * 2); put(c, glow("255 210 140"), tx, gy - R * 1.6, R * 3, 0.5); [["#fff6ea", 1], ["#e2571c", 0.76], ["#fff6ea", 0.5], ["#e2571c", 0.26]].forEach(([q, k]) => dot(c, tx, gy - R * 1.6, R * (k as number), q as string));

      // আগের গোলার পথগুলোও থাকে, যাতে তুলনা করা যায়
      shots.forEach((q, i) => {
        const last = i === shots.length - 1; if (!q.done) { q.t += dt * Math.max(1, q.T / 2.3); if (q.t >= q.T) { q.t = q.T; q.done = true; const r = reach(q.deg, q.v, q.g); q.hit = Math.abs(r - p.target) <= near2(p.place); boom = 0; p.landed(r, q.deg); } }
        const n = 60, a = last ? 0.95 : 0.24 + 0.1 * i; c.save(); c.beginPath(); c.rect(0, 0, f.w, gy + 2); c.clip(); c.setLineDash(last ? [] : [4, 7]); line(c, `rgb(255 214 156 / ${a})`, last ? 2.6 : 1.8); c.lineCap = "round"; c.beginPath(); for (let k = 0; k <= n; k++) { const [x, y] = at(q, (q.t * k) / n); if (k) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); c.setLineDash([]); c.restore();
        if (q.done) { const [x, y] = at(q, q.T / 2); if (gy - y > s * 0.3 || x > X(0) + s * 0.4) label(c, `${bn(q.deg)}°`, x, Math.max(s * 0.06, y - s * 0.05), s * 0.056, `rgb(255 255 255 / ${last ? 1 : 0.6})`); dot(c, at(q, q.T)[0], gy, s * 0.016, "#ffd9a8"); }
        if (!last) return; const [x, y] = at(q, q.t), r = s * 0.034;
        if (!q.done) { put(c, glow("255 176 90"), x, y, r * 4.4, 0.95); const vx = q.v * Math.cos(q.deg * RAD), vy = q.v * Math.sin(q.deg * RAD) - q.g * q.t, k = (s * 0.3) / 30; arrow(c, x, y, vx * k, 0, "#ffffff", s * 0.012); if (Math.abs(vy) > 1.4) arrow(c, x, y, 0, -vy * k, "#ffc247", s * 0.012); }
        if (!q.done || !q.hit) put(c, ball("#fff0d8", "#8d6a50", "#20110a"), x, y - (q.done ? r * 0.6 : 0), r);
        if (q.done && boom < 1) { const k = boom; for (let j = 0; j < 14; j++) { const u = (j / 13) * Math.PI, z = s * 0.24 * (1 - (1 - k) ** 2); put(c, glow(q.hit ? "255 226 120" : "220 170 130"), x + Math.cos(u) * z, gy - Math.sin(u) * z * 0.7, s * 0.07 * (1 - k) + 2, 1 - k); } }
      });

      // কামান
      const [bx, by] = base(f), a = deg * RAD; c.save(); c.translate(bx, by); line(c, "rgb(255 236 214 / .55)", 1.4); c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.36, 0); c.stroke(); c.beginPath(); c.arc(0, 0, s * 0.31, -a, 0); c.stroke(); label(c, `${bn(Math.round(p.deg))}°`, -s * 0.09, -s * 0.2, s * 0.068, "#fff"); c.rotate(-a); c.translate(-kick * s * 0.045, 0);
      const tube = c.createLinearGradient(0, -s * 0.06, 0, s * 0.06); tube.addColorStop(0, "#ffe2bd"); tube.addColorStop(0.32, "#d07a35"); tube.addColorStop(1, "#4d1e08"); c.fillStyle = tube; c.beginPath(); c.moveTo(-s * 0.08, -s * 0.056); c.lineTo(s * 0.22, -s * 0.042); c.lineTo(s * 0.22, s * 0.042); c.lineTo(-s * 0.08, s * 0.056); c.arc(-s * 0.08, 0, s * 0.056, Math.PI / 2, -Math.PI / 2); c.fill(); box(c, s * 0.2, -s * 0.054, s * 0.04, s * 0.108, s * 0.012); c.fill(); box(c, s * 0.02, -s * 0.056, s * 0.022, s * 0.112, s * 0.008); c.fill(); if (kick > 0.25) put(c, glow("255 224 150"), s * 0.29, 0, s * 0.24 * kick, kick); c.restore();
      dot(c, bx, by + s * 0.03, s * 0.068, "#3a1607"); line(c, "#e0924e", s * 0.014); c.beginPath(); c.arc(bx, by + s * 0.03, s * 0.062, 0, TAU); c.stroke(); for (let i = 0; i < 6; i++) { const q = (i * TAU) / 6; seg(c, bx, by + s * 0.03, bx + Math.cos(q) * s * 0.058, by + s * 0.03 + Math.sin(q) * s * 0.058); } dot(c, bx, by + s * 0.03, s * 0.018, "#ffd9ae");

      if (mini()) return;
      // চলার পথে মাপ
      const q = shots[shots.length - 1], py = f.y + s * 0.66, ph = s * 0.27, k = q ? q.t : 0, cell = [["দূরত্ব", q ? q.v * Math.cos(q.deg * RAD) * k : 0, "মি"], [q?.done ? "সবচেয়ে উঁচু" : "উচ্চতা", !q ? 0 : q.done ? (q.v * Math.sin(q.deg * RAD)) ** 2 / (2 * q.g) : Math.max(0, q.v * Math.sin(q.deg * RAD) * k - (q.g * k * k) / 2), "মি"], ["সময়", k, "সে."]] as const;
      c.fillStyle = "rgb(18 6 2 / .62)"; box(c, f.x - s, py, s * 2, ph, s * 0.06); c.fill(); line(c, "rgb(255 230 204 / .22)", 1); c.stroke(); cell.forEach(([n, v, u], i) => { const x = f.x + (i - 1) * s * 0.66; label(c, n, x, py + ph * 0.28, s * 0.052, "rgb(255 236 214 / .82)"); label(c, `${bn(v.toFixed(1))} ${u}`, x, py + ph * 0.66, s * 0.088, "#fff"); });
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile(makeCannon, (t) => { const shot = Math.floor(t / 2.8); return { deg: [38, 52, 62][shot % 3], v: 28, place: 0, shot, target: 77.5, aim: no, landed: no }; }, 1.15, 0.12);
