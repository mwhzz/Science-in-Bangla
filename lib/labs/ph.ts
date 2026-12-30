import { ball, dot, glow, hexBack, line, put, ring, rnd, seg, TAU, text, zoom, type C } from "../draw";
import { bn } from "../format";
import { box, clamp, near, label, tile, type Sim } from "./sim";

/** ইচ্ছে করেই এলোমেলো সাজানো, যাতে আগে অনুমান করতে হয় */
export const THINGS = [
  { n: "বিশুদ্ধ পানি", v: 7, art: "water" }, { n: "দুধ", v: 6.6, art: "milk" }, { n: "লেবুর রস", v: 2.2, art: "lemon" }, { n: "সাবান পানি", v: 10, art: "soap" },
  { n: "কলা", v: 5, art: "banana" }, { n: "চুনের পানি", v: 12.4, art: "lime" }, { n: "ভিনেগার", v: 2.8, art: "vinegar" }, { n: "বেকিং সোডা", v: 8.3, art: "soda" },
];
type RGB = [number, number, number];
const STOPS: [number, RGB][] = [[0, [217, 43, 43]], [2.5, [240, 99, 43]], [4.2, [245, 166, 35]], [5.6, [243, 212, 59]], [7, [75, 174, 79]], [8.7, [31, 154, 134]], [10.6, [43, 111, 208]], [12.6, [90, 63, 176]], [14, [74, 42, 148]]];
/** ইউনিভার্সাল ইন্ডিকেটরের রং */
export const phColor = (v: number): RGB => {
  const i = Math.max(1, STOPS.findIndex(([p]) => p >= v)), [a, x] = STOPS[i - 1], [b, y] = STOPS[i], t = (v - a) / (b - a);
  return x.map((n, k) => Math.round(n + (y[k] - n) * t)) as RGB;
};
/** ১০০ মিলি পানিতে ০.০১ M অ্যাসিড (ধনাত্মক n) বা ক্ষারের (ঋণাত্মক) ০.১ মিলি করে n ফোঁটা */
export const dropPh = (n: number) => { const d = n * 1e-5, h = d >= 0 ? (d + Math.sqrt(d * d + 4e-14)) / 2 : 1e-14 / ((-d + Math.sqrt(d * d + 4e-14)) / 2); return -Math.log10(h); };
export type PhP = { v: number; art: string; turn: number; tried: number[] };

const css = (r: RGB | number[], a = 1) => `rgb(${r.map(Math.round).join(" ")} / ${a})`;
const JUICE: Record<string, string> = { lemon: "#ffe98a", milk: "#ffffff", banana: "#fff0b8", soap: "#ffd3ea", vinegar: "#f3c98a", water: "#d8f0ff", soda: "#ffffff", lime: "#f4f6ff", acid: "#ffc9c0", base: "#c9d2ff" };

/** বিকারের ওপরে ধরা জিনিসটা; মুখটা (0, 0)-তে */
function thing(c: C, art: string, x: number, y: number, u: number, t: number) {
  c.save(); c.translate(x, y); c.scale(u, u); c.lineJoin = "round"; c.lineCap = "round"; const bottle = (body: string, low: string, cap: string, tag: string) => {
    c.rotate(0.55); const g = c.createLinearGradient(-0.3, 0, 0.3, 0); g.addColorStop(0, body); g.addColorStop(1, low);
    c.fillStyle = g; c.beginPath(); c.moveTo(-0.1, -0.02); c.lineTo(-0.1, -0.22); c.bezierCurveTo(-0.1, -0.4, -0.3, -0.36, -0.3, -0.6); c.lineTo(-0.3, -1.1); c.quadraticCurveTo(-0.3, -1.2, -0.2, -1.2); c.lineTo(0.2, -1.2); c.quadraticCurveTo(0.3, -1.2, 0.3, -1.1); c.lineTo(0.3, -0.6); c.bezierCurveTo(0.3, -0.36, 0.1, -0.4, 0.1, -0.22); c.lineTo(0.1, -0.02); c.closePath(); c.fill(); line(c, "rgb(255 255 255 / .6)", 0.03); c.stroke(); c.fillStyle = tag; c.fillRect(-0.3, -0.98, 0.6, 0.32); line(c, "rgb(255 255 255 / .55)", 0.05); seg(c, -0.21, -0.55, -0.21, -1.08); c.fillStyle = cap; box(c, -0.13, -0.07, 0.26, 0.08, 0.03); c.fill();
  };
  if (art === "lemon") {
    c.translate(0, -0.34); c.rotate(0.1 * Math.sin(t * 2)); c.fillStyle = "#f2b90c"; c.beginPath(); c.arc(0, 0, 0.44, 0, TAU); c.fill(); dot(c, 0, 0, 0.385, "#fff8d6"); for (let i = 0; i < 9; i++) { const q = (i / 9) * TAU; c.fillStyle = i % 2 ? "#ffdf4d" : "#ffe778"; c.beginPath(); c.moveTo(Math.cos(q) * 0.05, Math.sin(q) * 0.05); c.arc(0, 0, 0.345, q - 0.29, q + 0.29); c.closePath(); c.fill(); }
    c.fillStyle = "rgb(255 255 255 / .5)"; c.beginPath(); c.ellipse(-0.14, -0.2, 0.1, 0.04, -0.6, 0, TAU); c.fill();
  } else if (art === "banana") {
    c.translate(0, -0.32); c.rotate(-0.25); const g = c.createLinearGradient(0, -0.3, 0, 0.35); g.addColorStop(0, "#ffe873"); g.addColorStop(1, "#d99a0a"); c.fillStyle = g; c.beginPath(); c.moveTo(-0.66, -0.3); c.bezierCurveTo(-0.42, 0.32, 0.36, 0.42, 0.7, -0.16); c.lineTo(0.62, -0.24); c.bezierCurveTo(0.3, 0.06, -0.24, 0.02, -0.56, -0.36); c.closePath(); c.fill(); line(c, "rgb(140 86 0 / .5)", 0.025); c.beginPath(); c.moveTo(-0.6, -0.31); c.bezierCurveTo(-0.32, 0.18, 0.3, 0.24, 0.64, -0.17); c.stroke(); line(c, "#6d4708", 0.09); seg(c, -0.61, -0.33, -0.66, -0.46);
  } else if (art === "soap") {
    c.translate(0, -0.3); c.rotate(-0.2); const g = c.createLinearGradient(0, -0.3, 0, 0.3); g.addColorStop(0, "#ffd9ee"); g.addColorStop(1, "#ef6fb0"); c.fillStyle = g; box(c, -0.52, -0.25, 1.04, 0.5, 0.2); c.fill(); line(c, "rgb(255 255 255 / .75)", 0.03); box(c, -0.38, -0.14, 0.76, 0.28, 0.12); c.stroke();
    for (let i = 0; i < 7; i++) { const a = -0.55 + i * 0.18, b = 0.24 + 0.05 * Math.sin(t * 2 + i), r = 0.06 + 0.05 * rnd(i, 3.7); c.fillStyle = "rgb(255 255 255 / .35)"; c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); line(c, "rgb(255 255 255 / .9)", 0.018); ring(c, a, b, r); }
  } else if (art === "soda") {
    c.translate(0, -0.12); c.rotate(-0.24); line(c, "#d6dbe6", 0.09); seg(c, 0.3, 0, 1.15, -0.1); c.fillStyle = "#eef1f7"; c.beginPath(); c.ellipse(0, 0, 0.36, 0.15, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-0.32, -0.02); c.quadraticCurveTo(-0.04, -0.46, 0.32, -0.02); c.fill(); for (let i = 0; i < 9; i++) dot(c, -0.2 + 0.42 * rnd(i, 7.7), -0.06 - 0.1 * rnd(i, 2.9), 0.016, "#c3cad8");
  } else if (art === "acid" || art === "base") {
    const col = art === "acid" ? "#ff8f7d" : "#8c9dff"; c.fillStyle = "rgb(255 255 255 / .26)"; c.beginPath(); c.moveTo(-0.025, 0); c.lineTo(-0.1, -0.3); c.lineTo(-0.1, -0.86); c.lineTo(0.1, -0.86); c.lineTo(0.1, -0.3); c.lineTo(0.025, 0); c.closePath(); c.fill(); line(c, "rgb(255 255 255 / .9)", 0.03); c.stroke(); c.fillStyle = col; c.beginPath(); c.moveTo(-0.015, -0.03); c.lineTo(-0.075, -0.3); c.lineTo(-0.075, -0.6); c.lineTo(0.075, -0.6); c.lineTo(0.075, -0.3); c.lineTo(0.015, -0.03); c.fill();
    const g = c.createLinearGradient(-0.17, 0, 0.17, 0); g.addColorStop(0, "#fff"); g.addColorStop(0.35, col); g.addColorStop(1, "#4a1030"); c.fillStyle = g; box(c, -0.14, -0.94, 0.28, 0.1, 0.04); c.fill(); c.beginPath(); c.ellipse(0, -1.12, 0.16, 0.22, 0, 0, TAU); c.fill();
  } else if (art === "milk") bottle("#ffffff", "#c9d3e6", "#4a8cff", "#4a8cff");
  else if (art === "vinegar") bottle("#f0b468", "#8a4a12", "#5a2a08", "#fff1d8");
  else if (art === "lime") bottle("#f6f7fb", "#aeb6c8", "#8e98ad", "#7a6bd6");
  else bottle("rgb(214 238 255 / .75)", "rgb(120 190 240 / .6)", "#3f93dd", "rgb(80 160 230 / .85)");
  c.restore();
}

export function makePh(): Sim<PhP> {
  let turn = -1, art = "water", v = 7, goal = 7, col: number[] = phColor(7), wave = 0, time = 0;
  let drops: { at: number; col: string; to: number; hit: boolean }[] = [], plumes: { at: number; x: number; col: string }[] = [];
  return {
    tap: (x, _y, f) => { wave = 1; plumes.push({ at: time, x: clamp((x - f.x) / f.s, -0.5, 0.3), col: "255 255 255" }); },
    draw(c, f, t, dt, p) {
      const { s } = f, P = (x: number, y: number): [number, number] => [f.x + x * s, f.y + y * s]; time += dt;
      if (turn < 0) { turn = p.turn; art = p.art; v = goal = p.v; col = phColor(v); }
      if (turn !== p.turn) { turn = p.turn; art = p.art; const n = art === "acid" || art === "base" ? 1 : 4; for (let i = 0; i < n; i++) drops.push({ at: time + i * 0.2, col: JUICE[art], to: p.v, hit: false }); }
      const top = -0.04, mouth = -0.42, cx = -0.12, half = 0.5, low = 0.8;
      for (const d of drops) if (!d.hit && time - d.at > 0.36) { d.hit = true; goal = d.to; wave = Math.min(1.4, wave + 0.6); plumes.push({ at: time, x: cx + 0.06 * Math.sin(d.at * 40), col: phColor(d.to).join(" ") }); }
      drops = drops.filter((d) => time - d.at < 0.4); plumes = plumes.filter((q) => time - q.at < 2.4); if (!drops.length) goal = p.v;
      v = near(v, goal, dt, 2.6); const to = phColor(v); col = col.map((k, i) => near(k, to[i], dt, 6)); wave = near(wave, 0.12, dt, 1.4);
      const rgb = col.map(Math.round).join(" ");

      hexBack(c, f, t); put(c, glow(phColor(Math.round(v)).join(" ")), ...P(cx, 0.4), s * 1.55, 0.62);
      // টেবিল আর তার গায়ে আলোর ছাপ
      const g0 = c.createLinearGradient(0, f.y + low * s, 0, f.h); g0.addColorStop(0, "rgb(255 210 234 / .16)"); g0.addColorStop(1, "rgb(20 2 14 / .5)"); c.fillStyle = g0; c.fillRect(0, f.y + low * s, f.w, f.h); line(c, "rgb(255 220 238 / .4)", 1.2); seg(c, 0, f.y + low * s, f.w, f.y + low * s);
      c.save(); c.translate(...P(cx, low + 0.05)); c.scale(1, 0.16); put(c, glow(phColor(Math.round(v)).join(" ")), 0, 0, s * 0.95, 0.95); c.restore();

      // টেস্টটিউবের র‍্যাক: যা যা পরীক্ষা হয়েছে, তার রং এখানে জমা থাকে
      if (f.x - s * 1.36 > 0 && zoom === 1) {
        const x0 = f.x - s * 1.34, w = s * 0.56, y0 = f.y + s * 0.5, n = THINGS.length, tried = [...p.tried].sort((a, b) => a - b), gap = w / n;
        c.fillStyle = "rgb(20 4 16 / .45)"; box(c, x0 - s * 0.02, y0 + s * 0.26, w + s * 0.04, s * 0.045, s * 0.015); c.fill();
        for (let i = 0; i < n; i++) { const x = x0 + gap * (i + 0.5), r = gap * 0.33, a = y0 - s * 0.13, b = y0 + s * 0.27, has = tried[i]; if (has !== undefined) { const q = phColor(has); put(c, glow(q.join(" ")), x, y0 + s * 0.12, r * 4, 0.4); c.fillStyle = css(q, 0.95); c.beginPath(); c.moveTo(x - r, y0); c.lineTo(x + r, y0); c.lineTo(x + r, b - r); c.arc(x, b - r, r, 0, Math.PI); c.fill(); } c.fillStyle = "rgb(255 255 255 / .09)"; line(c, "rgb(255 255 255 / .75)", 1.4); c.beginPath(); c.moveTo(x - r, a); c.lineTo(x - r, b - r); c.arc(x, b - r, r, Math.PI, 0, true); c.lineTo(x + r, a); c.fill(); c.stroke(); }
        const wood = c.createLinearGradient(0, y0 + s * 0.02, 0, y0 + s * 0.09); wood.addColorStop(0, "#f3a9cf"); wood.addColorStop(1, "#7a1d56"); c.fillStyle = wood; box(c, x0 - s * 0.03, y0 - s * 0.075, w + s * 0.06, s * 0.035, s * 0.012); c.fill(); box(c, x0 - s * 0.03, y0 + s * 0.255, w + s * 0.06, s * 0.045, s * 0.012); c.fill(); for (const x of [x0 - s * 0.03, x0 + w + s * 0.005]) { box(c, x, y0 - s * 0.075, s * 0.025, s * 0.375, s * 0.01); c.fill(); }
        label(c, `${bn(tried.length)}/${bn(n)} পরীক্ষা হয়েছে`, x0 + w / 2, y0 - s * 0.2, s * 0.054, "rgb(255 255 255 / .9)");
      }

      // তরল
      const L = f.x + (cx - half) * s, W = half * 2 * s, T = f.y + top * s, B = f.y + low * s, r = s * 0.11, surf = (u: number) => T + s * 0.02 * wave * (Math.sin(u * 9 + t * 5) + 0.6 * Math.sin(u * 17 - t * 7)) + s * 0.004 * Math.sin(u * 6 + t * 1.6);
      c.save(); box(c, L, f.y - s * 0.34, W, B - f.y + s * 0.34, [0, 0, r, r] as unknown as number); c.clip();
      const g = c.createLinearGradient(0, T, 0, B); g.addColorStop(0, css(col.map((k) => k + (255 - k) * 0.28), 0.92)); g.addColorStop(0.35, css(col, 0.9)); g.addColorStop(1, css(col.map((k) => k * 0.62), 0.96));
      c.fillStyle = g; c.beginPath(); c.moveTo(L, B); for (let i = 0; i <= 24; i++) c.lineTo(L + (i / 24) * W, surf(i / 24)); c.lineTo(L + W, B); c.fill(); c.clip();
      for (const q of plumes) { const k = (time - q.at) / 2.4, a = (1 - k) ** 1.5; for (let i = 0; i < 6; i++) put(c, glow(q.col), f.x + (q.x + (rnd(i, 3.3) - 0.5) * 1.1 * k) * s, T + s * (0.06 + k * (0.2 + 0.6 * rnd(i, 8.1))), s * (0.1 + 0.42 * k), a * 0.8); }
      const side = c.createLinearGradient(L, 0, L + W, 0); side.addColorStop(0, "rgb(0 0 0 / .26)"); side.addColorStop(0.16, "rgb(255 255 255 / .16)"); side.addColorStop(0.3, "rgb(255 255 255 / 0)"); side.addColorStop(0.86, "rgb(0 0 0 / 0)"); side.addColorStop(1, "rgb(0 0 0 / .3)"); c.fillStyle = side; c.fillRect(L, T - s, W, B - T + s);
      for (let i = 0; i < 16; i++) { const k = (rnd(i, 5.1) + t * (0.05 + 0.07 * rnd(i, 2.2))) % 1, bx = L + W * (0.08 + 0.84 * rnd(i, 9.4)) + Math.sin(t * 2 + i) * 3, rr = s * (0.006 + 0.012 * rnd(i, 6.6)); line(c, `rgb(255 255 255 / ${0.6 * (1 - k)})`, 1.1); ring(c, bx, B - k * (B - T), rr); }
      // আয়ন: H⁺ বেশি মানে অম্লীয়, OH⁻ বেশি মানে ক্ষারীয়
      const ions = (n: number, seed: number, name: string, body: HTMLCanvasElement, ink: string) => { for (let i = 0; i < 30; i++) { const a = clamp(n - i); if (!a) break; const x = L + W * (0.09 + 0.64 * (0.5 + 0.5 * Math.sin(t * (0.1 + 0.14 * rnd(i, seed)) + i * 2.4 + seed * 2.3))), y = T + (B - T) * (0.13 + 0.76 * (0.5 + 0.5 * Math.sin(t * (0.12 + 0.12 * rnd(i, seed + 2)) + i * 1.7 + seed * 1.9))), q = Math.max(s * 0.046, zoom === 1 ? 10 : 0); put(c, body, x, y, q, a); c.save(); c.globalAlpha = a; text(c, name, x, y + 1, Math.max(s * 0.037, zoom === 1 ? 8.6 : 0), ink); c.restore(); } };
      ions(2 + Math.max(0, 7 - v) * 3.6, 4.4, "H⁺", ball("#fff", "#ffe3dc", "#f0a596"), "#a01616"); ions(2 + Math.max(0, v - 7) * 3.6, 7.9, "OH⁻", ball("#dfe6ff", "#5f74e8", "#1d2580"), "#fff");
      c.restore();
      c.save(); c.beginPath(); for (let i = 0; i <= 24; i++) { const x = L + (i / 24) * W; if (i) c.lineTo(x, surf(i / 24)); else c.moveTo(x, surf(0)); } line(c, "rgb(255 255 255 / .75)", 2); c.stroke(); c.restore();

      // কাচ
      const lip = f.y - s * 0.34; c.lineJoin = "round"; line(c, "rgb(255 255 255 / .8)", Math.max(2.4, s * 0.014)); c.beginPath(); c.moveTo(L - s * 0.05, lip - s * 0.02); c.quadraticCurveTo(L, lip, L, lip + s * 0.05); c.lineTo(L, B - r); c.quadraticCurveTo(L, B, L + r, B); c.lineTo(L + W - r, B); c.quadraticCurveTo(L + W, B, L + W, B - r); c.lineTo(L + W, lip + s * 0.05); c.quadraticCurveTo(L + W, lip, L + W + s * 0.05, lip - s * 0.02); c.stroke();
      line(c, "rgb(255 255 255 / .34)", s * 0.03); seg(c, L + s * 0.07, lip + s * 0.12, L + s * 0.07, B - s * 0.2);
      [75, 50, 25].forEach((n, i) => { const y = T + ((B - T) / 4) * (i + 1); line(c, "rgb(255 255 255 / .75)", 1.6); seg(c, L + W - s * 0.1, y, L + W - s * 0.012, y); label(c, bn(n), L + W - s * 0.16, y, s * 0.042, "rgb(255 255 255 / .85)"); });

      // জিনিসটা, আর তার থেকে পড়া ফোঁটা
      const lift = 0.02 * Math.sin(t * 1.5); thing(c, art, ...P(cx, mouth + lift), s * (art === "acid" || art === "base" ? 0.43 : 0.36), t);
      for (const d of drops) { const k = (time - d.at) / 0.36; if (k < 0) continue; const y = mouth + (top - mouth) * k * k, q = s * 0.026; const [x, yy] = P(cx, y); c.fillStyle = d.col; c.beginPath(); c.moveTo(x, yy - q * 2.2); c.bezierCurveTo(x + q * 0.4, yy - q, x + q, yy - q * 0.4, x + q, yy + q * 0.2); c.arc(x, yy + q * 0.2, q, 0, Math.PI); c.bezierCurveTo(x - q, yy - q * 0.4, x - q * 0.4, yy - q, x, yy - q * 2.2); c.fill(); }

      // pH মাপার দাগ
      const gx = f.x + s * 0.76, gt = f.y - s * 0.72, gh = s * 1.46, gw = s * 0.1, at = (k: number) => gt + gh * (1 - k / 14); const bar = c.createLinearGradient(0, gt + gh, 0, gt); STOPS.forEach(([k, q]) => bar.addColorStop(k / 14, css(q))); c.fillStyle = bar; box(c, gx - gw / 2, gt, gw, gh, gw / 2); c.fill(); line(c, "rgb(255 255 255 / .55)", 1.4); c.stroke();
      for (let k = 0; k <= 14; k++) { line(c, "rgb(255 255 255 / .7)", 1.2); seg(c, gx + gw * 0.62, at(k), gx + gw * (k % 7 ? 0.8 : 1), at(k)); if (k % 7 === 0) label(c, bn(k), gx + gw * 1.45, at(k), s * 0.058, "#fff"); }
      for (const k of p.tried) dot(c, gx, at(k), s * 0.014, "rgb(255 255 255 / .85)");
      const py = at(v); put(c, glow(rgb.split(" ").map((k) => Math.round(+k / 24) * 24).join(" ")), gx, py, s * 0.24, 0.9); c.fillStyle = "#fff"; c.beginPath(); c.arc(gx, py, gw * 0.72, 0, TAU); c.fill(); dot(c, gx, py, gw * 0.46, css(col)); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(gx - gw * 0.86, py); c.lineTo(gx - gw * 1.4, py - gw * 0.3); c.lineTo(gx - gw * 1.4, py + gw * 0.3); c.fill();
      label(c, "ক্ষার", gx, gt - s * 0.075, s * 0.06, "#fff"); label(c, "অ্যাসিড", gx, gt + gh + s * 0.08, s * 0.06, "#fff");
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile(makePh, (t) => { const turn = Math.floor(t / 3), x = THINGS[[3, 2, 5, 0][turn % 4]]; return { v: x.v, art: x.art, turn, tried: [] }; }, 1.3, 0.04);
