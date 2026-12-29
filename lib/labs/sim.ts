import { label as plain, zoom, type C, type Scene, type Stage } from "../draw";

/** একটা ল্যাবের জীবন্ত ছবি। React শুধু মান (P) দেয়, নড়াচড়া আর আঁকা সব এখানে।
 *  over: মাউসের নিচে ধরার মতো কিছু আছে কি না; grab সত্যি দিলে টানা শুরু হয়; tap: শুধু চাপ। */
export type Sim<P> = {
  draw: (c: C, f: Stage, t: number, dt: number, p: P) => void;
  over?: (x: number, y: number, f: Stage, p: P) => string;
  grab?: (x: number, y: number, f: Stage, p: P) => boolean;
  drag?: (x: number, y: number, f: Stage, p: P) => void;
  drop?: (p: P) => void;
  tap?: (x: number, y: number, f: Stage, p: P) => void;
};
/** লক্ষ্যের দিকে মসৃণভাবে এগোনো */
export const near = (v: number, to: number, dt: number, rate = 6) => v + (to - v) * (1 - Math.exp(-dt * rate));
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** একই ল্যাবকে ছোট কার্ডের ছবি বানায়। গ্রাফ, থালা এসব সেখানে আঁকা হয় না (mini), তাই মূল জিনিসটা k গুণ বড় করে dy নামিয়ে মাঝে আনা হয় */
export const tile = <P,>(make: () => Sim<P>, p: (t: number) => P, k = 1, dy = 0): Scene => {
  const all = new WeakMap<C, { sim: Sim<P>; last: number }>();
  return (c, f, t) => {
    let one = all.get(c); if (!one) all.set(c, (one = { sim: make(), last: t }));
    const dt = Math.min(0.05, Math.max(0, t - one.last)); one.last = t; one.sim.draw(c, { ...f, s: f.s * k, y: f.y + dy * f.s * k }, t, dt, p(t));
  };
};
export const mini = () => zoom < 1;
export const box = (c: C, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
/** ল্যাবের ভেতরের লেখা: ফোনেও অন্তত ১১ পিক্সেল। halo দিলে চারপাশে গাঢ় কিনারা পড়ে, তাই দাগের ওপর এলেও পড়া যায় */
export const label = (c: C, s: string, x: number, y: number, px: number, col: string, halo = "") => {
  const q = zoom === 1 ? Math.max(px, 11) : px; plain(c, s, x, y, q, halo || col); if (!halo) return;
  c.strokeStyle = halo; c.lineWidth = q * 0.36; c.lineJoin = "round"; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y);
};
/** বাঁ দিক থেকে শুরু হওয়া লেখা */
export const left = (c: C, s: string, x: number, y: number, px: number, col: string) => { label(c, s, -9999, y, px, col); label(c, s, x + c.measureText(s).width / 2, y, px, col); };
