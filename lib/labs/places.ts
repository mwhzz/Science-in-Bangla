import { ball, dot, glow, line, put, rnd, seg, starsBack, TAU, type C, type Stage } from "../draw";

export const PLACES = [{ n: "পৃথিবী", at: "পৃথিবীতে", g: 9.81 }, { n: "মঙ্গল", at: "মঙ্গলে", g: 3.71 }, { n: "চাঁদ", at: "চাঁদে", g: 1.62 }];

/** যে গ্রহে আছি তার আকাশ আর মাটি */
export function land(c: C, f: Stage, t: number, place: number, sun = -0.72) {
  const { x, y, s, w, h } = f, top = y + s * 0.56;
  const hill = (base: number, amp: number, k: number, a: string, b: string) => {
    const g = c.createLinearGradient(0, base - amp, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g;
    c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 48; i++) { const u = i / 48; c.lineTo(u * w, base - amp * (0.5 + 0.5 * Math.sin(u * 7 * k + k * 3)) - amp * 0.35 * Math.sin(u * 17 * k)); } c.lineTo(w, h); c.fill();
  };
  if (place === 0) {
    starsBack(c, f, t, 46); put(c, glow("255 176 90"), x + s * sun, top - s * 0.02, s * 1.5, 0.75); put(c, ball("#fff3d6", "#ffd08a", "#ff9d3c"), x + s * sun, top - s * 0.1, s * 0.15);
    for (let i = 0; i < 4; i++) { const u = ((rnd(i, 12.9) + t * 0.004 * (1 + i * 0.3)) % 1.2) - 0.1, cy = y - s * (0.62 - i * 0.24); c.fillStyle = "rgb(255 220 186 / .11)"; c.beginPath(); for (let k = 0; k < 4; k++) { const q = u * w + (k - 1.5) * s * 0.13, z = cy - (k % 2) * s * 0.03; c.moveTo(q + s * 0.14, z); c.ellipse(q, z, s * 0.14, s * (0.036 + 0.022 * (k % 2)), 0, 0, TAU); } c.fill(); }
    hill(top, s * 0.13, 0.8, "#8a4317", "#3a1706"); hill(top + s * 0.1, s * 0.09, 1.3, "#5c2a0d", "#1f0b03");
    for (let i = 0; i < Math.min(9, w / s / 0.55); i++) { const tx = rnd(i, 45.1) * w, ty = top + s * 0.1, k = s * (0.05 + 0.035 * rnd(i, 9.7)); line(c, "#2a1005", k * 0.24); seg(c, tx, ty + k, tx, ty - k); dot(c, tx, ty - k * 1.5, k, "#3a1a08"); dot(c, tx - k * 0.6, ty - k, k * 0.7, "#321506"); dot(c, tx + k * 0.6, ty - k, k * 0.7, "#321506"); }
  } else if (place === 1) {
    starsBack(c, f, t, 70); put(c, glow("255 120 60"), x, top + s * 0.1, s * 2.4, 0.5); put(c, ball("#f7dcc4", "#c08a66", "#5a3520"), x - s * 0.84, y - s * 0.62, s * 0.055); put(c, ball("#f7dcc4", "#a87656", "#4a2a18"), x - s * 0.6, y - s * 0.74, s * 0.03);
    for (const [u, k] of [[0.1, 0.3], [0.32, 0.18], [0.83, 0.26]]) { c.fillStyle = "#7d3110"; c.beginPath(); c.moveTo(u * w - s * k, top + s * 0.1); c.lineTo(u * w - s * k * 0.62, top - s * k * 0.7); c.lineTo(u * w + s * k * 0.5, top - s * k * 0.7); c.lineTo(u * w + s * k, top + s * 0.1); c.fill(); }
    hill(top + s * 0.03, s * 0.08, 0.7, "#b5501f", "#5a1e08"); hill(top + s * 0.14, s * 0.07, 1.2, "#8a3512", "#2c0d03");
    for (let i = 0; i < 16; i++) { c.fillStyle = "rgb(60 20 6 / .7)"; c.beginPath(); c.ellipse(rnd(i, 71.3) * w, top + s * (0.16 + 0.3 * rnd(i, 23.4)), s * (0.012 + 0.024 * rnd(i, 5.5)), s * 0.012, 0, 0, TAU); c.fill(); }
  } else {
    c.fillStyle = "rgb(0 0 0 / .4)"; c.fillRect(0, 0, w, h); starsBack(c, f, t, 150);
    const ex = x - s * 0.74, ey = y - s * 0.52, r = s * 0.17; put(c, glow("140 190 255"), ex, ey, r * 2.3, 0.45); put(c, ball("#cfe6ff", "#3f7fd0", "#0c2450"), ex, ey, r);
    c.save(); c.beginPath(); c.arc(ex, ey, r * 0.98, 0, TAU); c.clip(); c.fillStyle = "rgb(150 205 130 / .75)"; for (const [a, b, q, z] of [[-0.35, -0.3, 0.4, 0.26], [0.3, 0.1, 0.28, 0.4], [-0.2, 0.55, 0.3, 0.2]]) { c.beginPath(); c.ellipse(ex + a * r, ey + b * r, q * r, z * r, 0.5, 0, TAU); c.fill(); } c.fillStyle = "rgb(255 255 255 / .6)"; for (const [a, b, q] of [[0.1, -0.55, 0.5], [-0.3, 0.12, 0.45], [0.3, 0.55, 0.36]]) { c.beginPath(); c.ellipse(ex + a * r, ey + b * r, q * r, r * 0.07, 0.15, 0, TAU); c.fill(); } c.restore();
    hill(top + s * 0.06, s * 0.05, 0.6, "#a8927f", "#3a2d25");
    for (let i = 0; i < 13; i++) { const u = rnd(i, 33.3) * w, v = rnd(i, 8.8), cy = top + s * (0.11 + 0.32 * v), q = s * (0.03 + 0.09 * v); c.fillStyle = "rgb(40 28 20 / .55)"; c.beginPath(); c.ellipse(u, cy, q, q * 0.3, 0, 0, TAU); c.fill(); line(c, "rgb(255 236 214 / .4)", 1.4); c.beginPath(); c.ellipse(u, cy + q * 0.05, q, q * 0.3, 0, 0.15, Math.PI - 0.15); c.stroke(); }
  }
}
