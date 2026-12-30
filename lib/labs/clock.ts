import { dot, glow, line, mod, poly, put, rnd, seg, starsBack, TAU, type C, type Stage } from "../draw";
import { bn } from "../format";
import { box, clamp, label, mini, near, tall, tile, type Sim } from "./sim";

export type Trek = "tick" | "twins" | "muon";
/** at: আলোর বেগের শতকরা কত; pick: তিনটা বোতামের কোনটা (তারা বা উচ্চতা) */
export type TimeP = { step: Trek; at: number; pick: number; run: boolean };
export const REACHES: Record<Trek, [number, number, number]> = { tick: [0, 99, 1], twins: [80, 99, 1], muon: [95, 99.95, 0.05] };
/** তারার দূরত্ব আলোকবর্ষে, মিউয়ন জন্মানোর উচ্চতা কিলোমিটারে */
export const STARS = [{ name: "প্রক্সিমা", ly: 4.2 }, { name: "সিরিয়াস", ly: 8.6 }, { name: "ভেগা", ly: 25 }], HEIGHTS = [5, 10, 15];
/** লরেন্টজ গুণক γ: চলন্ত ঘড়ি যত গুণ ধীর */
export const gamma = (at: number) => 1 / Math.sqrt(1 - (at / 100) ** 2);
/** তারায় গিয়ে ফিরে আসা: পৃথিবীতে আর রকেটে কত বছর (সমান বেগে, ঘোরার সময়টুকু বাদ) */
export const trip = (at: number, ly: number) => { const home = (2 * ly) / (at / 100); return { home, ship: home / gamma(at) }; };
export const YOUNG = 20;
/** মিউয়নের গড় আয়ু ২.১৯৭ মাইক্রোসেকেন্ড। কত ভাগ মাটিতে পৌঁছায়, আর সময় ধীর না হলে কত ভাগ পৌঁছাত */
const LIFE = 2.197e-6, LIGHT = 299792458;
export const survive = (at: number, km: number) => { const l = (at / 100) * LIGHT * LIFE; return { real: Math.exp((-km * 1000) / (l * gamma(at))), naive: Math.exp((-km * 1000) / l) }; };

const INK = "rgb(26 9 2 / .92)", SOFT = "rgb(255 238 216 / .9)", FAINT = "rgb(255 238 216 / .7)", PACE = 0.95, GAP = 0.44, SHOW = 5.2, REST = 1.9;

/** পাশ থেকে দেখা রকেট, নাক ডান দিকে। চলার দিকে squash গুণ চাপা (দৈর্ঘ্য সংকোচন) */
function ship(c: C, x: number, y: number, s: number, squash: number, fire: number, t: number, bare = false) {
  c.save(); c.translate(x, y); c.scale(squash, 1); const L = 0.42 * s, h = 0.3 * s;
  if (fire > 0.02) { const k = (0.8 + 0.2 * Math.sin(t * 31)) * fire; put(c, glow("255 150 60"), -L * 1.05, 0, s * 0.34 * k, 0.9); c.fillStyle = "rgb(255 206 130 / .9)"; poly(c, [[-L * 0.92, -h * 0.4], [-L * (1.05 + 0.5 * k), 0], [-L * 0.92, h * 0.4]]); c.fill(); }
  c.fillStyle = "#a33d12"; for (const q of [-1, 1]) { poly(c, [[-L * 0.45, q * h * 0.92], [-L * 0.95, q * h * 1.34], [-L * 1.02, q * h * 1.3], [-L * 0.86, q * h * 0.7]]); c.fill(); }
  const g = c.createLinearGradient(0, -h, 0, h); g.addColorStop(0, "#fff8ee"); g.addColorStop(0.5, "#eccdaa"); g.addColorStop(1, "#a2704a"); c.fillStyle = g; c.beginPath(); c.moveTo(-L * 0.92, -h * 0.72); c.quadraticCurveTo(-L * 0.5, -h, 0, -h); c.quadraticCurveTo(L * 0.62, -h, L * 1.12, 0); c.quadraticCurveTo(L * 0.62, h, 0, h); c.quadraticCurveTo(-L * 0.5, h, -L * 0.92, h * 0.72); c.closePath(); c.fill();
  c.save(); c.clip(); c.fillStyle = "#e2571c"; c.fillRect(L * 0.66, -h, L, h * 2); c.fillRect(-L * 0.74, -h, L * 0.1, h * 2); c.restore(); if (!bare) { c.fillStyle = "#1d0a05"; box(c, -L * 0.5, -h * 0.86, L * 0.98, h * 1.72, h * 0.16); c.fill(); } else { c.fillStyle = "#3b180a"; c.beginPath(); c.arc(L * 0.18, 0, h * 0.42, 0, TAU); c.fill(); line(c, "#c98a5a", h * 0.12); c.stroke(); } c.restore();
}
/** দুই আয়না, মাঝে আলো। up: ০ নিচে, ১ ওপরে */
function mirrors(c: C, x: number, y: number, s: number, squash: number, up: number, hit: number) {
  const h = (GAP / 2) * s, w = 0.13 * s * squash; for (const q of [-1, 1]) { const lit = clamp(1 - Math.abs(hit - (q < 0 ? 1 : 0)) * 7); put(c, glow("255 210 140"), x, y + q * h, s * 0.16, lit); c.fillStyle = "#ffeed6"; c.fillRect(x - w, y + q * h - (q < 0 ? s * 0.022 : 0), w * 2, s * 0.022); } const py = y + h - up * h * 2; put(c, glow("255 214 130"), x, py, s * 0.13, 1); dot(c, x, py, s * 0.022, "#fffaf0");
}
/** কাঁটাওয়ালা ঘড়ি: এক টিকে এক ঘর, বারো ঘরে এক পাক */
function dial(c: C, x: number, y: number, r: number, n: number, warm: boolean) {
  put(c, glow(warm ? "255 160 80" : "255 220 170"), x, y, r * 2, 0.35); const g = c.createRadialGradient(x - r * 0.3, y - r * 0.4, 0, x, y, r); g.addColorStop(0, "#fffaf1"); g.addColorStop(1, "#ecd2b2"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); line(c, warm ? "#e2571c" : "#8a5a34", r * 0.13); c.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line(c, "#8a5a34", r * (i % 3 ? 0.035 : 0.075)); seg(c, x + Math.sin(a) * r * 0.76, y - Math.cos(a) * r * 0.76, x + Math.sin(a) * r * 0.87, y - Math.cos(a) * r * 0.87); }
  c.fillStyle = warm ? "rgb(226 87 28 / .3)" : "rgb(138 90 52 / .24)"; const a = (mod(n, 12) / 12) * TAU; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r * 0.7, -Math.PI / 2, a - Math.PI / 2); c.closePath(); c.fill(); line(c, warm ? "#c33f0c" : "#4a2413", r * 0.09); c.lineCap = "round"; seg(c, x, y, x + Math.sin(a) * r * 0.66, y - Math.cos(a) * r * 0.66); dot(c, x, y, r * 0.09, "#4a2413");
}
const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(" ")})`;
/** যমজদের একজন: বয়স বাড়লে চুল পাকে, ভাঁজ পড়ে */
function twin(c: C, x: number, y: number, r: number, age: number, space: boolean) {
  const grey = clamp((age - 32) / 38), old = clamp((age - 42) / 30), hair = mix([66, 30, 14], [246, 240, 232], grey), skin = "#f0bd8c"; put(c, glow("255 170 100"), x, y, r * 2.3, 0.35);
  c.fillStyle = space ? "#f4e6d4" : "#d9692c"; c.beginPath(); c.moveTo(x - r * 1.15, y + r * 1.75); c.quadraticCurveTo(x - r * 1.1, y + r * 0.92, x, y + r * 0.92); c.quadraticCurveTo(x + r * 1.1, y + r * 0.92, x + r * 1.15, y + r * 1.75); c.closePath(); c.fill(); if (space) { c.fillStyle = "#e2571c"; c.fillRect(x - r * 0.62, y + r * 1.3, r * 0.34, r * 0.2); }
  c.fillStyle = hair; c.beginPath(); c.arc(x, y - r * 0.14, r * 0.98, Math.PI * 0.94, Math.PI * 2.06); c.lineTo(x + r * 0.86, y + r * 0.18); c.lineTo(x - r * 0.86, y + r * 0.18); c.closePath(); c.fill(); for (const q of [-1, 1]) dot(c, x + q * r * 0.8, y + r * 0.12, r * 0.17, "#dba572");
  c.fillStyle = skin; c.beginPath(); c.ellipse(x, y + r * 0.08, r * 0.78, r * 0.9, 0, 0, TAU); c.fill(); c.fillStyle = hair; c.beginPath(); c.moveTo(x - r * 0.8, y - r * 0.02); c.quadraticCurveTo(x - r * 0.74, y - r * 0.92, x, y - r * 0.94); c.quadraticCurveTo(x + r * 0.74, y - r * 0.92, x + r * 0.8, y - r * 0.02); c.quadraticCurveTo(x + r * (0.52 - 0.1 * old), y - r * (0.44 + 0.2 * old), x - r * 0.1, y - r * (0.42 + 0.2 * old)); c.quadraticCurveTo(x - r * 0.6, y - r * (0.4 + 0.12 * old), x - r * 0.8, y - r * 0.02); c.fill();
  for (const q of [-1, 1]) { dot(c, x + q * r * 0.29, y + r * 0.1, r * 0.085, "#3a1a0c"); line(c, hair, r * 0.09); c.lineCap = "round"; seg(c, x + q * r * 0.17, y - r * 0.12, x + q * r * 0.42, y - r * 0.14); if (old > 0.05) { line(c, `rgb(150 86 46 / ${old * 0.8})`, r * 0.045); seg(c, x + q * r * 0.5, y + r * 0.07, x + q * r * 0.62, y); seg(c, x + q * r * 0.5, y + r * 0.13, x + q * r * 0.64, y + r * 0.14); seg(c, x + q * r * 0.24, y + r * 0.4, x + q * r * 0.36, y + r * 0.58); } } if (old > 0.25) { line(c, `rgb(150 86 46 / ${old * 0.6})`, r * 0.04); for (const q of [0.42, 0.54]) seg(c, x - r * 0.26, y - r * q, x + r * 0.26, y - r * q); }
  line(c, "#8f4a26", r * 0.075); c.beginPath(); c.arc(x, y + r * 0.42, r * 0.26, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); if (space) { line(c, "rgb(255 246 230 / .85)", r * 0.1); c.beginPath(); c.arc(x, y, r * 1.2, 0.72 * Math.PI, 2.28 * Math.PI); c.stroke(); c.fillStyle = "rgb(255 236 206 / .1)"; c.beginPath(); c.arc(x, y, r * 1.2, 0, TAU); c.fill(); }
}
const planet = (c: C, x: number, y: number, r: number) => { put(c, glow("120 180 255"), x, y, r * 2, 0.5); const g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, "#a9dcff"); g.addColorStop(0.6, "#2f7fd0"); g.addColorStop(1, "#0c2f63"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.save(); c.clip(); c.fillStyle = "#4da36a"; for (const [a, b, q] of [[-0.35, -0.2, 0.42], [0.35, 0.35, 0.36], [0.45, -0.5, 0.2]]) { c.beginPath(); c.ellipse(x + a * r, y + b * r, q * r, q * r * 0.7, 0.5, 0, TAU); c.fill(); } c.restore(); };

type Speck = { side: number; x: number; y: number; end: number; gone: number };
export function makeClock(): Sim<TimeP> {
  let was = "", x = -0.55, home = 0, own = 0, b = 0, year = 0, owe = 0, key = ""; const trail: [number, number, number][] = [], specks: Speck[] = []; let seed = 1;
  const bounceUp = (n: number) => 1 - Math.abs(mod(n * 2, 2) - 1);
  return {
    draw(c, f, t, dt, p) {
      const { s } = f, v = tall(f), small = mini(), d = p.run ? dt : 0; if (was !== p.step) { was = p.step; x = -0.55; home = own = year = owe = 0; b = p.at / 100; trail.length = specks.length = 0; }
      starsBack(c, f, t, 90);
      if (p.step === "tick") {
        // পর্দায় আলো যায় সেকেন্ডে PACE একক। রকেট, তার আলো আর পৃথিবীর আলো তিনটাই এই এক মাপে
        b = Math.abs(b - p.at / 100) < 0.002 ? p.at / 100 : near(b, p.at / 100, dt, 9); const G = 1 / Math.sqrt(1 - b * b), beat = (2 * GAP) / PACE, y1 = f.y - v * (small ? 0 : 0.5), y2 = f.y + v * 0.42; home += d / beat; own += d / G / beat; if (!p.at) x = near(x, 0, d, 2.5); else x += b * PACE * d; const edge = f.x / s + 0.5 / G; if (x > edge) { x = -edge; trail.length = 0; }
        if (small && !trail.length) { x = 0.12; own = 1.3; for (let i = 80; i > 0; i--) trail.push([x - (i / 80) * 2.4 * b * PACE, GAP / 2 - bounceUp(own - ((i / 80) * 2.4) / G / beat) * GAP, home - ((i / 80) * 2.4) / beat]); } // কার্ডে শুরুতেই আলোর পথটা দেখা যায়
        const up = bounceUp(own), py = (GAP / 2 - up * GAP) * s; if (d) trail.push([x, py / s, home]); while (trail.length && trail[0][2] < home - 3.2) trail.shift();
        ship(c, f.x + x * s, y1, s, 1 / G, b > 0.01 ? clamp(0.35 + b) : 0, t); if (b > 0.01) for (let i = 1; i < trail.length; i++) { const [a1, b1] = trail[i - 1], [a2, b2] = trail[i], k = i / trail.length; line(c, `rgb(255 214 140 / ${0.85 * k})`, s * 0.013); c.lineCap = "round"; seg(c, f.x + a1 * s, y1 + b1 * s, f.x + a2 * s, y1 + b2 * s); }
        mirrors(c, f.x + x * s, y1, s, 1 / G, up, up); if (small) return;
        const X = f.x - s * 0.72; line(c, "rgb(255 226 190 / .22)", 1.2); c.setLineDash([4, 7]); seg(c, f.x - s, f.y + v * 0.02, f.x + s, f.y + v * 0.02); c.setLineDash([]); const floor = y2 + (GAP / 2 + 0.05) * s; line(c, "#7c4a28", s * 0.03); for (const q of [-1, 1]) seg(c, X + q * s * 0.16, floor, X + q * s * 0.16, floor - (GAP + 0.1) * s); line(c, "#b8804f", s * 0.03); seg(c, X - s * 0.2, floor, X + s * 0.2, floor); const u2 = bounceUp(home); line(c, "rgb(255 214 140 / .5)", s * 0.013); seg(c, X, y2 - (GAP / 2) * s, X, y2 + (GAP / 2) * s); mirrors(c, X, y2, s, 1, u2, u2); label(c, "পৃথিবীর ঘড়ি", X, floor + s * 0.09, s * 0.052, SOFT, INK);
        const r = s * 0.2; for (const [q, n, name] of [[0.02, home, "পৃথিবী"], [0.68, own, "রকেট"]] as const) { dial(c, f.x + q * s, y2, r, n, name === "রকেট"); label(c, `${name}: ${bn(Math.floor(n))} টিক`, f.x + q * s, floor + s * 0.09, s * 0.062, SOFT, INK); }
        label(c, "আলোকে অনেক ধীর করে আঁকা", f.x, f.y + v * 0.9, s * 0.046, FAINT, INK); return;
      }
      if (p.step === "twins") {
        const star = STARS[p.pick], { home: H, ship: S } = trip(p.at, star.ly), now = `${p.at}/${p.pick}`; if (now !== key) { key = now; year = 0; } if (d) { year += (H * d) / SHOW; if (year > H * (1 + REST / SHOW)) year = 0; } const k = clamp(year / H), away = 1 - Math.abs(2 * k - 1), back = k > 0.5, y1 = f.y - v * 0.6, xa = f.x - s * 0.82, xb = f.x + s * 0.8, gx = xa + (xb - xa) * (0.2 + 0.68 * away);
        line(c, "rgb(255 226 190 / .3)", 1.4); c.setLineDash([3, 8]); seg(c, xa + s * 0.14, y1, xb - s * 0.1, y1); c.setLineDash([]); planet(c, xa, y1, s * 0.12); put(c, glow("255 236 200"), xb, y1, s * 0.34, 1); dot(c, xb, y1, s * 0.055, "#fffaf0"); label(c, "পৃথিবী", xa, y1 + s * 0.2, s * 0.054, SOFT, INK); label(c, star.name, xb, y1 + s * 0.2, s * 0.054, SOFT, INK); label(c, `${bn(star.ly)} আলোকবর্ষ`, f.x, y1 + s * 0.2, s * 0.052, FAINT, INK);
        c.save(); c.translate(gx, y1); if (back && k < 1) c.scale(-1, 1); ship(c, 0, 0, s * 0.34, 1, k > 0 && k < 1 ? 1 : 0, t, true); c.restore();
        const r = s * 0.2, y2 = f.y + v * 0.24; for (const [q, all, name] of [[-0.5, H, "পৃথিবীর যমজ"], [0.5, S, "রকেটের যমজ"]] as const) { const X = f.x + q * s, age = YOUNG + all * k; twin(c, X, y2, r, age, q > 0); label(c, name, X, y2 - r * 1.62, s * 0.056, SOFT, INK); label(c, `বয়স ${bn(Math.floor(age + 1e-9))}`, X, y2 + r * 2.22, s * 0.095, "#ffe1b8", INK);
          const bw = s * 0.78, by = y2 + r * 2.72, full = bw * (all / H); c.fillStyle = "rgb(255 236 212 / .16)"; box(c, X - bw / 2, by, bw, s * 0.03, s * 0.015); c.fill(); if (k > 0.01) { c.fillStyle = q > 0 ? "#ff9d4a" : "#ffe1b8"; box(c, X - bw / 2, by, Math.max(s * 0.03, full * k), s * 0.03, s * 0.015); c.fill(); } } return;
      }
      // মিউয়ন: একই আকাশ দুবার, বাঁয়ে সময় ধীর হয় না, ডানে হয়
      const km = HEIGHTS[p.pick], { real, naive } = survive(p.at, km), roof = f.y - v * 0.8, land = f.y + v * 0.62, tallness = land - roof; { const q = c.createLinearGradient(0, land, 0, f.h); q.addColorStop(0, "#6b3412"); q.addColorStop(1, "#1a0903"); c.fillStyle = q; c.fillRect(0, land, f.w, f.h - land); line(c, "rgb(255 226 190 / .6)", 1.5); seg(c, 0, land, f.w, land); }
      line(c, "rgb(255 226 190 / .22)", 1.2); c.setLineDash([4, 7]); seg(c, f.x, roof - s * 0.05, f.x, land); c.setLineDash([]); if (key !== `${p.at}/${p.pick}`) key = `${p.at}/${p.pick}`; owe += d * 26; const len = [-1 / Math.log(naive), -1 / Math.log(real)]; while (owe > 1) { owe--; for (const side of [0, 1]) { const u = Math.max(1e-9, rnd(seed, 12.98 + side)); specks.push({ side, x: rnd(seed, 78.23 + side * 3), y: 0, end: -Math.log(u) * len[side], gone: 0 }); seed = (seed + 1) % 5000; } }
      for (let i = specks.length - 1; i >= 0; i--) { const q = specks[i], stop = Math.min(1, q.end); if (q.gone || q.y >= stop) { if (!q.gone) q.y = stop; q.gone += d; } else q.y = Math.min(stop, q.y + d * 0.75); if (q.gone > 0.45) { specks.splice(i, 1); continue; }
        const X = f.x + s * ((q.side ? 0.1 : -0.94) + q.x * 0.84), Y = roof + q.y * tallness, made = q.end >= 1, a = 1 - q.gone / 0.45; if (!q.gone) { const from = Math.max(roof, Y - s * 0.17), gr = c.createLinearGradient(0, from, 0, Y); gr.addColorStop(0, "rgb(255 190 110 / 0)"); gr.addColorStop(1, "rgb(255 214 150 / .9)"); c.strokeStyle = gr; c.lineWidth = s * 0.012; seg(c, X, from, X, Y); put(c, glow("255 200 120"), X, Y, s * 0.06, 0.9); dot(c, X, Y, s * 0.011, "#fffaf0"); } else if (made) { put(c, glow("255 220 150"), X, Y, s * (0.09 + 0.1 * (1 - a)), a); } else { line(c, `rgb(255 170 110 / ${a * 0.7})`, 1.3); c.beginPath(); c.arc(X, Y, s * (0.012 + 0.03 * (1 - a)), 0, TAU); c.stroke(); } }
      line(c, "rgb(255 238 216 / .6)", 1.4); for (const [q, name, n] of [[-0.52, "সময় ধীর না হলে", naive], [0.52, "আসলে যা হয়", real]] as const) { label(c, name, f.x + q * s, roof - s * 0.1, s * 0.06, SOFT, INK); label(c, n < 0.0005 ? "নামে প্রায় শূন্য" : `নামে ${bn((n * 100).toFixed(1))}%`, f.x + q * s, land + v * 0.12, s * 0.075, "#ffe1b8", INK); }
      label(c, `${bn(km)} কিমি ওপর থেকে`, f.x, f.y + v * 0.9, s * 0.05, FAINT, INK);
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile<TimeP>(makeClock, () => ({ step: "tick", at: 80, pick: 0, run: true }), 1.5, 0);
