import { dot, glow, gridBack, line, put, seg, type Stage } from "../draw";
import { bn, num } from "../format";
import { clamp, knob, label, mini, near, tall, no, tile, type Sim } from "./sim";

/** d: প্রতি ধাপে আন্দাজটা আসল মূল থেকে কত দূরে (x − √n)। দূরত্ব ধরে রাখলে খুব ছোট ভুলও হারায় না */
export type NewtonP = { n: number; d: number[]; set: (x: number) => void };
/** x' = (x + n/x) / 2, মানে d' = d² / 2x */
export const next = (n: number, d: number) => (d * d) / (2 * (Math.sqrt(n) + d));
/** দশমিকের পরে কয়টা ঘর মিলে গেছে */
export const right = (n: number, d: number) => { const a = (Math.sqrt(n) + d).toFixed(10), b = Math.sqrt(n).toFixed(10); if (a.split(".")[0] !== b.split(".")[0]) return 0; const [x, y] = [a.split(".")[1], b.split(".")[1]]; let k = 0; while (k < 10 && x[k] === y[k]) k++; return k; };

export function makeNewton(): Sim<NewtonP> {
  let wide = 0, held = false, hot = false, at = 0, age = 9, len = 0;
  const geo = (f: Stage) => ({ cx: f.x, cy: f.y + tall(f) * (mini() ? 0.24 : 0.2), w: f.s * 0.98, h: tall(f) * 0.86 });
  const first = (f: Stage, p: NewtonP): [number, number] => { const g = geo(f); return [g.cx + (p.d[0] / wide) * g.w, g.cy]; };
  const over = (x: number, y: number, f: Stage, p: NewtonP) => { if (p.d.length > 1) return false; const [a, b] = first(f, p); return Math.hypot(x - a, y - b) < Math.max(f.s * 0.12, 26); };
  return {
    over: (x, y, f, p) => { hot = over(x, y, f, p); return hot ? "grab" : ""; },
    grab: (x, y, f, p) => (held = over(x, y, f, p)),
    drag: (x, _y, f, p) => { const g = geo(f); p.set(clamp(Math.round((Math.sqrt(p.n) + ((x - g.cx) / g.w) * wide) * 10) / 10, 0.5, 6)); },
    drop: () => { held = false; },
    draw(c, f, t, dt, p) {
      const { s } = f, r = Math.sqrt(p.n), i = p.d.length - 1, cur = p.d[i], old = i ? p.d[i - 1] : cur; gridBack(c, f);
      // যত কাছে, তত বড় করে দেখা
      const want = i ? Math.max(Math.abs(old), Math.abs(cur), 1e-8) * 1.25 : Math.max(6 - r, r) * 1.02; wide = wide && !mini() ? Math.exp(near(Math.log(wide), Math.log(want), dt, held ? 0 : 7)) : want; if (len !== p.d.length) { len = p.d.length; age = 0; at = old; } age += dt; at = near(at, cur, dt, 6);
      const { cx, cy, w, h } = geo(f), top = wide * (2 * r + wide), X = (d: number) => cx + (d / wide) * w, val = (d: number) => d * (d + 2 * r), Y = (v: number) => cy - (v / top) * h;
      c.save(); c.beginPath(); c.rect(cx - w * 1.04, cy - h * 1.04, w * 2.08, h * 1.75); c.clip(); put(c, glow("110 170 255"), cx, cy, s * 0.7, 0.35);
      line(c, "rgb(226 240 255 / .65)", 1.8); seg(c, cx - w, cy, cx + w, cy);
      const g = c.createLinearGradient(0, cy - h, 0, cy + h * 0.6); g.addColorStop(0, "#9fd8ff"); g.addColorStop(1, "#5a8cf0"); c.strokeStyle = g; c.lineWidth = s * 0.018; c.lineJoin = "round"; c.beginPath(); for (let k = -60; k <= 60; k++) { const d = (k / 60) * wide; if (k > -60) c.lineTo(X(d), Y(val(d))); else c.moveTo(X(d), Y(val(d))); } c.stroke();
      // স্পর্শক ধরে নেমে নতুন আন্দাজ
      if (i) { const v = val(old), slope = 2 * (r + old), u = clamp(age / 0.5), ex = old - (v / slope) * u, far = old + wide * 0.35 * Math.sign(old || 1); line(c, "rgb(255 255 255 / .55)", 1.6); c.setLineDash([4, 6]); seg(c, X(old), cy, X(old), Y(v)); c.setLineDash([]); line(c, "#c3a6ff", s * 0.015); c.lineCap = "round"; seg(c, X(far), Y(v + slope * (far - old)), X(ex), Y(v + slope * (ex - old))); put(c, glow("190 160 255"), X(old), Y(v), s * 0.12, 0.8); dot(c, X(old), Y(v), s * 0.024, "#efe6ff"); dot(c, X(old), cy, s * 0.018, "rgb(255 255 255 / .6)"); }
      else { line(c, "rgb(255 255 255 / .55)", 1.6); c.setLineDash([4, 6]); seg(c, X(cur), cy, X(cur), Y(val(cur))); c.setLineDash([]); dot(c, X(cur), Y(val(cur)), s * 0.02, "#fff"); }
      c.restore();
      put(c, glow("127 212 255"), cx, cy, s * 0.13, 0.9); line(c, "#7fd4ff", s * 0.014); seg(c, cx, cy - s * 0.05, cx, cy + s * 0.05); if (mini()) { dot(c, X(cur), cy, s * 0.04, "#fff"); return; }
      const kx = X(i ? at : cur); knob(c, kx, cy, s * 0.042, t, i ? false : hot || held); label(c, "আন্দাজ", clamp(kx, cx - w * 0.86, cx + w * 0.86), cy + s * 0.15, s * 0.06, "#fff", "rgb(14 36 92 / .92)"); label(c, `√${bn(p.n)}`, cx, cy - s * 0.12, s * 0.075, "#7fd4ff", "rgb(14 36 92 / .92)");
      const z = 4 / wide, k = 10 ** Math.floor(Math.log10(z)); label(c, z < 1.5 ? "পুরো ছবি" : `${num(Math.max(1, Math.round(z / k)) * Math.max(1, k))} গুণ বড় করে দেখা`, f.x, f.y + tall(f) * 0.88, s * 0.06, "rgb(226 240 255 / .92)");
    },
  };
}

const NEAR = [[1.6]]; for (let i = 0; i < 3; i++) NEAR.push([...NEAR[i], next(2, NEAR[i][i])]);
/** ছোট কার্ডের ছবি */
export const TILE = tile(makeNewton, (t) => ({ n: 2, d: NEAR[Math.floor(t / 1.8) % 3], set: no }), 1.05, 0.05);
