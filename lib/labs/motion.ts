import { dot, glow, line, MATH_FONT, poly, put, seg, starsBack, TAU, text, arrow, type C, type Stage } from "../draw";
import { bn } from "../format";
import { box, clamp, label, mini, near, tall, no, tile, type Sim } from "./sim";

export type Drive = "hand" | "gain" | "brake";
export type Look = { state: "auto" | "ready" | "live" | "done"; x: number; v: number; score: number };
/** at: ধাপ অনুযায়ী অবস্থান (m), ত্বরণ (m/s²) বা বেগ (km/h); pick: তিন বোতামের কোনটা; auto: গাড়ি নিজে চলে; go: নতুন করে শুরু */
export type MotionP = { step: Drive; at: number; pick: number; auto: boolean; go: number; set: (x: number) => void; hold: () => void; tell: (q: Look) => void };
export const DIALS: Record<Drive, [number, number, number]> = { hand: [0, 20, 0.5], gain: [-3, 3, 0.5], brake: [20, 90, 5] };
type P2 = [number, number];

// ---- ধাপ ১: যে গতিটা মেলাতে হবে [সেকেন্ড, মিটার] ----
export const PATHS: P2[][] = [[[0, 3], [3, 12], [5, 12], [8, 17]], [[0, 2], [2.5, 10], [4, 10], [8, 4]], [[0, 10], [1.5, 16], [3, 16], [5, 4], [6.2, 4], [8, 12]]];
export const goal = (k: number, t: number) => { const p = PATHS[k]; let i = 0; while (i < p.length - 2 && t > p[i + 1][0]) i++; const [a, b] = [p[i], p[i + 1]]; return a[1] + ((b[1] - a[1]) * clamp(t - a[0], 0, b[0] - a[0])) / (b[0] - a[0]); };
/** এতটুকু (m) এদিক-ওদিক হলেও মিলেছে ধরা হয় */
export const NEARBY = 1.5;
// ---- ধাপ ২: সমত্বরণ ----
export const STARTS = [0, 5, 10], LONG: Record<Drive, number> = { hand: 8, gain: 6, brake: 10 };
export const travel = (u: number, a: number, t: number): P2 => [u * t + (a * t * t) / 2, u + a * t];
/** কখন থামে (না থামলে ০) */
export const turn = (u: number, a: number) => (u > 0 && a < 0 && -u / a < LONG.gain ? -u / a : 0);
// ---- ধাপ ৩: ব্রেক ----
/** ব্রেকে বেগ কমার হার (m/s²), আনুমানিক */
export const ROADS = [{ name: "শুকনো", a: 7 }, { name: "ভেজা", a: 4.5 }, { name: "কাদা", a: 3 }], THINK = 1, COW = 50;
export const halt = (kmh: number, a: number) => { const v = kmh / 3.6; return { think: v * THINK, brake: (v * v) / (2 * a), all: v * THINK + (v * v) / (2 * a), time: THINK + v / a }; };
export const slow = (kmh: number, a: number, t: number): P2 => { const v = kmh / 3.6, q = clamp(t - THINK, 0, v / a); return [v * Math.min(t, THINK) + v * q - (a * q * q) / 2, v - a * q]; };

// ---- ছবি ----
const INK = "rgb(26 9 2 / .92)", SOFT = "rgb(255 238 216 / .88)", FAINT = "rgb(255 238 216 / .62)", REST = 1.6;
const AXES: Record<Drive, { x: [number, number, number[]]; v: [number, number, number[]]; tick: number }> = { hand: { x: [0, 20, [0, 10, 20]], v: [-8, 8, [-5, 0, 5]], tick: 2 }, gain: { x: [-60, 120, [-50, 0, 50, 100]], v: [-20, 30, [-10, 0, 10, 20]], tick: 1 }, brake: { x: [0, 135, [0, 50, 100]], v: [0, 27, [0, 10, 20]], tick: 2 } };
const num = (q: number) => bn(String(q)).replace("-", "−");

function car(c: C, x: number, y: number, k: number, roll: number, stop: boolean, on: boolean) {
  c.save(); c.translate(x, y); c.fillStyle = "rgb(0 0 0 / .4)"; c.beginPath(); c.ellipse(0, 0, k * 0.6, k * 0.06, 0, 0, TAU); c.fill(); if (on) put(c, glow("255 190 110"), 0, -k * 0.25, k * 0.95, 0.55); if (stop) put(c, glow("255 70 40"), -k * 0.54, -k * 0.24, k * 0.34, 1);
  c.fillStyle = "#ffe9cf"; c.beginPath(); c.moveTo(-k * 0.3, -k * 0.34); c.quadraticCurveTo(-k * 0.24, -k * 0.6, -k * 0.08, -k * 0.6); c.lineTo(k * 0.1, -k * 0.6); c.quadraticCurveTo(k * 0.2, -k * 0.6, k * 0.32, -k * 0.34); c.closePath(); c.fill(); c.fillStyle = "#53230f"; for (const [a, b] of [[-0.23, -0.01], [0.03, 0.23]]) { poly(c, [[k * a, -k * 0.35], [k * (a + 0.045), -k * 0.53], [k * (b - 0.07), -k * 0.53], [k * b, -k * 0.35]]); c.fill(); }
  const g = c.createLinearGradient(0, -k * 0.38, 0, -k * 0.06); g.addColorStop(0, "#ff9a4d"); g.addColorStop(1, "#c7430d"); c.fillStyle = g; box(c, -k * 0.56, -k * 0.37, k * 1.12, k * 0.29, k * 0.1); c.fill(); c.fillStyle = "#fff3d6"; box(c, k * 0.48, -k * 0.3, k * 0.08, k * 0.08, k * 0.02); c.fill(); c.fillStyle = stop ? "#ff5a36" : "#7d1f08"; box(c, -k * 0.56, -k * 0.3, k * 0.07, k * 0.08, k * 0.02); c.fill();
  for (const q of [-0.32, 0.33]) { dot(c, k * q, -k * 0.1, k * 0.125, "#1f0c06"); dot(c, k * q, -k * 0.1, k * 0.07, "#e8c49c"); line(c, "#6b3a1c", k * 0.025); for (const e of [0, Math.PI / 2]) seg(c, k * q - Math.cos(roll + e) * k * 0.06, -k * 0.1 - Math.sin(roll + e) * k * 0.06, k * q + Math.cos(roll + e) * k * 0.06, -k * 0.1 + Math.sin(roll + e) * k * 0.06); } c.restore();
}
function cow(c: C, x: number, y: number, k: number, hop: number, t: number) {
  c.save(); c.translate(x, y); c.fillStyle = "rgb(0 0 0 / .35)"; c.beginPath(); c.ellipse(0, 0, k * 0.5, k * 0.05, 0, 0, TAU); c.fill(); c.translate(0, -Math.sin(clamp(hop) * Math.PI) * k * 0.5 - clamp(hop) * k * 0.5);
  line(c, "#ead2b4", k * 0.1); c.lineCap = "round"; for (const q of [-0.3, -0.17, 0.16, 0.29]) seg(c, k * q, -k * 0.3, k * (q + (hop > 0 ? (q > 0 ? 0.12 : -0.12) : 0)), -k * 0.04); line(c, "#ead2b4", k * 0.04); c.beginPath(); c.moveTo(k * 0.4, -k * 0.58); c.quadraticCurveTo(k * 0.56, -k * 0.5, k * (0.5 + 0.04 * Math.sin(t * 5)), -k * 0.22); c.stroke();
  c.fillStyle = "#fff4e4"; box(c, -k * 0.42, -k * 0.68, k * 0.84, k * 0.42, k * 0.16); c.fill(); c.save(); c.clip(); c.fillStyle = "#7a3a18"; for (const [a, b, q] of [[-0.12, -0.62, 0.15], [0.24, -0.42, 0.14], [-0.36, -0.36, 0.09]]) { c.beginPath(); c.ellipse(k * a, k * b, k * q, k * q * 0.8, 0.4, 0, TAU); c.fill(); } c.restore();
  c.fillStyle = "#fff4e4"; box(c, -k * 0.72, -k * 0.86, k * 0.34, k * 0.34, k * 0.12); c.fill(); c.fillStyle = "#e9a98c"; box(c, -k * 0.76, -k * 0.66, k * 0.24, k * 0.16, k * 0.07); c.fill(); dot(c, -k * 0.58, -k * 0.74, k * 0.03, "#2a1008"); line(c, "#c99a6c", k * 0.05); seg(c, -k * 0.62, -k * 0.86, -k * 0.67, -k * 0.98); seg(c, -k * 0.46, -k * 0.86, -k * 0.42, -k * 0.98); c.fillStyle = "#7a3a18"; c.beginPath(); c.ellipse(-k * 0.36, -k * 0.78, k * 0.09, k * 0.045, 0.4, 0, TAU); c.fill(); c.restore();
}

export function makeMotion(): Sim<MotionP> {
  let key = "", go = -1, clock = 0, rest = 0, x = 3, v = 0, held = "", hot = "", grip = 0, state: Look["state"] = "auto", good = 0, all = 0, told = 9, roll = 0, was = 0, hop = 0, calm = 0, seen = 3; let past: [number, number, number][] = [];
  const lay = (f: Stage) => { const q = tall(f), u = mini(); return { road: f.y + q * (u ? 0.46 : -0.52), x1: f.y - q * (u ? 0.5 : 0.23), x0: f.y + q * (u ? -0.02 : 0.2), v1: f.y + q * 0.43, v0: f.y + q * 0.84 }; };
  /** ব্রেকের ধাপে মাপটা গাড়ির নাক থেকে, তাই বাঁয়ে গাড়ির জায়গা রাখা */
  const edge = (step: Drive) => (step === "brake" ? 0.78 : 0.9), wide = (f: Stage, step: Drive) => ((0.9 + edge(step)) * f.s) / (AXES[step].x[1] - AXES[step].x[0]), place = (f: Stage, step: Drive, m: number) => f.x - f.s * edge(step) + (m - AXES[step].x[0]) * wide(f, step), back = (f: Stage, step: Drive, px: number) => AXES[step].x[0] + (px - f.x + f.s * edge(step)) / wide(f, step);
  const gx = (f: Stage, step: Drive, t: number) => f.x - f.s * 0.84 + (t / LONG[step]) * f.s * 1.82;
  const over = (px: number, py: number, f: Stage, p: MotionP) => { const l = lay(f); if (p.step === "hand") return Math.abs(px - place(f, "hand", x)) < Math.max(36, f.s * 0.17) && Math.abs(py - l.road + f.s * 0.06) < Math.max(36, f.s * 0.17) ? "car" : ""; return py > l.x1 - 10 && py < l.v0 + 10 && Math.abs(px - gx(f, p.step, Math.min(clock, LONG[p.step]))) < 26 ? "time" : ""; };
  const fresh = () => { clock = good = all = rest = hop = 0; past = []; v = 0; };
  const aim = (px: number, f: Stage, p: MotionP) => { clock = clamp(((px - f.x + f.s * 0.84) / (f.s * 1.82)) * LONG[p.step], 0, LONG[p.step]); rest = 0; };
  return {
    over: (px, py, f, p) => { hot = over(px, py, f, p); return hot ? "grab" : ""; },
    grab: (px, py, f, p) => { held = over(px, py, f, p); if (held === "car") { grip = px - place(f, "hand", x); if (state !== "live" && state !== "ready") fresh(); if (state !== "live") state = "ready"; p.hold(); } else if (held) p.hold(); return !!held; },
    drag: (px, _, f, p) => { if (held === "car") { x = clamp(back(f, "hand", px - grip), 0, 20); if (state === "ready") state = "live"; p.set(Math.round(x * 10) / 10); } else aim(px, f, p); },
    drop: () => { held = ""; calm = 0.25; },
    tap: (px, py, f, p) => { const l = lay(f); if (p.step !== "hand" && py > l.x1 - 10 && py < l.v0 + 10) { aim(px, f, p); p.hold(); } },
    draw(c, f, t, dt, p) {
      const { s } = f, l = lay(f), small = mini(), hand = p.step === "hand", brake = p.step === "brake", T = LONG[p.step], ax = AXES[p.step], fall = ROADS[p.pick].a;
      const now = hand ? `${p.pick}` : `${p.step}/${p.at}/${p.pick}`; if (now !== key) { key = now; fresh(); if (small) clock = 4.6; if (hand) { x = goal(p.pick, 0); state = p.auto ? "auto" : "ready"; was = p.at; } }
      if (go !== p.go) { if (go >= 0) { fresh(); if (hand) { x = goal(p.pick, 0); state = "ready"; was = p.at; } } go = p.go; }

      // এই মুহূর্তে গাড়ি কোথায়, বেগ কত
      const old = seen; if (hand) {
        if (p.auto && state !== "auto" && !held) { state = "auto"; fresh(); } if (!p.auto && state === "auto") { fresh(); state = "live"; was = p.at; } calm = Math.max(0, calm - dt);
        if (state === "auto") { clock += dt; if (clock > T + REST) { fresh(); } x = goal(p.pick, Math.min(clock, T)); }
        else { if (!held) { if (p.at !== was && !calm) { if (state === "done") fresh(); state = "live"; } x = Math.abs(x - p.at) < 0.02 ? p.at : near(x, p.at, dt, 16); } was = p.at; if (state === "live") { clock += dt; all += dt; if (Math.abs(x - goal(p.pick, clock)) <= NEARBY) good += dt; if (clock >= T) { clock = T; state = "done"; } } }
        if (dt && past.length) { let i = past.length - 1; while (i && past[i][0] > clock - 0.2) i--; const gap = clock - past[i][0]; if (gap > 0) v = (x - past[i][1]) / gap; } if (state === "auto" && clock <= T) { const e = 0.02; v = (goal(p.pick, Math.min(T, clock + e)) - goal(p.pick, Math.max(0, clock - e))) / (Math.min(T, clock + e) - Math.max(0, clock - e)); } if (state === "done" || state === "ready" || (state === "auto" && clock > T)) v = 0;
        if (dt && (state === "live" || state === "auto") && clock <= T && (!past.length || past[past.length - 1][0] < clock)) past.push([clock, x, v]);
      } else { if (p.auto && !held) { clock += dt; if (clock > T) { clock = T; rest += dt; if (rest > REST) { clock = rest = 0; hop = 0; } } } [x, v] = brake ? slow(p.at, fall, clock) : travel(STARTS[p.pick], p.at, clock); }
      roll += ((x - old) * wide(f, p.step)) / (s * 0.025); seen = x; told += dt; if (hand && (told > 0.1 || !dt)) { told = 0; p.tell({ state, x, v, score: all > 0 ? good / Math.min(all, T) : 0 }); }

      starsBack(c, f, t, 60); const big = s * (small ? 0.34 : 0.2), X = place(f, p.step, x) - (brake ? big * 0.57 : 0); { const g = c.createLinearGradient(0, l.road, 0, l.road + s * 0.09); g.addColorStop(0, "rgb(255 190 120 / .34)"); g.addColorStop(1, "rgb(255 160 90 / 0)"); c.fillStyle = g; c.fillRect(0, l.road, f.w, s * 0.09); line(c, "rgb(255 232 204 / .7)", 1.8); seg(c, 0, l.road, f.w, l.road); }
      if (!small) for (const m of p.step === "gain" ? [-50, 0, 50, 100] : brake ? [0, 25, 50, 75, 100, 125] : [0, 5, 10, 15, 20]) { const q = place(f, p.step, m); line(c, "rgb(255 232 204 / .7)", 1.3); seg(c, q, l.road, q, l.road + s * 0.028); label(c, m === 0 ? "০ মিটার" : num(m), q, l.road + s * 0.075, s * 0.046, FAINT, INK); }
      if (brake) { const h = halt(p.at, fall), a = place(f, "brake", 0), b = place(f, "brake", h.think), e = place(f, "brake", h.all), y = l.road - s * 0.014; line(c, "#ffe9cf", s * 0.02); c.lineCap = "butt"; seg(c, a, y, Math.min(b, place(f, "brake", x)), y); if (x > h.think) { line(c, "#ff6a2c", s * 0.02); seg(c, b, y, Math.min(e, place(f, "brake", x)), y); } if (h.all > COW - 2 && x > COW - 9) hop += dt * 2.2; else if (x < 1) hop = 0; }
      // প্রতি সেকেন্ডে (হাতে চালালে আধা সেকেন্ডে) একটা করে ছাপ: ফাঁক বাড়া মানে বেগ বাড়া
      const beat = hand ? 0.5 : 1, marks = hand ? past.filter((q, i) => i === 0 || Math.floor(q[0] / beat) !== Math.floor(past[i - 1][0] / beat)).map((q) => q[1]) : Array.from({ length: Math.floor(clock / beat + 1e-6) + 1 }, (_, i) => (brake ? slow(p.at, fall, i * beat) : travel(STARTS[p.pick], p.at, i * beat))[0]); for (const m of marks) { const q = place(f, p.step, m); put(c, glow("255 200 120"), q, l.road - s * 0.3 * (small ? 1.3 : 1), s * 0.05, 0.8); dot(c, q, l.road - s * 0.3 * (small ? 1.3 : 1), s * 0.013, "#fff1da"); }
      if (brake) { const q = place(f, "brake", COW) + s * 0.16; cow(c, q, l.road, s * 0.2, hop, t); const h = halt(p.at, fall); if (x > COW || v < 0.01) label(c, h.all > COW ? "থামা গেল না!" : `${bn((COW - h.all).toFixed(1))} মিটার বাকি`, q, l.road - s * 0.38, s * 0.054, h.all > COW ? "#ffb08a" : "#ffe1b8", INK); }
      car(c, X, l.road, big, roll, brake && clock > THINK && v > 0, held === "car" || hot === "car"); if (hand && !small) { line(c, `rgb(255 244 228 / ${hot || held ? 0.95 : 0.25 + 0.4 * (0.5 + 0.5 * Math.sin(t * 4))})`, 1.7); c.beginPath(); c.arc(X, l.road - s * 0.055, s * 0.155, 0, TAU); c.stroke(); }
      if (p.step === "gain" && !small) { const y = l.road - s * 0.185; if (Math.abs(v) > 0.4) { arrow(c, X, y, (v / 28) * s * 0.23, 0, "#ffe9cf", s * 0.014); text(c, "v", X + (v / 28) * s * 0.11, y - s * 0.045, s * 0.07, "#ffe9cf", MATH_FONT); } }

      // দুটো গ্রাফ, একই সময়ের দাগে
      const GX = (q: number) => gx(f, p.step, q), end = Math.min(clock, T), curve = (k: 1 | 2, a: number, b: number): P2[] => (hand ? past.filter((q) => q[0] >= a && q[0] <= b).map((q): P2 => [q[0], q[k]]) : Array.from({ length: 61 }, (_, i): P2 => { const q = a + ((b - a) * i) / 60; return [q, (brake ? slow(p.at, fall, q) : travel(STARTS[p.pick], p.at, q))[k - 1]]; }));
      for (const [k, low, top, [lo, hi, ticks], name] of [[1, l.x0, l.x1, small ? [0, 56, [0]] as (typeof ax)["x"] : ax.x, "অবস্থান (মিটার)"], [2, l.v0, l.v1, ax.v, "বেগ (মিটার/সেকেন্ড)"]] as const) {
        if (small && k === 2) break; const Y = (q: number) => low - ((clamp(q, lo, hi) - lo) / (hi - lo)) * (low - top); if (!small) { c.fillStyle = "rgb(18 6 2 / .7)"; box(c, f.x - s * 1.04, top - s * 0.085, s * 2.08, low - top + s * 0.12, s * 0.045); c.fill(); }
        for (const q of ticks) { line(c, `rgb(255 236 212 / ${q === 0 ? 0.42 : 0.13})`, 1); seg(c, GX(0), Y(q), GX(T), Y(q)); if (!small) label(c, num(q), f.x - s * 0.94, Y(q), s * 0.044, FAINT); } for (let i = ax.tick; i <= T && !small; i += ax.tick) { line(c, "rgb(255 236 212 / .1)", 1); seg(c, GX(i), top, GX(i), low); }
        if (hand && k === 1) { line(c, "rgb(255 214 160 / .85)", 2); c.setLineDash([2, 6]); c.lineCap = "round"; poly(c, PATHS[p.pick].map(([a, b]): P2 => [GX(a), Y(b)]), false); c.stroke(); c.setLineDash([]); c.lineCap = "butt"; }
        const pts = curve(k, 0, end).map(([a, b]): P2 => [GX(a), Y(b)]); if (!hand) { line(c, "rgb(255 190 120 / .3)", 1.8); poly(c, curve(k, 0, T).map(([a, b]): P2 => [GX(a), Y(b)]), false); c.stroke(); }
        if (k === 2 && pts.length > 1) { const zero = Y(0); c.fillStyle = "rgb(255 140 56 / .34)"; poly(c, [[pts[0][0], zero], ...pts, [pts[pts.length - 1][0], zero]]); c.fill(); } if (pts.length > 1) { line(c, k === 1 ? "#ffe1b8" : "#ffb066", 2.8); c.lineJoin = "round"; poly(c, pts, false); c.stroke(); }
        const px = GX(end), last = past[past.length - 1], py = Y(hand && last ? last[k] : k === 1 ? x : v); put(c, glow("255 200 130"), px, py, s * 0.075, 0.9); dot(c, px, py, s * 0.02, "#fff6e6"); if (small) break; label(c, name, f.x + s * 0.98 - (k === 1 ? s * 0.2 : s * 0.27), top - s * 0.048, s * 0.046, SOFT, INK); if (k === 2 && !hand) label(c, "রঙিন জায়গা = সরণ", f.x - s * 0.62, top - s * 0.048, s * 0.044, FAINT, INK);
      }
      if (small) return; line(c, `rgb(255 244 228 / ${!hand && (hot || held) ? 0.85 : 0.3})`, 1.3); c.setLineDash([3, 5]); seg(c, GX(end), l.x1 - 4, GX(end), l.v0); c.setLineDash([]); label(c, `${bn(end.toFixed(1))} সেকেন্ড`, clamp(GX(end), f.x - s * 0.86, f.x + s * 0.86), l.v0 + s * 0.085, s * 0.05, SOFT, INK);
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile<MotionP>(makeMotion, () => ({ step: "gain", at: 3, pick: 0, auto: true, go: 0, set: no, hold: no, tell: no }), 1.1, 0);
