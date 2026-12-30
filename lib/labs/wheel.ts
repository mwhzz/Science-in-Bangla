import { ball, dot, glow, gridBack, line, MATH_FONT, put, ring, seg, TAU, text, zoom, type Stage } from "../draw";
import { bn } from "../format";
import { box, mini, near, label, no, tile, type Sim } from "./sim";

export type WheelP = { deg: number; run: boolean; turn: (deg: number) => void; hold: () => void };
const RAD = Math.PI / 180, SIN = "#7fd4ff", COS = "#c3a6ff";
/** এই কোণগুলোর মান চেনা, তাই কাছে এলে আটকে যায় */
const SPECIAL = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360];

export function makeWheel(): Sim<WheelP> {
  let q = -1, held = false, hot = false, sent = 0;
  const mid = (f: Stage) => ({ x: f.x - f.s * 0.47, y: f.y - f.s * 0.27, R: f.s * 0.4 }), knob = (f: Stage): [number, number] => { const m = mid(f); return [m.x + Math.cos(q * RAD) * m.R, m.y - Math.sin(q * RAD) * m.R]; };
  const set = (x: number, y: number, f: Stage, p: WheelP) => { const m = mid(f); let d = ((Math.atan2(m.y - y, x - m.x) / RAD) + 360) % 360; const s = SPECIAL.find((k) => Math.abs(k - d) < 2.6); d = s === undefined ? Math.round(d) : s % 360; q = d; sent = d; p.turn(d); };
  return {
    over: (x, y, f) => { const m = mid(f), [a, b] = knob(f), r = Math.hypot(x - m.x, y - m.y); hot = Math.hypot(x - a, y - b) < f.s * 0.12; return Math.abs(r - m.R) < f.s * 0.12 || hot ? "grab" : ""; },
    grab: (x, y, f, p) => { const m = mid(f), r = Math.hypot(x - m.x, y - m.y); if (Math.abs(r - m.R) > f.s * 0.14) return false; held = true; p.hold(); set(x, y, f, p); return true; },
    drag: (x, y, f, p) => set(x, y, f, p),
    drop: () => { held = false; },
    draw(c, f, t, dt, p) {
      const { s } = f; if (q < 0) { q = p.deg; sent = p.deg; }
      if (p.run && !held) { q = (q + dt * 40) % 360; if (Math.floor(q) !== sent) { sent = Math.floor(q); p.turn(sent); } }
      else if (!held) { let d = p.deg - q; if (d > 180) d -= 360; if (d < -180) d += 360; q = Math.abs(d) < 0.05 ? p.deg : (near(q, q + d, dt, 9) + 360) % 360; sent = p.deg; }
      gridBack(c, f); const { x, y, R } = mid(f), a = q * RAD, sn = Math.sin(a), cs = Math.cos(a), px = x + cs * R, py = y - sn * R; put(c, glow("120 180 255"), x, y, R * 2.4, 0.5);
      // অক্ষ আর চাকা
      line(c, "rgb(226 240 255 / .4)", 1.3); seg(c, x - R * 1.16, y, x + R * 1.16, y); seg(c, x, y - R * 1.16, x, y + R * 1.16); c.fillStyle = "rgb(150 195 255 / .1)"; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); line(c, "rgb(226 240 255 / .9)", 2.4); ring(c, x, y, R);
      for (let d = 0; d < 360; d += 15) { const k = d % 45 ? 0.95 : 0.91; line(c, "rgb(226 240 255 / .7)", d % 45 ? 1 : 1.8); seg(c, x + Math.cos(d * RAD) * R, y - Math.sin(d * RAD) * R, x + Math.cos(d * RAD) * R * k, y - Math.sin(d * RAD) * R * k); }
      for (const [d, dx, dy] of [[0, 0.11, sn < 0 ? -0.1 : 0.1], [90, 0.17, -0.08], [180, -0.13, sn < 0 ? -0.07 : 0.07], [270, 0.18, 0.09]]) label(c, `${bn(d)}°`, x + Math.cos(d * RAD) * R + dx * s * 0.75, y - Math.sin(d * RAD) * R + dy * s, s * 0.048, "rgb(226 240 255 / .85)");
      // কোণ, ত্রিভুজ
      c.fillStyle = "rgb(150 205 255 / .24)"; c.beginPath(); c.moveTo(x, y); c.arc(x, y, R * 0.27, 0, -a, true); c.closePath(); c.fill(); line(c, "rgb(226 240 255 / .95)", 1.8); c.beginPath(); c.arc(x, y, R * 0.27, 0, -a, true); c.stroke(); text(c, "θ", x + Math.cos(Math.max(a / 2, 0.55)) * R * 0.42, y - Math.sin(Math.max(a / 2, 0.55)) * R * 0.42, s * 0.085, "#fff", MATH_FONT);
      c.fillStyle = "rgb(160 200 255 / .14)"; c.beginPath(); c.moveTo(x, y); c.lineTo(px, y); c.lineTo(px, py); c.fill(); c.lineCap = "round"; line(c, COS, s * 0.02); seg(c, x, y, px, y); line(c, SIN, s * 0.02); seg(c, px, y, px, py); line(c, "#fff", 2.6); seg(c, x, y, px, py);
      const side = cs < 0 ? -1 : 1, name = (n: string, u: number, v: number, col: string) => { text(c, n, u, v, s * 0.062, col, MATH_FONT); if (zoom < 1) return; c.strokeStyle = "rgb(18 44 104 / .9)"; c.lineWidth = s * 0.024; c.lineJoin = "round"; c.strokeText(n, u, v); c.fillText(n, u, v); };
      if (Math.abs(sn) > 0.4) name("sin θ", px + (Math.abs(cs) > 0.4 ? side : -side) * s * 0.105, y - sn * R * 0.45, SIN); if (Math.abs(cs) > 0.3) name("cos θ", x + cs * R * (Math.abs(cs) > 0.6 ? 0.62 : 0.5), y + (sn < 0 ? -1 : 1) * s * 0.06, COS);

      // ঢেউ
      const gx = f.x + s * 0.08, gw = s * 0.96, at = (d: number) => gx + (gw * d) / 360; line(c, "rgb(226 240 255 / .4)", 1.3); seg(c, gx, y, gx + gw, y); seg(c, gx, y - R * 1.12, gx, y + R * 1.12);
      for (const d of [90, 180, 270, 360]) { line(c, "rgb(226 240 255 / .16)", 1); seg(c, at(d), y - R, at(d), y + R); label(c, `${bn(d)}°`, at(d) - (d === 360 ? s * 0.04 : 0), y + R + s * 0.075, s * 0.046, "rgb(226 240 255 / .85)"); }
      const curve = (fn: (v: number) => number, to: number) => { c.beginPath(); for (let d = 0; d <= to; d += 3) { if (d) c.lineTo(at(d), y - fn(d * RAD) * R); else c.moveTo(at(0), y - fn(0) * R); } c.lineTo(at(to), y - fn(to * RAD) * R); c.stroke(); };
      c.globalAlpha = 0.28; line(c, COS, 2); curve(Math.cos, 360); line(c, SIN, 2); curve(Math.sin, 360); c.globalAlpha = 1; line(c, COS, s * 0.013); curve(Math.cos, q); line(c, SIN, s * 0.015); curve(Math.sin, q);
      const wx = at(q); line(c, "rgb(255 255 255 / .55)", 1.4); c.setLineDash([4, 6]); seg(c, px, py, wx, py); c.setLineDash([]); seg(c, wx, y - R, wx, y + R); put(c, glow("120 210 255"), wx, py, s * 0.13, 0.9); put(c, glow("190 160 255"), wx, y - cs * R, s * 0.1, 0.8); dot(c, wx, py, s * 0.022, "#fff"); dot(c, wx, y - cs * R, s * 0.018, "#efe6ff");
      // হাতল
      const r = s * 0.05; put(c, glow("150 215 255"), px, py, r * (hot || held ? 4.4 : 3.4), 0.9); put(c, ball("#ffffff", "#8cc8ff", "#1c4fc0"), px, py, r); if (zoom === 1) { const u = 0.5 + 0.5 * Math.sin(t * 4); line(c, `rgb(255 255 255 / ${hot || held ? 0.95 : 0.25 + 0.4 * u})`, 2); ring(c, px, py, r * (1.45 + (held ? 0 : u * 0.25))); }

      if (mini()) return;
      // −১ থেকে ১ পর্যন্ত দুইটা মান পাশাপাশি
      ([["sin θ", sn, SIN, "#1f7fd8"], ["cos θ", cs, COS, "#6a45c9"]] as const).forEach(([n, v, hi, lo], i) => { const yy = f.y + s * (0.5 + i * 0.2), bx = f.x - s * 0.66, bw = s * 1.3, bh = s * 0.115, m = bx + bw / 2; c.fillStyle = "rgb(3 14 48 / .62)"; box(c, bx, yy, bw, bh, bh / 2); c.fill(); c.save(); box(c, bx, yy, bw, bh, bh / 2); c.clip(); const g = c.createLinearGradient(0, yy, 0, yy + bh); g.addColorStop(0, "#fff"); g.addColorStop(0.45, hi); g.addColorStop(1, lo); c.fillStyle = g; c.fillRect(Math.min(m, m + (v * bw) / 2), yy, Math.abs((v * bw) / 2), bh); c.restore(); line(c, "rgb(226 240 255 / .7)", 1.5); box(c, bx, yy, bw, bh, bh / 2); c.stroke(); line(c, "#fff", 2); seg(c, m, yy - 3, m, yy + bh + 3); text(c, n, bx - s * 0.17, yy + bh / 2, s * 0.08, "#fff", MATH_FONT); label(c, bn((Math.abs(v) < 0.005 ? 0 : v).toFixed(2)).replace("-", "−"), bx + bw + s * 0.2, yy + bh / 2, s * 0.074, "#fff"); });
      ["−১", "০", "১"].forEach((n, i) => label(c, n, f.x - s * 0.62 + i * s * 0.61, f.y + s * 0.875, s * 0.05, "rgb(226 240 255 / .85)"));
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile(makeWheel, () => ({ deg: 52, run: true, turn: no, hold: no }), 1.2, 0.27);
