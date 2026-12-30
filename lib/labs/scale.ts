import { ball, dot, glow, gridBack, line, poly, put, seg, type C, type Stage } from "../draw";
import { box, clamp, label, near, tall, no, tile, type Sim } from "./sim";

/** বাঁয়ে a টা x-বাক্স আর b টা গুটি, ডানে c টা গুটি। x হলো বাক্সের ভেতরের আসল সংখ্যা */
export type ScaleP = { a: number; b: number; c: number; x: number; take: (left: boolean) => void };
/** a x + b = c, আর উত্তর সবসময় পূর্ণ সংখ্যা */
export const SUMS: [number, number, number][] = [[1, 3, 10], [2, 6, 16], [3, 4, 19], [4, 2, 14], [2, 5, 11]];

const MARBLE = () => ball("#ffffff", "#8cc8ff", "#1c4fc0");
/** গুটির পিরামিড: নিচের সারিতে base টা */
const pile = (n: number, base: number) => { const out: [number, number][] = []; for (let row = 0, left = n, w = base; left > 0; row++, w = Math.max(1, w - 1)) { const k = Math.min(w, left); for (let i = 0; i < k; i++) out.push([i - (k - 1) / 2, row]); left -= k; } return out; };

export function makeScale(): Sim<ScaleP> {
  let tilt = 0, hot = 0, was: ScaleP | null = null; const gone: { x: number; y: number; age: number; box: boolean }[] = [];
  const frame = (f: Stage) => { const { s } = f, V = tall(f), px = f.x, py = f.y - V * 0.56, B = s * 0.6, H = s * 0.8, dx = Math.cos(tilt) * B, dy = Math.sin(tilt) * B; return { s, V, px, py, H, L: [px - dx, py + dy] as const, R: [px + dx, py - dy] as const }; };
  const hit = (x: number, y: number, f: Stage) => { const g = frame(f); for (const [n, e] of [[1, g.L], [2, g.R]] as const) if (Math.abs(x - e[0]) < g.s * 0.42 && y > e[1] + g.H * 0.3 && y < e[1] + g.H + g.s * 0.16) return n; return 0; };
  /** এক পাল্লার সব জিনিস কোথায় বসে */
  const things = (f: Stage, a: number, b: number, e: readonly [number, number], H: number) => {
    const s = f.s, q = s * 0.17, d = s * 0.092, cols = Math.min(2, a), bw = cols * q, base = a ? 3 : 6, rows = pile(b, base), pw = Math.min(b, base) * d, gap = a && b ? s * 0.03 : 0, x0 = e[0] - (bw + gap + pw) / 2, y0 = e[1] + H;
    return { boxes: Array.from({ length: a }, (_, i) => [x0 + q * (0.5 + (i % 2)), y0 - q * (0.5 + Math.floor(i / 2))] as const), balls: rows.map(([i, r]) => [x0 + bw + gap + pw / 2 + i * d, y0 - d * 0.5 - r * d * 0.88] as const), q, r: d / 2 };
  };
  const crate = (c: C, x: number, y: number, q: number, s: number) => { const g = c.createLinearGradient(x, y - q / 2, x, y + q / 2); g.addColorStop(0, "#d9c9ff"); g.addColorStop(1, "#7a55d6"); c.fillStyle = g; box(c, x - q * 0.47, y - q * 0.47, q * 0.94, q * 0.94, q * 0.16); c.fill(); line(c, "rgb(255 255 255 / .75)", 1.4); c.stroke(); c.fillStyle = "#fff"; c.font = `italic 400 ${(s * 0.105).toFixed(1)}px KaTeX_Main, Georgia, serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("x", x, y - q * 0.02); };
  return {
    over: (x, y, f, p) => { hot = hit(x, y, f); if ((hot === 1 && !p.b) || (hot === 2 && !p.c)) hot = 0; return hot ? "pointer" : ""; },
    tap: (x, y, f, p) => { const n = hit(x, y, f); if ((n === 1 && p.b) || (n === 2 && p.c)) p.take(n === 1); },
    draw(c, f, t, dt, p) {
      const { s } = f; gridBack(c, f);
      const g0 = frame(f); if (was && (was.x === p.x || was.a !== p.a)) for (const [a0, b0, a1, b1, e] of [[was.a, was.b, p.a, p.b, g0.L], [0, was.c, 0, p.c, g0.R]] as const) { const o = things(f, a0, b0, e, g0.H); for (let i = b1; i < b0; i++) gone.push({ x: o.balls[i][0], y: o.balls[i][1], age: 0, box: false }); for (let i = a1; i < a0; i++) gone.push({ x: o.boxes[i][0], y: o.boxes[i][1], age: 0, box: true }); }
      was = p; const off = p.a * p.x + p.b - p.c; tilt = near(tilt, clamp(off * 0.075, -0.27, 0.27), dt, 5) + Math.sin(t * 1.3) * 0.0006;
      const { V, px, py, H, L, R } = frame(f), foot = f.y + V * 0.8, level = Math.abs(off) < 0.01;
      put(c, glow(level ? "120 200 255" : "150 130 255"), px, f.y, s * 1.2, 0.4);
      // খুঁটি আর দণ্ড
      const g = c.createLinearGradient(px - s * 0.05, 0, px + s * 0.05, 0); g.addColorStop(0, "#eaf3ff"); g.addColorStop(1, "#5d86d8"); c.fillStyle = g; poly(c, [[px - s * 0.022, py], [px + s * 0.022, py], [px + s * 0.036, foot], [px - s * 0.036, foot]]); c.fill(); box(c, px - s * 0.3, foot - s * 0.03, s * 0.6, s * 0.07, s * 0.03); c.fill();
      c.lineCap = "round"; line(c, "#dcebff", s * 0.036); seg(c, L[0], L[1], R[0], R[1]); put(c, ball("#ffffff", "#8cc8ff", "#1c4fc0"), px, py, s * 0.06);
      // কাঁটা: সমান হলে ঠিক মাঝে
      line(c, "rgb(226 240 255 / .5)", 1.6); c.beginPath(); c.arc(px, py, s * 0.2, Math.PI * 1.3, Math.PI * 1.7); c.stroke(); line(c, level ? "#7fd4ff" : "#c3a6ff", s * 0.016); seg(c, px, py, px - Math.sin(tilt * 1.6) * s * 0.19, py - Math.cos(tilt * 1.6) * s * 0.19); dot(c, px, py - s * 0.235, s * 0.012, "#fff");
      [L, R].forEach((e, i) => {
        const w = s * 0.42, y = e[1] + H; line(c, "rgb(226 240 255 / .55)", 1.5); seg(c, e[0], e[1], e[0] - w * 0.94, y); seg(c, e[0], e[1], e[0] + w * 0.94, y); dot(c, e[0], e[1], s * 0.022, "#fff");
        if (hot === i + 1) put(c, glow("150 205 255"), e[0], y - s * 0.16, s * 0.5, 0.55);
        const q = c.createLinearGradient(0, y, 0, y + s * 0.1); q.addColorStop(0, "#eaf3ff"); q.addColorStop(1, "#3f6fd0"); c.fillStyle = q; c.beginPath(); c.moveTo(e[0] - w, y); c.quadraticCurveTo(e[0], y + s * 0.2, e[0] + w, y); c.closePath(); c.fill();
        const o = i ? things(f, 0, p.c, e, H) : things(f, p.a, p.b, e, H); for (const [x, yy] of o.boxes) crate(c, x, yy, o.q, s); for (const [x, yy] of o.balls) put(c, MARBLE(), x, yy, o.r);
      });
      for (let i = gone.length - 1; i >= 0; i--) { const o = gone[i]; o.age += dt; if (o.age > 0.7) { gone.splice(i, 1); continue; } c.globalAlpha = 1 - o.age / 0.7; const y = o.y - o.age * s * 0.7; if (o.box) crate(c, o.x, y, s * 0.17, s); else put(c, MARBLE(), o.x, y, s * 0.046); c.globalAlpha = 1; }
      label(c, "সমান", px, py - s * 0.31, s * 0.06, level ? "#7fd4ff" : "rgb(226 240 255 / .4)");
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile(makeScale, (t) => { const k = Math.min(3, Math.floor(t % 7)), one = t % 7 > 4 && t % 7 < 5; return { a: 1, b: 3 - k, c: 10 - k + (one && k < 3 ? 1 : 0), x: 7, take: no }; }, 1.02, 0.02);
