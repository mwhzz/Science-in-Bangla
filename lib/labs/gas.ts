import { dot, glow, line, poly, put, rnd, seg, starsBack, TAU, type C, type Stage } from "../draw";
import { bn } from "../format";
import { box, clamp, knob, label, mini, near, tall, no, tile, type Sim } from "./sim";

export type Heat = "heat" | "press" | "float";
export type GasP = { step: Heat; at: number; n: number; run: boolean; set: (v: number) => void; tell: (kpa: number | null) => void };
export const R = 8.314, FIXED_V = 25, FIXED_T = 300, WEIGHT = 200, PER = 48;
/** স্লাইডারের সীমা: তাপমাত্রা (K) বা আয়তন (লিটার) */
export const SPANS: Record<Heat, [number, number, number]> = { heat: [150, 600, 10], press: [10, 50, 1], float: [150, 600, 10] };
/** ধাপ অনুযায়ী তাপমাত্রা (K), আয়তন (লিটার) আর সূত্রের চাপ (kPa) */
export const state = (step: Heat, at: number, n: number) => { const T = step === "press" ? FIXED_T : at, V = step === "heat" ? FIXED_V : step === "press" ? at : (n * R * at) / WEIGHT; return { T, V, P: (n * R * T) / V }; };

const HIGH = 1.5, BIG = 50, C0 = 0.38 / 300;
/** আসল হিসাবটা এখানে: অণুগুলো সোজা ছোটে, দেয়ালে লেগে ফেরে, আর প্রতি ধাক্কায় কত ভরবেগ দিল তা জমা হয়। PV = nRT কোথাও ব্যবহার করা হয়নি।
 *  চওড়া ১, উঁচু h একক। একই গতিশক্তি মানে একই তাপমাত্রা, তাই বেগ তাপমাত্রার বর্গমূলের সঙ্গে বাড়ে। */
export function makeMolecules() {
  const all = Array.from({ length: PER * 2 }, (_, i) => { const a = Math.sqrt(-2 * Math.log(1 - rnd(i, 12.9898) * 0.9999)), b = TAU * rnd(i, 78.233); return { x: rnd(i, 39.346), y: rnd(i, 73.156), gx: a * Math.cos(b), gy: a * Math.sin(b) }; });
  const size = new Map<number, [number, number]>(), even = (N: number) => { let q = size.get(N); if (!q) { const m = all.slice(0, N); size.set(N, (q = [Math.sqrt(N / m.reduce((s, o) => s + o.gx ** 2, 0)), Math.sqrt(N / m.reduce((s, o) => s + o.gy ** 2, 0))])); } return q; };
  return {
    all, /** পিস্টন সরলে গ্যাস সমানভাবে চাপে বা ছড়ায়, তাই কেউ ঢাকনায় আটকে থাকে না */ squeeze(k: number) { for (const m of all) m.y *= k; }, pace: (i: number, N: number, T: number): [number, number] => { const k = Math.sqrt(C0 * T), [a, b] = even(N); return [all[i].gx * a * k, all[i].gy * b * k]; },
    /** dt সেকেন্ড চালায়, দেয়ালে দেওয়া মোট ভরবেগ ফেরত দেয় */
    go(dt: number, N: number, T: number, h: number, hit?: (x: number, y: number, p: number) => void) {
      let push = 0; for (let i = 0; i < N; i++) { const m = all[i], [vx, vy] = this.pace(i, N, T); m.x += vx * dt; m.y += vy * dt;
        while (m.x < 0 || m.x > 1) { m.x = m.x < 0 ? -m.x : 2 - m.x; m.gx = -m.gx; push += 2 * Math.abs(vx); hit?.(m.x < 0.5 ? 0 : 1, m.y, Math.abs(vx)); }
        while (m.y < 0 || m.y > h) { m.y = m.y < 0 ? -m.y : 2 * h - m.y; m.gy = -m.gy; push += 2 * Math.abs(vy); hit?.(m.x, m.y < h / 2 ? 0 : h, Math.abs(vy)); } }
      return push;
    },
  };
}
export const heightOf = (V: number) => (V / BIG) * HIGH;
/** ভরবেগ থেকে kPa। গুণকটা শুধু একক বদলায়, গ্যাসের অবস্থার ওপর নির্ভর করে না */
export const kpa = (push: number, time: number, h: number) => ((push / (time * 2 * (1 + h))) * R * HIGH) / (PER * C0 * BIG);

const INK = "rgb(26 9 2 / .92)", SOFT = "rgb(255 238 216 / .86)";
type P2 = [number, number]; type Mark = { x: number; y: number };

export function makeGas(): Sim<GasP> {
  const gas = makeMolecules(), marks = new Map<string, Map<number, number>>(), sparks: { x: number; y: number; a: number }[] = [];
  let h = 0, hold: "" | "axis" | "lid" = "", hot = "", key = "", push = 0, time = 0, wait = 0, dial = 0, quick = 0, warm = 300, first = true;
  const tank = (f: Stage) => { const small = mini(), v = tall(f), w = f.s * (small ? 0.92 : 0.74); return { l: small ? f.x - w / 2 : f.x - f.s * 0.84, w, b: f.y + v * (small ? 0.72 : 0.64), H: v * (small ? 1.42 : 1.26) }; };
  const lidY = (f: Stage, q: number) => { const k = tank(f); return k.b - (q / HIGH) * k.H; };
  const plot = (f: Stage) => { const v = tall(f); return { l: f.x + f.s * 0.24, r: f.x + f.s * 1.0, b: f.y + v * 0.64, t: f.y + v * 0.02 }; };
  const xMax = (p: GasP) => (p.step === "press" ? 55 : 650), yMax = (p: GasP) => (p.step === "float" ? 55 : 520);
  const spot = (f: Stage, p: GasP): Mark => { const g = plot(f); return { x: g.l + ((g.r - g.l) * p.at) / xMax(p), y: g.b }; };
  const find = (x: number, y: number, f: Stage, p: GasP) => { const q = spot(f, p), k = tank(f), Y = lidY(f, h); return Math.hypot(x - q.x, y - q.y) < 28 ? "axis" : p.step === "press" && Math.abs(x - k.l - k.w / 2) < k.w * 0.5 && y > Y - f.s * 0.34 && y < Y + 14 ? "lid" : ""; };
  const set = (v: number, p: GasP) => { const [a, b, q] = SPANS[p.step], z = clamp(Math.round(v / q) * q, a, b); if (z !== p.at) p.set(z); };
  const byAxis = (x: number, f: Stage, p: GasP) => { const g = plot(f); set(((x - g.l) / (g.r - g.l)) * xMax(p), p); };
  let grip = 0;
  return {
    over: (x, y, f, p) => { hot = find(x, y, f, p); return hot ? "grab" : ""; },
    grab: (x, y, f, p) => { hold = find(x, y, f, p); if (hold === "lid") grip = y - lidY(f, h); return !!hold; },
    drag: (x, y, f, p) => { if (hold === "lid") { const k = tank(f); set(((k.b - (y - grip)) / k.H) * BIG, p); } else byAxis(x, f, p); }, drop: () => { hold = ""; },
    tap: (x, y, f, p) => { const g = plot(f); if (x > g.l - 6 && x < g.r + 6 && y > g.t && y < g.b + 26) byAxis(x, f, p); },
    draw(c: C, f, t, dt, p) {
      const { s } = f, small = mini(), v = tall(f), N = Math.round(PER * p.n), now = state(p.step, p.at, p.n), aim = heightOf(now.V), k = tank(f), id = `${p.step}/${p.n}`, tag = `${id}/${p.at}`;
      if (first) { gas.squeeze(aim); h = aim; warm = now.T; dial = now.P; } const still = Math.abs(h - aim) < 0.002, old = h; h = still ? aim : near(h, aim, dt, 9); if (h !== old) gas.squeeze(h / old); warm = near(warm, now.T, dt, 6);
      if (tag !== key) { key = tag; push = time = wait = 0; if (!small) p.tell(null); } first = false;
      if (p.run && dt > 0) {
        const got = gas.go(dt, N, now.T, h, (x, y, q) => { if (!small && sparks.length < 60) sparks.push({ x, y, a: Math.min(1, q * 0.7) }); }); quick = near(quick || now.P, kpa(got, dt, h), dt, 1.6); dial = quick;
        // মান বদলানোর পরে একটু থিতু হলে তবে গোনা শুরু
        wait += dt; if (still && wait > 0.35) { push += got; time += dt; if (time > 9) { push *= 0.75; time *= 0.75; } }
        if (!small && time > 1.6) { const m = kpa(push, time, h); if (Math.floor(time * 1.5) !== Math.floor((time - dt) * 1.5)) p.tell(m); let row = marks.get(id); if (!row) marks.set(id, (row = new Map())); row.set(p.at, p.step === "float" ? now.V : m); }
      } else dial = near(dial, now.P, dt, 5);
      for (const q of sparks) q.a -= dt * 3.4; for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i].a <= 0) sparks.splice(i, 1);

      starsBack(c, f, t, 50); const cx = k.l + k.w / 2, X = (q: number) => k.l + q * k.w, Y = (q: number) => k.b - (q / HIGH) * k.H, top = Y(h), heat = clamp((warm - 150) / 450), r = s * (small ? 0.03 : 0.0175);
      put(c, glow("255 140 60"), cx, (top + k.b) / 2, s * 1.05, 0.14 + 0.4 * heat);
      // নিচে আগুন বা বরফ
      const fire = clamp((warm - 300) / 300), ice = clamp((285 - warm) / 60), fy = k.b + s * 0.05; line(c, "rgb(255 220 180 / .5)", 2); seg(c, k.l + k.w * 0.1, fy + s * 0.2, k.l + k.w * 0.9, fy + s * 0.2);
      if (fire > 0.01) { put(c, glow("255 130 40"), cx, fy + s * 0.1, s * 0.5, 0.85 * fire); for (let i = 0; i < 5; i++) { const x = k.l + k.w * (0.2 + i * 0.15), H = s * (0.05 + 0.13 * fire) * (0.82 + 0.18 * Math.sin(t * 9 + i * 2.1)), W = s * 0.045, y = fy + s * 0.19; for (const [col, z] of [["rgb(255 120 30 / .9)", 1], ["rgb(255 222 150 / .95)", 0.55]] as const) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - H * z); c.quadraticCurveTo(x + W * z * 1.3, y - H * z * 0.35, x, y); c.quadraticCurveTo(x - W * z * 1.3, y - H * z * 0.35, x, y - H * z); c.fill(); } } }
      if (ice > 0.01) for (let i = 0; i < 5; i++) { const x = k.l + k.w * (0.12 + i * 0.155), z = s * 0.1; c.fillStyle = `rgb(255 244 232 / ${0.2 * ice})`; box(c, x, fy + s * 0.085 - (i % 2) * s * 0.012, z, z, s * 0.02); c.fill(); line(c, `rgb(255 250 244 / ${0.6 * ice})`, 1.2); c.stroke(); }

      // পাত্র আর ভেতরের গ্যাস
      const air = c.createLinearGradient(0, top, 0, k.b); air.addColorStop(0, `rgb(255 170 90 / ${0.07 + 0.1 * heat})`); air.addColorStop(1, `rgb(255 130 50 / ${0.13 + 0.24 * heat})`); c.fillStyle = air; c.fillRect(k.l, top, k.w, k.b - top);
      for (const q of sparks) put(c, glow("255 226 170"), X(q.x), Y(Math.min(q.y, h)), s * 0.06, q.a * 0.75);
      for (let i = 0; i < N; i++) { const m = gas.all[i], [vx, vy] = gas.pace(i, N, now.T), z = clamp(Math.hypot(vx, vy) / 1.5), x = clamp(X(m.x), k.l + r, k.l + k.w - r), y = clamp(Y(m.y), top + r, k.b - r), g = Math.round(130 + 112 * z), b = Math.round(48 + 168 * z); if (!small && p.run) { line(c, `rgb(255 ${g} ${b} / .3)`, r * 1.1); c.lineCap = "round"; seg(c, x, y, clamp(X(m.x - vx * 0.05), k.l + r, k.l + k.w - r), clamp(Y(m.y - vy * 0.05), top + r, k.b - r)); } if (z > 0.55) put(c, glow("255 196 110"), x, y, r * 3.4, (z - 0.45) * 0.9); dot(c, x, y, r, `rgb(255 ${g} ${b})`); }
      const up = k.b - k.H - s * 0.05; line(c, "rgb(255 236 212 / .78)", Math.max(2, s * 0.014)); c.lineJoin = "round"; poly(c, [[k.l, up], [k.l, k.b], [k.l + k.w, k.b], [k.l + k.w, up]], false); c.stroke(); line(c, "rgb(255 255 255 / .16)", s * 0.02); seg(c, k.l + k.w * 0.07, up + s * 0.06, k.l + k.w * 0.07, k.b - s * 0.06);

      // পিস্টন
      const metal = (a: number, b: number) => { const g = c.createLinearGradient(a, 0, b, 0); g.addColorStop(0, "#5b260c"); g.addColorStop(0.3, "#ffdcb4"); g.addColorStop(0.55, "#c9743a"); g.addColorStop(1, "#4a1b07"); return g; }, ph = s * 0.065;
      if (p.step !== "float") { c.fillStyle = metal(cx - s * 0.03, cx + s * 0.03); c.fillRect(cx - s * 0.026, top - ph - s * 0.17, s * 0.052, s * 0.18); }
      c.fillStyle = metal(k.l, k.l + k.w); box(c, k.l + 2, top - ph, k.w - 4, ph, s * 0.014); c.fill();
      if (p.step === "float") { c.fillStyle = metal(cx - k.w * 0.34, cx + k.w * 0.34); box(c, cx - k.w * 0.32, top - ph - s * 0.13, k.w * 0.64, s * 0.13, s * 0.022); c.fill(); if (!small) label(c, "একই ওজন", cx, top - ph - s * 0.064, s * 0.056, "#fff", INK); }
      else if (p.step === "heat") for (const q of [k.l, k.l + k.w]) { c.fillStyle = "#ffd9ae"; box(c, q - s * 0.045, top - ph - s * 0.045, s * 0.09, s * 0.035, s * 0.01); c.fill(); }
      else { const y = top - ph - s * 0.17, on = hot === "lid" || hold === "lid"; put(c, glow("255 200 130"), cx, y, s * 0.2, on ? 0.9 : 0.45); c.fillStyle = metal(cx - s * 0.15, cx + s * 0.15); box(c, cx - s * 0.15, y - s * 0.03, s * 0.3, s * 0.06, s * 0.03); c.fill(); if (!small) { line(c, `rgb(255 244 228 / ${on ? 0.95 : 0.35 + 0.3 * Math.sin(t * 4)})`, 1.6); box(c, cx - s * 0.17, y - s * 0.05, s * 0.34, s * 0.1, s * 0.05); c.stroke(); } }
      if (small) return;
      for (let q = 10; q <= BIG; q += 10) { const y = Y(heightOf(q)); line(c, "rgb(255 236 212 / .6)", 1.3); seg(c, k.l - s * 0.035, y, k.l, y); label(c, bn(q), k.l - s * 0.09, y, s * 0.05, SOFT, INK); } label(c, "লিটার", k.l - s * 0.06, up - s * 0.055, s * 0.05, SOFT, INK);
      label(c, `${bn(Math.round(warm))} K`, cx, k.b + s * 0.325, s * 0.066, "#fff", INK);

      // চাপ মাপার ঘড়ি: কাঁটাটা কাঁপে, কারণ ধাক্কাগুলো একটা একটা করে আসে
      const gx = f.x + s * 0.62, gy = f.y - v * 0.5, G = s * 0.31, ang = (q: number) => Math.PI * (0.8 + 1.4 * clamp(q / 500)); c.fillStyle = "rgb(20 7 2 / .6)"; c.beginPath(); c.arc(gx, gy, G, 0, TAU); c.fill(); line(c, "#e9a566", s * 0.018); c.stroke();
      line(c, "rgb(255 236 212 / .2)", s * 0.03); c.lineCap = "butt"; c.beginPath(); c.arc(gx, gy, G * 0.8, ang(0), ang(500)); c.stroke(); line(c, "#ffb765", s * 0.03); c.beginPath(); c.arc(gx, gy, G * 0.8, ang(0), Math.max(ang(0) + 0.001, ang(dial))); c.stroke();
      for (let q = 0; q <= 500; q += 100) { const a = ang(q); line(c, "rgb(255 240 220 / .85)", 1.5); seg(c, gx + Math.cos(a) * G * 0.86, gy + Math.sin(a) * G * 0.86, gx + Math.cos(a) * G * 0.72, gy + Math.sin(a) * G * 0.72); if (q % 500 === 0) label(c, bn(q), gx + Math.cos(a) * G * 0.86 + (q ? -1 : 1) * s * 0.03, gy + Math.sin(a) * G * 0.86 + s * 0.055, s * 0.045, SOFT, INK); }
      const a = ang(dial); c.lineCap = "round"; line(c, "#fff", s * 0.014); seg(c, gx - Math.cos(a) * G * 0.14, gy - Math.sin(a) * G * 0.14, gx + Math.cos(a) * G * 0.66, gy + Math.sin(a) * G * 0.66); dot(c, gx, gy, s * 0.026, "#ffd9ae"); label(c, "চাপ, kPa", gx, gy + G * 0.5, s * 0.052, SOFT, INK);

      // গ্রাফ: ড্যাশ দাগ সূত্রের, বিন্দুগুলো ধাক্কা গুনে মাপা
      const g = plot(f), GX = (q: number) => g.l + ((g.r - g.l) * q) / xMax(p), GY = (q: number) => g.b - ((g.b - g.t) * Math.min(q, yMax(p))) / yMax(p), val = (at: number) => { const z = state(p.step, at, p.n); return p.step === "float" ? z.V : z.P; };
      line(c, "rgb(255 236 212 / .12)", 1); for (let i = 1; i <= 4; i++) { seg(c, g.l, g.b - ((g.b - g.t) * i) / 4, g.r, g.b - ((g.b - g.t) * i) / 4); seg(c, g.l + ((g.r - g.l) * i) / 4, g.t, g.l + ((g.r - g.l) * i) / 4, g.b); } line(c, "rgb(255 236 212 / .6)", 1.5); poly(c, [[g.l, g.t], [g.l, g.b], [g.r, g.b]], false); c.stroke();
      const from = p.step === "press" ? 6 : 0, path: P2[] = []; for (let i = 0; i <= 60; i++) { const q = from + ((xMax(p) - from) * i) / 60, z = val(q); if (z <= yMax(p)) path.push([GX(q), GY(z)]); } line(c, "rgb(255 214 160 / .75)", 1.8); c.setLineDash([5, 5]); poly(c, path, false); c.stroke(); c.setLineDash([]);
      const here = GX(p.at), y1 = GY(val(p.at)); line(c, "rgb(255 236 212 / .45)", 1.2); c.setLineDash([3, 4]); seg(c, here, g.b, here, y1); seg(c, g.l, y1, here, y1); c.setLineDash([]);
      for (const [q, z] of marks.get(id) ?? []) { const on = q === p.at; if (on) put(c, glow("255 214 150"), GX(q), GY(z), s * 0.1, 0.9); dot(c, GX(q), GY(z), s * (on ? 0.028 : 0.018), INK); dot(c, GX(q), GY(z), s * (on ? 0.02 : 0.012), on ? "#fff" : "#ffc078"); }
      const [nx, ny, mx] = p.step === "press" ? ["আয়তন, লিটার", "চাপ", 50] : ["তাপমাত্রা, K", p.step === "float" ? "আয়তন" : "চাপ", 600]; label(c, ny, g.l, g.t - s * 0.05, s * 0.054, SOFT, INK); label(c, nx, (g.l + g.r) / 2, g.b + s * 0.13, s * 0.054, SOFT, INK); label(c, bn(0), g.l, g.b + s * 0.075, s * 0.048, SOFT, INK); label(c, bn(mx), GX(mx), g.b + s * 0.13, s * 0.048, SOFT, INK);
      label(c, "বিন্দু: মাপা, দাগ: সূত্র", (g.l + g.r) / 2, g.b + s * 0.225, s * 0.05, "rgb(255 238 216 / .7)", INK);
      knob(c, here, g.b, s * 0.032, t, hot === "axis" || hold === "axis", "255 190 110", "#ffb869", "#b4480c");
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile<GasP>(makeGas, (t) => ({ step: "float", at: 400 - 170 * Math.cos(t * 0.8), n: 1.5, run: true, set: no, tell: no }), 1.04, -0.06);
