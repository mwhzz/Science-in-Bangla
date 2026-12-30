import { dot, glow, line, poly, put, rnd, seg, starsBack, TAU, type C, type Stage } from "../draw";
import { bn } from "../format";
import { box, clamp, knob, label, mini, tall, no, tile, type Sim } from "./sim";

export type Warm = "mix" | "mess" | "engine";
/** at: জিনিসের তাপমাত্রা (°সে), কণার সংখ্যা বা আগুনের তাপমাত্রা (°সে); pick: তিন বোতামের কোনটা */
export type HeatP = { step: Warm; at: number; pick: number; run: boolean; set: (v: number) => void; tell: (home: number, back: boolean) => void };
export const DIALS: Record<Warm, [number, number, number]> = { mix: [0, 95, 5], mess: [4, 100, 2], engine: [100, 1200, 10] };
type P2 = [number, number];

// ---- তাপ মেশানো: ১ কেজি জিনিস, ১ কেজি পানিতে ----
const K = 273.15;
export const POOL = 20, WATER = 4186, STUFF = [{ name: "লোহা", c: 450 }, { name: "কাচ", c: 840 }, { name: "পানি", c: WATER }];
/** T: শেষে দুটোর তাপমাত্রা, Q: জিনিসটা কত জুল ছাড়ল, own/pool: কার এনট্রপি কত বদলাল (J/K) */
export const blend = (at: number, i: number) => { const c = STUFF[i].c, T = (c * at + WATER * POOL) / (c + WATER); return { T, Q: c * (at - T), own: c * Math.log((T + K) / (at + K)), pool: WATER * Math.log((T + K) / (POOL + K)) }; };
// ---- এলোমেলো: কতভাবে সাজানো যায় ----
const fact = [0]; for (let i = 1; i <= 100; i++) fact.push(fact[i - 1] + Math.log(i));
const pickLog = (n: number, k: number) => fact[n] - fact[k] - fact[n - k];
/** ln W: বাঁ পাশে a টা প্রথম দলের আর b টা দ্বিতীয় দলের কণা থাকলে কতভাবে সেটা হতে পারে। এক পাশের ভিড়ে সবাই এক দল */
export const ways = (N: number, one: boolean, a: number, b: number) => (one ? pickLog(N, a) : pickLog(N / 2, a) + pickLog(N / 2, b));
export const mostWays = (N: number, one: boolean) => (one ? pickLog(N, N / 2) : 2 * pickLog(N / 2, Math.floor(N / 4)));
// ---- ইঞ্জিন ----
export const SINKS = [5, 30, 90];
/** সবচেয়ে ভালো ইঞ্জিনও তাপের যতটুকু কাজে বদলাতে পারে (কার্নো) */
export const carnot = (hot: number, cold: number) => 1 - (cold + K) / (hot + K);

// ---- ছবি ----
const INK = "rgb(26 9 2 / .92)", SOFT = "rgb(255 238 216 / .9)", FAINT = "rgb(255 238 216 / .64)", LAST = 6, num = (v: number, k = 0) => bn(v.toFixed(k)).replace("-", "−");
/** তাপমাত্রার রং: ঠান্ডা ফ্যাকাশে, গরম হলে কমলা থেকে উজ্জ্বল */
const hue = (T: number, a = 1) => { const q = clamp(T / 95); return `rgb(${Math.round(150 + 105 * q)} ${Math.round(128 - 14 * q)} ${Math.round(112 - 74 * q)} / ${a})`; };
type Bit = { x: number; y: number; u: number; v: number };

export function makeHeat(): Sim<HeatP> {
  let key = "", clock = 0, hot = false, held = false, bits: Bit[] = [], trace: P2[] = [], mixed = false, spin = 0, beat = 0, first = true;
  const lay = (f: Stage) => { const v = tall(f), u = mini(); return { v, top: f.y - v * (u ? 0.62 : 0.9), low: f.y + v * (u ? 0.42 : 0.14), g1: f.y + v * 0.36, g0: f.y + v * 0.8 }; };
  const gx = (f: Stage, q: number) => f.x - f.s * 0.78 + q * f.s * 1.74, part = (p: HeatP) => (p.at - DIALS.engine[0]) / (DIALS.engine[1] - DIALS.engine[0]);
  const over = (x: number, y: number, f: Stage, p: HeatP) => { const l = lay(f); return p.step === "engine" && y > l.g1 - 14 && y < l.g0 + 14 && Math.abs(x - gx(f, part(p))) < 34; };
  const pull = (x: number, f: Stage, p: HeatP) => { const [a, b, q] = DIALS.engine; p.set(clamp(Math.round((a + ((x - gx(f, 0)) / (f.s * 1.74)) * (b - a)) / q) * q, a, b)); };
  return {
    over: (x, y, f, p) => { hot = over(x, y, f, p); return hot ? "grab" : ""; }, grab: (x, y, f, p) => (held = over(x, y, f, p)), drop: () => { held = false; }, drag: (x, _y, f, p) => pull(x, f, p),
    tap: (x, y, f, p) => { const l = lay(f); if (p.step === "engine") { if (y > l.g1 - 14 && y < l.g0 + 14) pull(x, f, p); } else key = ""; },
    draw(c, f, t, dt, p) {
      const { s } = f, l = lay(f), small = mini(), now = p.step === "engine" ? "engine" : `${p.step}/${p.at}/${p.pick}`; if (now !== key) { key = now; clock = 0; first = true; } if (p.run) clock += dt; starsBack(c, f, t, 60);
      const graph = (name: string, ticks: [number, string][], xs: [number, string][]) => { const Y = (q: number) => l.g0 - clamp(q) * (l.g0 - l.g1); c.fillStyle = "rgb(18 6 2 / .72)"; box(c, f.x - s * 1.04, l.g1 - s * 0.125, s * 2.08, l.g0 - l.g1 + s * 0.225, s * 0.05); c.fill(); for (const [q, w] of ticks) { line(c, `rgb(255 236 212 / ${q ? 0.13 : 0.42})`, 1); seg(c, gx(f, 0), Y(q), gx(f, 1), Y(q)); label(c, w, f.x - s * 0.91, Y(q), s * 0.044, FAINT); } for (const [q, w] of xs) label(c, w, gx(f, q), l.g0 + s * 0.055, s * 0.044, FAINT); label(c, name, f.x + s * 0.97 - s * 0.018 * name.length, l.g1 - s * 0.062, s * 0.046, SOFT, INK); return Y; };
      if (p.step === "mix") {
        const e = blend(p.at, p.pick), WAIT = 0.7, FALL = 0.35, u = clock - WAIT, go = Math.max(0, u - FALL), left = Math.exp(-go * 1.15), own = e.T + (p.at - e.T) * left, pool = e.T + (POOL - e.T) * left; if (clock > WAIT + FALL + LAST) clock = 0;
        const cx = f.x, W = s * 0.92, b = l.low, H = l.v * 0.74, wet = b - H * 0.7, z = s * 0.3, drop = clamp(u / FALL), y0 = l.top + z * 0.62, y1 = b - z * 0.62 - s * 0.03, y = y0 + (y1 - y0) * drop * drop, rate = go > 0 ? Math.abs(own - pool) / 75 : 0;
        put(c, glow("255 140 60"), cx, y, s * 0.75, 0.12 + 0.5 * clamp(own / 95)); const g = c.createLinearGradient(0, wet, 0, b); g.addColorStop(0, hue(pool, 0.34)); g.addColorStop(1, hue(pool, 0.62)); c.fillStyle = g; c.beginPath(); c.moveTo(cx - W / 2, wet); for (let i = 0; i <= 24; i++) c.lineTo(cx - W / 2 + (i / 24) * W, wet + Math.sin(i * 0.9 + t * 3) * s * 0.006 * (1 + 5 * clamp(1 - go * 1.4) * (drop >= 1 ? 1 : 0))); c.lineTo(cx + W / 2, b); c.lineTo(cx - W / 2, b); c.closePath(); c.fill();
        line(c, "rgb(255 240 220 / .72)", s * 0.014); c.lineJoin = "round"; poly(c, [[cx - W / 2 - s * 0.03, b - H], [cx - W / 2, b - H + s * 0.03], [cx - W / 2, b], [cx + W / 2, b], [cx + W / 2, b - H + s * 0.03], [cx + W / 2 + s * 0.03, b - H]], false); c.stroke(); if (drop < 1) { line(c, "rgb(255 236 212 / .5)", 1.5); seg(c, cx, l.top - s * 0.08, cx, y - z / 2); }
        const face = c.createLinearGradient(cx - z / 2, y - z / 2, cx + z / 2, y + z / 2); face.addColorStop(0, "#fff0da"); face.addColorStop(0.25, hue(own)); face.addColorStop(1, `rgb(${Math.round(70 + 90 * clamp(own / 95))} 48 22)`); c.fillStyle = face; box(c, cx - z / 2, y - z / 2, z, z, s * (p.pick === 2 ? 0.12 : 0.03)); c.globalAlpha = p.pick === 1 ? 0.78 : 1; c.fill(); c.globalAlpha = 1; line(c, "rgb(255 246 230 / .55)", 1.4); c.stroke();
        // তাপ: গরম থেকে ঠান্ডার দিকে যাওয়া ছোট আলো
        const dir = own > pool ? 1 : -1; if (rate > 0.004) for (let i = 0; i < 30; i++) { const q = (t * 0.55 + rnd(i, 7.7)) % 1, k = dir > 0 ? q : 1 - q, a = rnd(i, 3.3) * TAU, r = z * 0.6 + k * s * 0.26, X = cx + Math.cos(a) * r * 1.25, Y = y + Math.sin(a) * r * 0.8; if (Y > wet + 4 && Y < b - 4) put(c, glow("255 214 150"), X, Y, s * 0.045, Math.sin(q * Math.PI) * clamp(0.25 + rate * 1.6)); } if (small) return;
        label(c, `${num(own)}°`, cx, y, s * 0.095, "#fff6e6", INK); label(c, `${num(pool)}°`, cx - W * 0.36, b - s * 0.1, s * 0.085, "#ffe9cc", INK); label(c, `${p.pick === 2 ? "১ কেজি পানির থলে" : `১ কেজি ${STUFF[p.pick].name}`}`, f.x + s * 0.44, y0 - s * 0.02, s * 0.052, SOFT, INK); label(c, "১ কেজি পানি", f.x + s * 0.8, b - s * 0.1, s * 0.052, SOFT, INK);
        const Y = graph("তাপমাত্রা", [[0, "০°"], [0.5, "৫০°"], [1, "১০০°"]], [[0, "শুরু"], [0.94, "সময়"]]), curve = (a: number, k: number): P2[] => { const n = Math.max(1, Math.ceil(60 * k)); return Array.from({ length: n + 1 }, (_, i): P2 => { const q = (i / n) * k; return [gx(f, q), Y((e.T + (a - e.T) * Math.exp(-q * LAST * 1.15)) / 100)]; }); }; c.lineJoin = "round"; for (const [a, col] of [[p.at, "255 122 48"], [POOL, "255 227 189"]] as [number, string][]) { line(c, `rgb(${col} / .28)`, 1.8); poly(c, curve(a, 1), false); c.stroke(); if (go > 0) { line(c, `rgb(${col})`, 2.8); poly(c, curve(a, clamp(go / LAST)), false); c.stroke(); } }
        for (const q of [own, pool]) { const X = gx(f, clamp(go / LAST)); put(c, glow("255 210 150"), X, Y(q / 100), s * 0.06, 0.8); dot(c, X, Y(q / 100), s * 0.018, "#fff6e6"); } if (go > 2.2) label(c, `দুটোই ${num(e.T, 1)}°`, gx(f, 0.7), Y(e.T / 100) - s * 0.075, s * 0.06, "#ffe1b8", INK); return;
      }
      if (p.step === "mess") {
        const N = p.at, one = p.pick === 0, L = f.x - s * (small ? 0.95 : 0.98), W = s * (small ? 1.9 : 1.96), T = l.top, H = l.low - l.top, ratio = H / W, OPEN = 0.9, wall = clamp((clock - OPEN) / 0.5), away = clock > OPEN + 0.1, team = (i: number) => (one ? 0 : i % 2);
        if (first) { first = false; mixed = false; trace = []; beat = 0; bits = Array.from({ length: N }, (_, i) => { const a = rnd(i, 5.1) * TAU, k = (N < 13 ? 1.7 : 1) * (p.pick === 2 ? (i % 2 ? 0.17 : 0.46) : 0.18 + 0.24 * rnd(i, 9.7)); return { x: 0.03 + 0.44 * rnd(i, 12.9) + (team(i) ? 0.5 : 0), y: (0.05 + 0.9 * rnd(i, 78.2)) * ratio, u: Math.cos(a) * k, v: Math.sin(a) * k }; }); if (!small) p.tell(1, false); }
        const r = clamp(0.034 - N * 0.00016, 0.018, 0.034) * (small ? 1.35 : 1), d = p.run ? dt : 0; let a = 0, b = 0; for (let i = 0; i < bits.length; i++) { const m = bits[i]; if (d) { const w = (Math.random() - 0.5) * 3.4 * Math.sqrt(d), cw = Math.cos(w), sw = Math.sin(w), side = m.x < 0.5; [m.u, m.v] = [m.u * cw - m.v * sw, m.u * sw + m.v * cw]; m.x += m.u * d; m.y += m.v * d; const lo = !away && !side ? 0.5 : 0, hi = !away && side ? 0.5 : 1, q = (r * s) / W; if (m.x < lo + q) { m.x = lo + q; m.u = Math.abs(m.u); } if (m.x > hi - q) { m.x = hi - q; m.u = -Math.abs(m.u); } if (m.y < q) { m.y = q; m.v = Math.abs(m.v); } if (m.y > ratio - q) { m.y = ratio - q; m.v = -Math.abs(m.v); } } if (m.x < 0.5) { if (team(i)) b++; else a++; } }
        const home = one ? a / N : (a + N / 2 - b) / N, S = ways(N, one, a, b) / Math.max(0.001, mostWays(N, one)); if (home < 0.8) mixed = true; if (d && !small) { beat += d; if (beat > 0.2 || (mixed && home > 0.999)) { beat = 0; p.tell(home, mixed && home > 0.999); } if (away) { trace.push([clock, S]); while (trace.length && trace[0][0] < clock - 12) trace.shift(); } }
        const back = c.createLinearGradient(L, 0, L + W, 0); back.addColorStop(0, "rgb(255 140 60 / .13)"); back.addColorStop(1, "rgb(255 200 150 / .07)"); c.fillStyle = back; box(c, L, T, W, H, s * 0.05); c.fill(); line(c, "rgb(255 240 220 / .7)", s * 0.013); c.stroke(); const mid = L + W / 2; if (wall < 1) { line(c, "#ffd9a6", s * 0.022); seg(c, mid, T, mid, T + H * (1 - wall)); } else { line(c, "rgb(255 238 216 / .2)", 1.3); c.setLineDash([4, 7]); seg(c, mid, T + 4, mid, T + H - 4); c.setLineDash([]); }
        for (let i = 0; i < bits.length; i++) { const m = bits[i], X = L + m.x * W, Y = T + m.y * W, A = !team(i), [k1, k2] = A ? ["#ffb27a", "#e8541a"] : ["#fffaf0", "#d9b48c"]; put(c, glow(A ? "255 120 40" : "255 226 190"), X, Y, r * s * 2.6, 0.5); const g = c.createRadialGradient(X - r * s * 0.35, Y - r * s * 0.35, 0, X, Y, r * s); g.addColorStop(0, k1); g.addColorStop(1, k2); dot(c, X, Y, r * s, "#000"); c.fillStyle = g; c.fill(); } if (small) return;
        const Y = graph("এনট্রপি", [[0, "কম"], [1, "বেশি"]], [[0.92, "সময়"]]); if (trace.length > 1) { const t0 = Math.max(OPEN, clock - 12), at = ([q, k]: P2): P2 => [gx(f, (q - t0) / 12), Y(k)]; line(c, "#ffb066", 2.4); c.lineJoin = "round"; poly(c, trace.filter((_, i) => i % 2 === 0 || i === trace.length - 1).map(at), false); c.stroke(); const [X, Z] = at(trace[trace.length - 1]); put(c, glow("255 200 130"), X, Z, s * 0.075, 0.9); dot(c, X, Z, s * 0.02, "#fff6e6"); } else label(c, "পর্দা উঠলেই শুরু", gx(f, 0.5), Y(0.5), s * 0.055, FAINT, INK); return;
      }
      // ইঞ্জিন: ১০০ জুল তাপ ঢোকে, কাজ আর বাতিল তাপ বেরোয়
      const cold = SINKS[p.pick], e = carnot(p.at, cold), my = l.low - l.v * 0.24, w = s * 0.34, up = w * e, rest = w - up, A = f.x - s * 0.6, B = f.x + s * 0.6, R = s * 0.2, topY = l.top + s * 0.2, wx = f.x + s * 0.02; spin += (p.run ? dt : 0) * (0.8 + 9 * e);
      const heat = clamp((p.at - 100) / 1100), glowA = 0.55 + 0.4 * heat; put(c, glow("255 110 30"), A - s * 0.2, my, s * 0.62, glowA);
      { const g = c.createLinearGradient(A, 0, B, 0); g.addColorStop(0, "#ff7a30"); g.addColorStop(0.45, "#e06022"); g.addColorStop(1, "#8a4a2a"); c.fillStyle = g; c.beginPath(); c.moveTo(A, my - w / 2); c.lineTo(f.x - s * 0.02, my - w / 2); c.lineTo(f.x - s * 0.02, my - w / 2 + up); c.lineTo(B, my - w / 2 + up); c.lineTo(B, my + w / 2); c.lineTo(A, my + w / 2); c.closePath(); c.fill(); }
      if (up > 1) { const g = c.createLinearGradient(0, topY, 0, my); g.addColorStop(0, "#fff0d2"); g.addColorStop(1, "#ffb25e"); c.fillStyle = g; c.fillRect(wx - up / 2, topY, up, my - topY); }
      if (p.run || !first) for (let i = 0; i < 16; i++) { const q = (t * 0.32 + i / 16) % 1, lane = (i * 0.618) % 1, y = my - w / 2 + lane * w, X = A + q * (B - A), work = lane * w < up; if (work && X > wx) { const z = (X - wx) / (B - wx), Y = my - z * (my - topY); dot(c, wx - up / 2 + clamp(lane * w / Math.max(up, 1)) * up, Y, s * 0.012, "#fffdf6"); } else dot(c, X, y, s * 0.012, "rgb(255 236 206 / .8)"); }
      const tank = (x: number, col1: string, col2: string) => { const g = c.createLinearGradient(0, my - s * 0.3, 0, my + s * 0.3); g.addColorStop(0, col1); g.addColorStop(1, col2); c.fillStyle = g; box(c, x, my - s * 0.27, s * 0.4, s * 0.54, s * 0.06); c.fill(); line(c, "rgb(255 240 220 / .45)", 1.5); c.stroke(); }; tank(A - s * 0.38, "#ffc27a", "#e24d12"); tank(B - s * 0.02, "#a4806a", "#4a2c20");
      put(c, glow("255 190 110"), f.x, my, R * 2, 0.35); c.save(); c.translate(f.x, my); c.rotate(spin); const wheel = c.createRadialGradient(0, 0, 0, 0, 0, R); wheel.addColorStop(0, "#fff0da"); wheel.addColorStop(0.7, "#d98a48"); wheel.addColorStop(1, "#6a2c0e"); dot(c, 0, 0, R, "#6a2c0e"); c.fillStyle = wheel; c.beginPath(); for (let i = 0; i < 24; i++) { const q = (i / 24) * TAU, k = i % 2 ? R : R * 1.13; c.lineTo(Math.cos(q) * k, Math.sin(q) * k); } c.closePath(); c.fill(); for (let i = 0; i < 5; i++) { const q = (i / 5) * TAU; dot(c, Math.cos(q) * R * 0.58, Math.sin(q) * R * 0.58, R * 0.17, "rgb(50 18 6 / .75)"); } dot(c, 0, 0, R * 0.17, "#3a1506"); c.restore();
      const lamp = topY - s * 0.06; put(c, glow("255 226 150"), wx, lamp, s * (0.2 + 0.7 * e), 0.35 + 0.65 * e); const bulb = c.createRadialGradient(wx - s * 0.03, lamp - s * 0.04, 0, wx, lamp, s * 0.1); bulb.addColorStop(0, "#fffdf4"); bulb.addColorStop(1, e > 0.4 ? "#ffd27a" : "#c98a4a"); dot(c, wx, lamp, s * 0.095, "#ffd27a"); c.fillStyle = bulb; c.fill(); if (small) return;
      label(c, `${num(p.at)}°`, A - s * 0.18, my, s * 0.085, "#3b1505"); label(c, `${num(cold)}°`, B + s * 0.18, my, s * 0.085, "#ffe9cc", INK); label(c, "আগুন", A - s * 0.18, my - s * 0.33, s * 0.055, SOFT, INK); label(c, "ঠান্ডা দিক", B + s * 0.18, my - s * 0.33, s * 0.055, SOFT, INK); label(c, "তাপ ১০০", (A + f.x - R) / 2 + s * 0.02, my + w / 2 + s * 0.06, s * 0.054, SOFT, INK); label(c, `বাতিল ${num((1 - e) * 100)}`, (B + f.x + R) / 2, my + w / 2 + s * 0.06, s * 0.054, SOFT, INK); label(c, `কাজ ${num(e * 100)}`, wx + s * 0.32, lamp, s * 0.075, "#ffe1b8", INK); if (rest < 0) return;
      const Y = graph("বড়জোর কত ভাগ কাজ", [[0, "০%"], [0.5, "৫০%"], [1, "১০০%"]], [[0, "১০০°"], [4 / 11, "৫০০°"], [8 / 11, "৯০০°"], [0.97, "১২০০°"]]); SINKS.forEach((q, i) => { line(c, i === p.pick ? "#ffd9a6" : "rgb(255 190 120 / .26)", i === p.pick ? 2.8 : 1.6); c.lineJoin = "round"; poly(c, Array.from({ length: 56 }, (_, j): P2 => [gx(f, j / 55), Y(carnot(100 + j * 20, q))]), false); c.stroke(); }); knob(c, gx(f, part(p)), Y(e), s * 0.026, t, hot || held, "255 200 130", "#ffc98a", "#c4570f");
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile<HeatP>(makeHeat, () => ({ step: "engine", at: 700, pick: 1, run: true, set: no, tell: no }), 1.15, 0.05);
