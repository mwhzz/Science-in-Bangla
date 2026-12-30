import { ball, dot, glow, hexBack, line, put, ring, rnd, TAU, text, zoom, type C, type Stage } from "../draw";
import { bn } from "../format";
import { box, mini, clamp, near, label, no, tile, type Sim } from "./sim";

/** প্রতীক, নাম, কোথায় পাবে, স্থায়ী নিউক্লিয়াসে নিউট্রন কয়টা (সবচেয়ে বেশি যেটা পাওয়া যায় সেটা আগে) */
export const ELEMENTS: [string, string, string, number[]][] = [
  ["H", "হাইড্রোজেন", "সূর্যের জ্বালানি", [0, 1]], ["He", "হিলিয়াম", "ভেসে থাকা বেলুনে", [2, 1]], ["Li", "লিথিয়াম", "ফোনের ব্যাটারিতে", [4, 3]], ["Be", "বেরিলিয়াম", "জেমস ওয়েব টেলিস্কোপের আয়নায়", [5]], ["B", "বোরন", "তাপ সওয়া কাচে", [6, 5]],
  ["C", "কার্বন", "পেন্সিলের শিসে আর হীরায়", [6, 7]], ["N", "নাইট্রোজেন", "বাতাসের ৭৮ ভাগে", [7, 8]], ["O", "অক্সিজেন", "প্রতিটা নিঃশ্বাসে", [8, 10, 9]], ["F", "ফ্লোরিন", "টুথপেস্টে", [10]], ["Ne", "নিয়ন", "লাল আলোর সাইনবোর্ডে", [10, 12, 11]],
  ["Na", "সোডিয়াম", "খাবার লবণে", [12]], ["Mg", "ম্যাগনেসিয়াম", "পাতার সবুজ ক্লোরোফিলে", [12, 14, 13]], ["Al", "অ্যালুমিনিয়াম", "হাঁড়ি-পাতিলে", [14]], ["Si", "সিলিকন", "কম্পিউটারের চিপে আর বালুতে", [14, 15, 16]], ["P", "ফসফরাস", "দেশলাই বাক্সের গায়ে", [16]],
  ["S", "সালফার", "পেঁয়াজের ঝাঁঝে", [16, 18, 17, 20]], ["Cl", "ক্লোরিন", "পানি জীবাণুমুক্ত করতে", [18, 20]], ["Ar", "আর্গন", "পুরোনো বাল্বের ভেতরে", [22, 18, 20]], ["K", "পটাশিয়াম", "কলায়", [20, 22]], ["Ca", "ক্যালসিয়াম", "হাড় আর দাঁতে", [20, 24, 22, 23, 26, 28]],
];
export const SHELLS = [2, 8, 8, 2];
export type Bit = "p" | "n" | "e";
export type AtomP = { p: number; n: number; e: number; add: (b: Bit) => void };
export const steady = (p: number, n: number) => p > 0 && ELEMENTS[p - 1][3].includes(n);
/** যে নিউক্লিয়াসগুলো সত্যিই জোড়া লেগে থাকে (অন্তত কিছুক্ষণ): সবচেয়ে কম নিউট্রন, সবচেয়ে বেশি (ল্যাবের সীমা ২৮), আর মাঝের যেগুলো হয় না। উৎস: নিউক্লাইড চার্ট */
const BOUND: [number, number, number[]][] = [[0, 2, []], [1, 6, [3, 5]], [3, 8, [7]], [3, 10, [4, 9]], [3, 14, [4, 11, 13]], [3, 16, [15]], [5, 16, []], [5, 16, []], [8, 22, [19, 21]], [7, 24, [23]], [9, 28, [25, 27]], [8, 28, [27]], [9, 28, []], [8, 28, []], [11, 28, []], [11, 28, []], [14, 28, []], [13, 28, []], [16, 28, []], [15, 28, []]];
export const bound = (p: number, n: number) => { const [a, b, no] = BOUND[p - 1]; return n >= a && n <= b && !no.includes(n); };
/** চেনা তেজস্ক্রিয় আইসোটোপের অর্ধায়ু, চাবি "প্রোটন,নিউট্রন" */
export const HALF: Record<string, string> = { "1,2": "১২ বছর", "4,6": "১৪ লাখ বছর", "6,5": "২০ মিনিট", "6,8": "৫৭৩০ বছর", "9,9": "১১০ মিনিট", "11,11": "২.৬ বছর", "11,13": "১৫ ঘণ্টা", "13,13": "৭ লাখ বছর", "15,17": "১৪ দিন", "17,19": "৩ লাখ বছর", "18,21": "২৬৮ বছর", "19,21": "১২৫ কোটি বছর", "20,21": "১ লাখ বছর", "20,25": "১৬৩ দিন" };
/** এত বাড়তি ইলেকট্রন ধরে রাখা যায় কি না: শেষ খোলস ভরার পর আর নয়, আর বাড়তি বড়জোর ৪টা */
export const holds = (p: number, e: number) => e <= (p <= 2 ? 2 : p <= 10 ? 10 : p <= 18 ? 18 : 20) && e - p <= 4;
const LOOK: Record<Bit, [string, string, string, string, string]> = { p: ["#ffd3dd", "#ff4f86", "#8c0f45", "প্রোটন", "+"], n: ["#ffffff", "#c9b9d8", "#5d4a72", "নিউট্রন", ""], e: ["#ffffff", "#8fd0ff", "#1f63c4", "ইলেকট্রন", "−"] };
const BITS: Bit[] = ["p", "n", "e"];

export function makeAtom(): Sim<AtomP> {
  let drop = 0, held: Bit | null = null, hx = 0, hy = 0, moved = 0, wob = 0, over: Bit | null = null, flash = 9, was = -1; const shown: Record<Bit, number> = { p: -1, n: 0, e: 0 };
  const cx = (f: Stage) => f.x, cy = (f: Stage) => f.y - f.s * 0.2, tray = (f: Stage, i: number): [number, number] => [f.x + (i - 1) * f.s * 0.64, f.y + f.s * 0.82], find = (x: number, y: number, f: Stage) => BITS.find((_, i) => { const [a, b] = tray(f, i); return Math.abs(x - a) < f.s * 0.29 && Math.abs(y - b) < f.s * 0.15; }) ?? null;
  const bead = (c: C, b: Bit, x: number, y: number, r: number, a = 1) => { put(c, ball(LOOK[b][0], LOOK[b][1], LOOK[b][2]), x, y, r, a); if (LOOK[b][4] && r * zoom > 6) text(c, LOOK[b][4], x, y + r * 0.04, Math.max(r * 1.3, 8.6 / zoom), "#fff", "700 {} system-ui, sans-serif"); };
  return {
    over: (x, y, f) => { over = find(x, y, f); return over ? "grab" : ""; },
    grab: (x, y, f) => { held = find(x, y, f); hx = x; hy = y; moved = 0; return !!held; },
    drag: (x, y) => { moved += Math.hypot(x - hx, y - hy); hx = x; hy = y; },
    // ট্রেতে শুধু চাপ দিলেও যোগ হয়, টেনে পরমাণুর কাছে ছাড়লেও হয়
    drop: (p) => { if (held && (moved < 12 || hy < drop)) p.add(held); held = null; },
    draw(c, f, t, dt, p) {
      const { s } = f, X = cx(f), Y = cy(f); drop = f.y + s * 0.62;
      if (shown.p < 0) { shown.p = p.p; shown.n = p.n; shown.e = p.e; was = p.p; } if (was !== p.p) { was = p.p; flash = 0; } flash += dt;
      for (const b of BITS) shown[b] = near(shown[b], p[b], dt, 10); const calm = steady(p.p, p.n); wob = near(wob, calm || p.p === 0 ? 0 : 1, dt, 4);
      hexBack(c, f, t); put(c, glow("255 110 180"), X, Y, s * 1.5, 0.5);
      // কোন মৌল, বড় করে পেছনে
      const el = ELEMENTS[p.p - 1]; if (el && zoom === 1) { const k = Math.min(1, flash / 0.5); c.save(); c.globalAlpha = 0.25 + 0.75 * k; const bx = f.x - s * 1.02, by = f.y - s * 0.98, z = s * 0.34; c.fillStyle = "rgb(30 4 24 / .5)"; box(c, bx - z * 0.08, by, z * 1.16, z * 1.14, s * 0.05); c.fill(); line(c, "rgb(255 214 236 / .7)", 1.6); c.stroke(); text(c, el[0], bx + z / 2, by + z * 0.6, z * 0.46, "#fff", "600 {} Georgia, serif"); label(c, bn(p.p), bx + z * 0.2, by + z * 0.18, z * 0.17, "#ffd6ea"); label(c, bn(p.p + p.n), bx + z * 0.8, by + z * 0.18, z * 0.17, "rgb(255 255 255 / .8)"); label(c, el[1], bx + z / 2, by + z * 0.96, z * 0.145, "#fff"); c.restore(); }

      // খোলস আর ইলেকট্রন
      let left = p.e; SHELLS.forEach((cap, i) => {
        const have = Math.min(cap, left), before = SHELLS.slice(0, i).reduce((a, b) => a + b, 0); left -= have; if (i > 1 && !have) return; const r = s * (0.29 + i * 0.135);
        line(c, have === cap ? "rgb(170 220 255 / .8)" : "rgb(255 214 236 / .34)", have === cap ? 2 : 1.4); if (!have) c.setLineDash([3, 7]); ring(c, X, Y, r); c.setLineDash([]);
        for (let k = 0; k < have; k++) { const a = clamp(shown.e - before - k + 0.02), q = (k / have) * TAU + t * (0.75 - i * 0.13) * (i % 2 ? -1 : 1) + i, z = r + (1 - a) * s * 0.25, x = X + Math.cos(q) * z, y = Y + Math.sin(q) * z; for (let j = 1; j < 9; j++) { const u = q - j * 0.045 * (i % 2 ? -1 : 1); dot(c, X + Math.cos(u) * z, Y + Math.sin(u) * z, s * 0.018 * (1 - j / 9), `rgb(150 212 255 / ${0.35 * (1 - j / 9)})`); } put(c, glow("120 200 255"), x, y, s * 0.085, 0.8 * a); bead(c, "e", x, y, s * 0.031, a); }
      });

      // নিউক্লিয়াস: সূর্যমুখীর বীজের মতো গাদাগাদি
      const all = p.p + p.n, r = s * Math.min(0.056, 0.2 / Math.sqrt(Math.max(1, all))), jit = wob * s * 0.009; put(c, glow(calm ? "255 150 190" : "255 90 60"), X, Y, s * (0.24 + 0.03 * Math.sin(t * (calm ? 2 : 9))), 0.95);
      const list: Bit[] = []; let a = 0; for (let i = 0; i < all; i++) { a += p.p / all; if (a >= 0.999) { list.push("p"); a -= 1; } else list.push("n"); }
      for (let i = all - 1; i >= 0; i--) { const q = i * 2.39996 + t * 0.12, z = r * 0.92 * Math.sqrt(i) * (1 + 0.12 * Math.max(0, 1 - flash * 3)); bead(c, list[i], X + Math.cos(q) * z + jit * Math.sin(t * 31 + i * 5), Y + Math.sin(q) * z + jit * Math.cos(t * 37 + i * 3), r); }
      if (wob > 0.5 && zoom === 1) for (let i = 0; i < 3; i++) { const k = (t * 0.55 + i / 3) % 1, q = rnd(i + Math.floor(t * 0.55 + i / 3) * 3, 4.1) * TAU; line(c, `rgb(255 214 120 / ${(1 - k) * wob})`, 2); c.beginPath(); for (let j = 0; j < 12; j++) { const z = s * (0.12 + k * 0.62 + j * 0.011), e = Math.sin(j * 1.6) * s * 0.012; const x = X + Math.cos(q) * z - Math.sin(q) * e, y = Y + Math.sin(q) * z + Math.cos(q) * e; if (j) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }

      if (mini()) return;
      // তিনটা থালা
      BITS.forEach((b, i) => { const [x, y] = tray(f, i), w = s * 0.56, h = s * 0.26, hot = over === b || held === b; c.fillStyle = `rgb(30 4 24 / ${hot ? 0.75 : 0.5})`; box(c, x - w / 2, y - h / 2, w, h, s * 0.07); c.fill(); line(c, `rgb(255 214 236 / ${hot ? 0.95 : 0.4})`, 1.5); c.stroke(); for (let k = 0; k < 3; k++) bead(c, b, x + (k - 1) * s * 0.105, y - h * 0.18 + (k % 2) * s * 0.008, s * (b === "e" ? 0.032 : 0.046)); label(c, `${LOOK[b][3]} ${bn(p[b])}`, x, y + h * 0.28, s * 0.054, "#fff"); });
      if (held && moved >= 12) { const near1 = hy < drop; line(c, `rgb(255 255 255 / ${near1 ? 0.9 : 0.4})`, 2); c.setLineDash([5, 7]); ring(c, X, Y, s * 0.74); c.setLineDash([]); put(c, glow("255 200 230"), hx, hy, s * 0.2, 0.9); bead(c, held, hx, hy, s * 0.06); }
    },
  };
}

/** ছোট কার্ডের ছবি */
export const TILE = tile(makeAtom, () => ({ p: 6, n: 6, e: 6, add: no }), 1.7, 0.2);
