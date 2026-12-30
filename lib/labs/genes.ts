import { ball, dot, glow, leaf, line, motesBack, put, rnd, TAU, text, type C, type Stage } from "../draw";
import { bn } from "../format";
import { box, clamp, near, label, left, tile, type Sim } from "./sim";

export type GenesP = { a: string; b: string; garden: string[] | null; planted: number };
/** দুই গাছ থেকে চার রকম সন্তান */
export const cross = (a: string, b: string) => [...a].flatMap((x) => [...b].map((y) => [x, y].sort().join("")));
export const isTall = (g: string) => g.includes("T");
const TALL = ["#f4ffd0", "#c6ea4a", "#5d8a10"] as const, SHORT = ["#e7fff4", "#58c79a", "#0b5a40"] as const;

/** পাতার ছবি একবার এঁকে রাখা, পরে ঘুরিয়ে বসানো */
const press = new Map<string, HTMLCanvasElement>();
function leaflet(c: C, x: number, y: number, q: number, l: number, a: string, b: string) {
  let el = press.get(a); if (!el) { el = document.createElement("canvas"); el.width = 140; el.height = 90; leaf(el.getContext("2d")!, 5, 50, 0, 130, a, b); press.set(a, el); }
  const k = l / 130; c.save(); c.translate(x, y); c.rotate(q); c.scale(k, k); c.drawImage(el, -5, -50); c.restore();
}

/** মটরগাছ। h: মাটি থেকে ডগা; full দিলে ফুল, শুঁটি, আঁকশিসহ */
function pea(c: C, x: number, y: number, h: number, u: number, sway: number, full: boolean) {
  if (h < 1) return;
  const at = (k: number): [number, number] => [x + sway * h * k * k + (full ? Math.sin(k * 7) * u * 0.05 : 0), y - h * k], n = Math.max(2, Math.round(h / (u * (full ? 0.34 : 0.5))));
  c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); for (let i = 1; i <= 12; i++) c.lineTo(...at(i / 12)); line(c, "#1f8a4c", u * 0.1); c.stroke(); if (full) { line(c, "#a6f0bd", u * 0.035); c.stroke(); }
  for (let i = 1; i <= n; i++) {
    const [a, b] = at(i / n), l = u * (0.62 - 0.22 * (i / n));
    if (full) { leaflet(c, a, b, -0.42 + sway, l, "#cbffd9", "#1c9552"); leaflet(c, a, b, Math.PI + 0.42 + sway, l * 0.94, "#aef5c4", "#15834a"); if (i % 2 === 0 || n < 3) { const q = i % 4 ? 1 : -1; line(c, "#8fe0a8", u * 0.022); c.beginPath(); c.moveTo(a, b); c.bezierCurveTo(a + q * l * 0.5, b - l * 0.9, a + q * l * 1.1, b - l * 0.5, a + q * l * 0.8, b - l * 0.35); c.stroke(); } }
    else { c.fillStyle = i % 2 ? "#4fd183" : "#2fb268"; c.beginPath(); c.ellipse(a - l * 0.42, b, l * 0.42, l * 0.2, 0.4, 0, TAU); c.ellipse(a + l * 0.42, b, l * 0.42, l * 0.2, -0.4, 0, TAU); c.fill(); }
  }
  if (!full) return;
  const flower = (k: number, q: number) => { const [a, b] = at(k), fx = a + q * u * 0.3, fy = b - u * 0.16; line(c, "#8fe0a8", u * 0.03); c.beginPath(); c.moveTo(a, b); c.lineTo(fx, fy); c.stroke(); for (const [ox, oy, r, col] of [[-0.1, -0.06, 0.13, "#fff"], [0.1, -0.06, 0.13, "#fff"], [0, 0.05, 0.11, "#ffe1f2"]] as [number, number, number, string][]) dot(c, fx + ox * u, fy + oy * u, r * u, col); dot(c, fx, fy, u * 0.045, "#ffd84d"); };
  flower(0.98, 0.1); if (h > u * 1.4) { flower(0.66, -1); const [a, b] = at(0.42); c.save(); c.translate(a + u * 0.12, b + u * 0.02); c.rotate(1.05); c.fillStyle = "#7ddc6a"; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(u * 0.36, -u * 0.17, u * 0.74, 0); c.quadraticCurveTo(u * 0.36, u * 0.17, 0, 0); c.fill(); for (let i = 0; i < 4; i++) dot(c, u * (0.2 + i * 0.115), 0, u * 0.05, "#d8ffb4"); c.restore(); }
}
/** বাগানের গাছ: লম্বা আর খাটো, একটা করে এঁকে রাখা। দোলে পুরো ছবিটা হেলে, গজায় ছবিটা বড় হয়ে */
function sprout(c: C, big: boolean, x: number, y: number, h: number, sway: number) {
  const key = big ? "big" : "small", H = big ? 240 : 92; let el = press.get(key); if (!el) { el = document.createElement("canvas"); el.width = 90; el.height = H + 24; pea(el.getContext("2d")!, 45, H + 16, H, 62, 0, false); press.set(key, el); }
  const k = h / H; if (k < 0.02) return; c.save(); c.transform(k, 0, -sway * k, k, x, y); c.drawImage(el, -45, -H - 16); c.restore();
}
const soil = (c: C, x: number, y: number, w: number, h: number) => { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#5c4326"); g.addColorStop(1, "#22160a"); c.fillStyle = g; c.fillRect(x, y, w, h); c.fillStyle = "rgb(150 230 130 / .5)"; c.fillRect(x, y, w, 1.6); };

export function makeGenes(): Sim<GenesP> {
  let key = "", age = 9, sown = -1, grow = 9; const high = [0, 0, 0, 0];
  const allele = (c: C, g: string, x: number, y: number, r: number, a = 1) => { put(c, glow(g === "T" ? "210 255 90" : "90 230 170"), x, y, r * 2.5, 0.6 * a); put(c, g === "T" ? ball(...TALL) : ball(...SHORT), x, y, r, a); if (a > 0.5) text(c, g, x, y + r * 0.06, r * 1.15, g === "T" ? "#203a00" : "#002a1c", "700 {} Georgia, serif"); };
  const field = (c: C, f: Stage, t: number, p: GenesP) => {
    const { s } = f, list = p.garden!, rows = 5, cols = 20, y0 = f.y - s * 0.16;
    const g = c.createLinearGradient(0, y0 - s * 0.12, 0, f.h); g.addColorStop(0, "#1d5a34"); g.addColorStop(0.25, "#3a3a1c"); g.addColorStop(1, "#1a1006"); c.fillStyle = g; c.fillRect(0, y0 - s * 0.1, f.w, f.h); put(c, glow("230 255 170"), f.x + s * 0.7, f.y - s * 0.66, s * 0.9, 0.55); put(c, ball("#fffbe0", "#ffe98a", "#e0b030"), f.x + s * 0.78, f.y - s * 0.72, s * 0.09);
    for (let r = 0; r < rows; r++) {
      const k = r / (rows - 1), y = y0 + s * (0.08 + 0.98 * k ** 1.25), w = s * (1.72 + 0.34 * k), z = 0.62 + 0.5 * k; c.fillStyle = `rgb(20 10 2 / ${0.3 + 0.2 * k})`; c.beginPath(); c.ellipse(f.x, y + s * 0.012, w * 0.53, s * 0.032 * z, 0, 0, TAU); c.fill();
      for (let i = 0; i < cols; i++) { const j = r * cols + i, big = isTall(list[j]), q = clamp((grow - 0.012 * j) / 1.1), e = 1 - (1 - q) ** 3, x = f.x - w / 2 + (w * (i + 0.5)) / cols + (rnd(j, 3.3) - 0.5) * s * 0.02; sprout(c, big, x, y, s * (big ? 0.33 : 0.125) * z * e * (0.92 + 0.16 * rnd(j, 8.8)), 0.07 * Math.sin(t * 1.4 + x * 0.02 + r)); if (q > 0.75) dot(c, x, y - s * (big ? 0.35 : 0.145) * z * e, s * 0.014 * z, big ? "#e6ff7a" : "#8ff0cb"); }
    }
    const n = list.filter(isTall).length, bx = f.x - s, bw = s * 1.55, by = f.y - s * 0.72, bh = s * 0.085, e = clamp(grow / 1.8), k = (n / 100) * e, want = cross(p.a, p.b).filter(isTall).length / 4;
    left(c, `${bn(n)}টা লম্বা, ${bn(100 - n)}টা খাটো`, bx, by - s * 0.115, s * 0.082, "#fff");
    c.fillStyle = "rgb(0 24 14 / .7)"; box(c, bx, by, bw, bh, bh / 2); c.fill(); c.save(); c.clip(); c.fillStyle = "#c6ea4a"; c.fillRect(bx, by, bw * k, bh); c.fillStyle = "#35b88a"; c.fillRect(bx + bw * k, by, bw * (1 - k), bh); c.restore(); line(c, "rgb(255 255 255 / .5)", 1.3); box(c, bx, by, bw, bh, bh / 2); c.stroke();
    const mx = bx + bw * want; line(c, "#fff", 2.4); c.beginPath(); c.moveTo(mx, by - 5); c.lineTo(mx, by + bh + 6); c.stroke(); label(c, `হিসাবে ${bn(want * 100)}টা`, clamp(mx, bx + s * 0.16, bx + bw - s * 0.16), by + bh + s * 0.075, s * 0.056, "rgb(255 255 255 / .92)");
  };
  return {
    draw(c, f, t, dt, p) {
      const { s } = f, now = p.a + p.b, kids = cross(p.a, p.b);
      if (key !== now) { if (key) { age = 0; high.fill(0); } else kids.forEach((k, i) => (high[i] = isTall(k) ? 1 : 0.34)); key = now; } if (sown !== p.planted) { if (sown >= 0) grow = 0; sown = p.planted; }
      age += dt; grow += dt; motesBack(c, f, t); put(c, glow("130 255 170"), f.x, f.y, s * 1.9, 0.3);
      if (p.garden) { field(c, f, t, p); return; }
      const X = (i: number) => f.x - s * 0.66 + i * s * 0.86, Y = (i: number) => f.y - s * 0.6 + i * s * 0.81, W = s * 0.8, H = s * 0.75, hr = s * 0.088, col = (i: number): [number, number] => [X(i) + W / 2, f.y - s * 0.78], row = (i: number): [number, number] => [f.x - s * 0.86, Y(i) + H / 2];
      // সারির শিরোনাম থেকে ঘরে নামা পথ
      line(c, "rgb(200 255 214 / .2)", 1.4); c.setLineDash([3, 6]); for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(...col(i)); c.lineTo(col(i)[0], Y(1) + H); c.moveTo(...row(i)); c.lineTo(X(1) + W, row(i)[1]); c.stroke(); } c.setLineDash([]);
      for (let r = 0; r < 2; r++) for (let q = 0; q < 2; q++) {
        const i = r * 2 + q, k = kids[i], big = isTall(k), x = X(q), y = Y(r), fly = clamp((age - i * 0.12) / 0.65), e = fly * fly * (3 - 2 * fly);
        if (age > 0.6 + i * 0.12) high[i] = near(high[i], big ? 1 : 0.34, dt, 3.2);
        c.save(); box(c, x, y, W, H, s * 0.07); const g = c.createLinearGradient(0, y, 0, y + H); g.addColorStop(0, "rgb(180 255 206 / .2)"); g.addColorStop(1, "rgb(0 30 18 / .55)"); c.fillStyle = g; c.fill(); c.clip(); put(c, glow(big ? "214 255 110" : "90 230 170"), x + W * 0.56, y + H * 0.55, W * 0.62, 0.35); soil(c, x, y + H * 0.86, W, H * 0.14);
        pea(c, x + W * 0.6, y + H * 0.87, H * 0.72 * high[i], s * 0.16, 0.05 * Math.sin(t * 1.3 + i), true); c.restore();
        line(c, "rgb(214 255 226 / .5)", 1.4); box(c, x, y, W, H, s * 0.07); c.stroke();
        // বাবা-মায়ের কাছ থেকে একটা করে জিন উড়ে আসে
        const to: [[number, number], [number, number]] = [[x + s * 0.1, y + s * 0.11], [x + s * 0.235, y + s * 0.11]], from = [row(r), col(q)], gene = [p.a[r], p.b[q]], swap = gene[0] === "t" && gene[1] === "T";
        gene.forEach((v, j) => { const [ax, ay] = from[j], [bx, by] = to[swap ? 1 - j : j]; allele(c, v, ax + (bx - ax) * e, ay + (by - ay) * e - Math.sin(e * Math.PI) * s * 0.08, s * 0.062); });
        if (e > 0.9) label(c, big ? "লম্বা" : "খাটো", x + s * 0.165, y + s * 0.235, s * 0.066, "#fff");
      }
      for (let i = 0; i < 2; i++) { allele(c, p.b[i], ...col(i), hr); allele(c, p.a[i], ...row(i), hr); }
      label(c, "দ্বিতীয় গাছের জিন", f.x + s * 0.17, f.y - s * 0.945, s * 0.06, "rgb(255 255 255 / .85)"); c.save(); c.translate(f.x - s * 1.01, f.y + s * 0.19); c.rotate(-Math.PI / 2); label(c, "প্রথম গাছের জিন", 0, 0, s * 0.06, "rgb(255 255 255 / .85)"); c.restore();
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile(makeGenes, (t) => ({ ...[{ a: "Tt", b: "Tt" }, { a: "Tt", b: "tt" }][Math.floor(t / 4) % 2], garden: null, planted: 0 }));
