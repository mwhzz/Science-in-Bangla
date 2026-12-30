import { arrow, glow, gridBack, line, MATH_FONT, poly, put, seg, text, zoom, type Stage } from "../draw";
import { clamp, knob, mini, near, no, tile, type Sim } from "./sim";

/** [a, b, c, d]: î যায় (a, c)-তে, ĵ যায় (b, d)-তে */
export type Mat = [number, number, number, number];
export type MatrixP = { m: Mat; set: (m: Mat) => void };
export const det = ([a, b, c, d]: Mat) => a * d - b * c;
export const mul = ([a, b, c, d]: Mat, [e, f, g, h]: Mat): Mat => [a * e + b * g, a * f + b * h, c * e + d * g, c * f + d * h];

const HOME: [number, number][] = [[0.1, 0], [0.9, 0], [0.9, 0.55], [0.5, 0.95], [0.1, 0.55]], DOOR: [number, number][] = [[0.2, 0], [0.42, 0], [0.42, 0.36], [0.2, 0.36]], PANE: [number, number][] = [[0.56, 0.24], [0.8, 0.24], [0.8, 0.46], [0.56, 0.46]], FLUE: [number, number][] = [[0.7, 0.75], [0.82, 0.63], [0.82, 0.92], [0.7, 0.92]];

export function makeMatrix(): Sim<MatrixP> {
  let m: Mat | null = null, held = 0, hot = 0;
  const unit = (f: Stage) => f.s * (mini() ? 0.5 : 0.4), at = (f: Stage, x: number, y: number): [number, number] => [f.x + x * unit(f), f.y + (mini() ? f.s * 0.25 : f.s * 0.06) - y * unit(f)];
  const which = (x: number, y: number, f: Stage, p: MatrixP) => { const [a, b, c, d] = p.m, i = at(f, a, c), j = at(f, b, d), di = Math.hypot(x - i[0], y - i[1]), dj = Math.hypot(x - j[0], y - j[1]), r = Math.max(f.s * 0.12, 26); return Math.min(di, dj) > r ? 0 : di < dj ? 1 : 2; };
  return {
    over: (x, y, f, p) => { hot = which(x, y, f, p); return hot ? "grab" : ""; },
    grab: (x, y, f, p) => { held = which(x, y, f, p); return held > 0; },
    drag: (x, y, f, p) => { const o = at(f, 0, 0), snap = (v: number) => clamp(Math.round((v / unit(f)) * 4) / 4, -2, 2) + 0, u = snap(x - o[0]), v = snap(o[1] - y), [a, b, c, d] = p.m; if (held === 1) p.set([u, b, v, d]); else p.set([a, u, c, v]); },
    drop: () => { held = 0; },
    draw(c, f, t, dt, p) {
      const { s } = f; m = m ? (m.map((v, i) => near(v, p.m[i], dt, held ? 24 : 7)) as Mat) : p.m; const [a, b, e, d] = m, P = (x: number, y: number) => at(f, a * x + b * y, e * x + d * y), flat = Math.abs(det(m)) < 0.02, flip = det(m) < 0; gridBack(c, f); put(c, glow("110 170 255"), ...at(f, 0, 0), s * 1.1, 0.4);
      // আগের ঘর ফিকে, বদলানো ঘর উজ্জ্বল
      const fan = (Q: (x: number, y: number) => [number, number], R: number) => { for (let k = -R; k <= R; k++) { seg(c, ...Q(k, -R), ...Q(k, R)); seg(c, ...Q(-R, k), ...Q(R, k)); } };
      line(c, "rgb(226 240 255 / .13)", 1); fan((x, y) => at(f, x, y), 3); c.save(); if (mini()) { c.beginPath(); c.rect(f.x - s * 0.9, f.y - s * 0.78, s * 1.8, s * 1.4); c.clip(); } 
      line(c, "rgb(110 180 255 / .5)", 1.5); fan(P, 6); line(c, "rgb(226 240 255 / .75)", 2); seg(c, ...P(-6, 0), ...P(6, 0)); seg(c, ...P(0, -6), ...P(0, 6)); c.restore();
      // আগের এক ঘর আর এখনকার এক ঘর
      line(c, "rgb(255 255 255 / .5)", 1.5); c.setLineDash([5, 6]); poly(c, [at(f, 0, 0), at(f, 1, 0), at(f, 1, 1), at(f, 0, 1)]); c.stroke(); c.setLineDash([]);
      const shape = (pts: [number, number][], col: string, edge = "") => { poly(c, pts.map(([x, y]) => P(x, y))); c.fillStyle = col; c.fill(); if (edge) { c.lineJoin = "round"; line(c, edge, 1.8); c.stroke(); } };
      shape([[0, 0], [1, 0], [1, 1], [0, 1]], flip ? "rgb(195 166 255 / .4)" : "rgb(127 212 255 / .32)", "rgb(255 255 255 / .85)"); if (!flat) { shape(FLUE, "#9cc4ff"); shape(HOME, "#eaf3ff", "#2a58c8"); shape(DOOR, "#2a58c8"); shape(PANE, "#59b4ff", "#2a58c8"); }
      const o = at(f, 0, 0), i = P(1, 0), j = P(0, 1), w = s * 0.02, vec = (q: [number, number], col: string) => { if (Math.hypot(q[0] - o[0], q[1] - o[1]) > s * 0.06) arrow(c, o[0], o[1], q[0] - o[0], q[1] - o[1], col, w); }; vec(j, "#c3a6ff"); vec(i, "#7fd4ff");
      if (zoom < 1) return; knob(c, ...j, s * 0.04, t, hot === 2 || held === 2, "190 160 255", "#c3a6ff", "#5a35b8"); knob(c, ...i, s * 0.04, t, hot === 1 || held === 1);
      const name = (n: string, q: [number, number], col: string) => { const l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, x = q[0] + ((q[0] - o[0]) / l) * s * 0.13, y = q[1] + ((q[1] - o[1]) / l) * s * 0.13; text(c, n, x, y, Math.max(s * 0.09, 16), "rgb(14 36 92 / .9)", MATH_FONT); c.strokeStyle = "rgb(14 36 92 / .9)"; c.lineWidth = s * 0.03; c.lineJoin = "round"; c.strokeText(n, x, y); c.fillStyle = col; c.fillText(n, x, y); }; name("i", i, "#7fd4ff"); name("j", j, "#c3a6ff");
    },
  };
}

const TURNS: Mat[] = [[1, 0, 0, 1], [1, 1, 0, 1], [0, -1, 1, 0], [1.5, 0, 0, 1.5], [-1, 0, 0, 1]];
/** ছোট কার্ডের ছবি */
export const TILE = tile(makeMatrix, (t) => ({ m: TURNS[Math.floor(t / 2) % TURNS.length], set: no }), 1.22, -0.02);
