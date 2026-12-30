import { dot, glow, gridBack, line, put, rnd, seg, TAU, type C, type Stage } from "../draw";
import { bn } from "../format";
import { box, clamp, knob, label, left, mini, near, SOFT, tall, no, tile, type Sim } from "./sim";

export type Cup = "open" | "lid" | "flask";
export type TeaP = { t: number; run: boolean; cup: Cup; tell: (t: number) => void; hold: () => void; end: () => void };
// নিউটনের শীতলীকরণ: T' = −k (T − ঘর)। k মিনিট প্রতি, আনুমানিক
export const HOT = 90, ROOM = 25, LAST = 60;
export const RATE: Record<Cup, number> = { open: 0.045, lid: 0.025, flask: 0.002 };
export const temp = (k: Cup, t: number) => ROOM + (HOT - ROOM) * Math.exp(-RATE[k] * t);
export const fall = (k: Cup, t: number) => RATE[k] * (temp(k, t) - ROOM);

function vessel(c: C, x: number, y: number, s: number, cup: Cup, heat: number, t: number) {
  const shell = (w: number) => { const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, "#fff"); g.addColorStop(0.55, "#d6e6ff"); g.addColorStop(1, "#7197dc"); return g; };
  put(c, glow("255 190 130"), x, y - s * 0.2, s * 0.5, 0.12 + 0.3 * heat);
  if (cup === "flask") {
    const w = s * 0.17, g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, "#6fb0ff"); g.addColorStop(0.35, "#3a78ea"); g.addColorStop(1, "#143a9a"); c.fillStyle = g; box(c, x - w, y - s * 0.62, w * 2, s * 0.62, s * 0.05); c.fill(); c.fillStyle = shell(w); box(c, x - w * 0.8, y - s * 0.77, w * 1.6, s * 0.17, s * 0.035); c.fill(); c.fillStyle = "rgb(255 255 255 / .3)"; box(c, x - w * 0.72, y - s * 0.55, w * 0.2, s * 0.46, s * 0.02); c.fill(); line(c, "#dcebff", s * 0.014); seg(c, x - w, y - s * 0.09, x + w, y - s * 0.09); return;
  }
  const w = s * 0.27, h = s * 0.33, ry = s * 0.062; c.fillStyle = "#a9c6f4"; c.beginPath(); c.ellipse(x, y - s * 0.012, w * 1.35, s * 0.055, 0, 0, TAU); c.fill(); c.fillStyle = "#e6f0ff"; c.beginPath(); c.ellipse(x, y - s * 0.03, w * 1.35, s * 0.055, 0, 0, TAU); c.fill();
  line(c, "#c4d8f8", s * 0.036); c.beginPath(); c.ellipse(x + w * 1.05, y - h * 0.62, w * 0.36, h * 0.3, 0, -Math.PI * 0.6, Math.PI * 0.62); c.stroke();
  c.fillStyle = shell(w); c.beginPath(); c.moveTo(x - w, y - h); c.bezierCurveTo(x - w * 0.96, y - h * 0.25, x - w * 0.6, y - s * 0.03, x - w * 0.36, y - s * 0.03); c.lineTo(x + w * 0.36, y - s * 0.03); c.bezierCurveTo(x + w * 0.6, y - s * 0.03, x + w * 0.96, y - h * 0.25, x + w, y - h); c.fill();
  c.fillStyle = "#f4f9ff"; c.beginPath(); c.ellipse(x, y - h, w, ry, 0, 0, TAU); c.fill();
  if (cup === "open") {
    c.fillStyle = "#b8652a"; c.beginPath(); c.ellipse(x, y - h + s * 0.008, w * 0.9, ry * 0.8, 0, 0, TAU); c.fill(); c.fillStyle = "rgb(255 205 150 / .5)"; c.beginPath(); c.ellipse(x - w * 0.3, y - h, w * 0.3, ry * 0.24, -0.1, 0, TAU); c.fill();
    for (let i = 0; i < 14; i++) { const u = (i / 14 + t * 0.16) % 1, sx = x + (rnd(i, 3.7) - 0.5) * w * 0.9 + Math.sin(t * 1.4 + i * 2 + u * 5) * s * 0.035; put(c, glow("232 240 255"), sx, y - h - u * s * 0.5, s * (0.035 + u * 0.08), 0.5 * heat * Math.sin(u * Math.PI)); }
  } else { c.fillStyle = shell(w); c.beginPath(); c.ellipse(x, y - h, w * 1.04, s * 0.1, 0, Math.PI, 0); c.ellipse(x, y - h, w * 1.04, ry, 0, 0, Math.PI); c.fill(); line(c, "rgb(60 100 190 / .45)", 1.4); c.beginPath(); c.ellipse(x, y - h, w * 1.04, ry, 0, 0, Math.PI); c.stroke(); dot(c, x, y - h - s * 0.115, s * 0.028, "#eaf3ff"); }
}

export function makeTea(): Sim<TeaP> {
  let q = -1, held = false, hot = false, sent = -1;
  const area = (f: Stage) => { const V = tall(f); return mini() ? { gx: f.x - f.s * 0.05, gw: f.s * 0.8, gy: f.y + f.s * 0.34, gh: f.s * 0.95 } : { gx: f.x - f.s * 0.12, gw: f.s * 1.06, gy: f.y + V * 0.68, gh: V * 1.36 }; };
  const spot = (f: Stage, p: TeaP): [number, number] => { const { gx, gw, gy, gh } = area(f); return [gx + (gw * q) / LAST, gy - (gh * temp(p.cup, q)) / 100]; };
  const over = (x: number, y: number, f: Stage, p: TeaP) => { const [a, b] = spot(f, p); return Math.hypot(x - a, y - b) < Math.max(f.s * 0.11, 24); };
  return {
    over: (x, y, f, p) => { hot = over(x, y, f, p); return hot ? "grab" : ""; },
    grab: (x, y, f, p) => { if (!over(x, y, f, p)) return false; held = true; p.hold(); return true; },
    drag: (x, _y, f, p) => { const { gx, gw } = area(f); q = Math.round(clamp((x - gx) / gw) * LAST); sent = q; p.tell(q); },
    drop: () => { held = false; },
    draw(c, f, t, dt, p) {
      const { s } = f; if (q < 0 || mini()) q = p.t;
      if (p.run && !held) { if (Math.abs(p.t - q) > 3) q = p.t; if (q < LAST) { q = Math.min(LAST, q + dt * 6); if (Math.floor(q) !== sent) { sent = Math.floor(q); p.tell(sent); } if (q >= LAST) p.end(); } }
      else if (!held) q = Math.abs(p.t - q) < 0.03 ? p.t : near(q, p.t, dt, 10);
      const T = temp(p.cup, q), heat = (T - ROOM) / (HOT - ROOM), { gx, gw, gy, gh } = area(f), X = (m: number) => gx + (gw * m) / LAST, Y = (d: number) => gy - (gh * d) / 100, [px, py] = spot(f, p); gridBack(c, f);
      // বাঁয়ে টেবিলে কাপ
      const cx = f.x - s * (mini() ? 0.48 : 0.64), cy = mini() ? gy : f.y + tall(f) * 0.42; line(c, "rgb(226 240 255 / .5)", 2); c.lineCap = "round"; seg(c, cx - s * 0.4, cy + s * 0.012, cx + s * 0.4, cy + s * 0.012); vessel(c, cx, cy, s, p.cup, heat, t);
      if (!mini()) label(c, `${bn(Math.round(T))}°`, cx, cy + s * 0.15, s * 0.13, "#fff");
      // ডানে তাপমাত্রা আর সময়
      const line2 = (a: number, b: number) => { c.beginPath(); for (let i = 0; i <= 40; i++) { const m = a + ((b - a) * i) / 40; if (i) c.lineTo(X(m), Y(temp(p.cup, m))); else c.moveTo(X(m), Y(temp(p.cup, m))); } };
      const g = c.createLinearGradient(0, Y(HOT), 0, Y(ROOM)); g.addColorStop(0, "rgb(120 190 255 / .75)"); g.addColorStop(1, "rgb(60 110 230 / .15)"); c.fillStyle = g; line2(0, q); c.lineTo(px, Y(ROOM)); c.lineTo(gx, Y(ROOM)); c.fill();
      line(c, "rgb(226 240 255 / .6)", 1.5); seg(c, gx, gy - gh, gx, gy); seg(c, gx, gy, gx + gw, gy); line(c, "#c3a6ff", 1.8); c.setLineDash([6, 6]); seg(c, gx, Y(ROOM), gx + gw, Y(ROOM)); c.setLineDash([]);
      line(c, "rgb(226 240 255 / .4)", 2); line2(0, LAST); c.stroke(); line(c, "#fff", s * 0.014); line2(0, q); c.stroke();
      line(c, "rgb(255 255 255 / .8)", 1.8); seg(c, px, py, px, Y(ROOM)); knob(c, px, py, s * 0.045, t, hot || held); if (mini()) return;
      if (Y(ROOM) - py > s * 0.16) label(c, "ফারাক", px + (q > 48 ? -s * 0.13 : s * 0.13), (py + Y(ROOM)) / 2 + s * 0.02, s * 0.054, "#fff", "rgb(14 36 92 / .92)");
      left(c, `ঘর ${bn(ROOM)}°`, gx + s * 0.04, Y(ROOM) + Math.max(s * 0.06, 12), s * 0.052, "#d9c9ff"); left(c, "তাপমাত্রা", gx, gy - gh - Math.max(s * 0.05, 11), s * 0.058, "#fff");
      const u = gy + Math.max(s * 0.075, 15); label(c, "০", gx, u, s * 0.05, SOFT); label(c, "সময়", gx + gw / 2, u, s * 0.058, "#fff"); label(c, `${bn(LAST)} মিনিট`, gx + gw - s * 0.09, u, s * 0.05, SOFT);
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile<TeaP>(makeTea, (t) => ({ t: Math.min(60, (t * 7) % 75), run: false, cup: "open", tell: no, hold: no, end: no }), 1.3, 0.12);
