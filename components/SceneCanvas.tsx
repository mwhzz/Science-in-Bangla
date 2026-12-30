"use client";
import { Suspense, useEffect, useRef } from "react";
import type { Stage } from "@/lib/draw";
import { drawScene, hasScene, loadScene, packOf, startOf, WARM } from "@/lib/scenes";

// তালিকার পাতায় অনেক কার্ড একসঙ্গে আঁকলে পাতা আটকে যায়, তাই সারিতে দাঁড়ায়। যেটা এখন পর্দায় (on) সেটা সবসময় আগে:
// প্রতি ফ্রেমে কয়েক মিলিসেকেন্ড করে। বাকিগুলো ব্রাউজারের অবসরে একটা একটা করে
type Turn = { f: () => void; on: () => boolean };
const turns: Turn[] = [];
let framing = false, idling = false;
const draw = (k: number) => turns.splice(k, 1)[0].f();
const frame = () => { framing = false; const end = performance.now() + 5; try { do { const k = turns.findIndex((x) => x.on()); if (k < 0) break; draw(k); } while (performance.now() < end); } finally { next(); } };
const spare = () => { idling = false; if (!turns.length) return; try { draw(Math.max(0, turns.findIndex((x) => x.on()))); } finally { next(); } };
const next = () => {
  if (!turns.length) return;
  if (turns.some((x) => x.on())) { if (!framing) { framing = true; requestAnimationFrame(frame); } }
  else if (!idling) { idling = true; if ("requestIdleCallback" in window) requestIdleCallback(spare, { timeout: 200 }); else setTimeout(spare, 16); }
};

// এক ফ্রেমে সব ছবি মিলে আঁকার সময়। বেশি হলে বাকিরা পরের ফ্রেমের জন্য অপেক্ষা করে, তাই একসঙ্গে অনেক কার্ড নড়লেও স্ক্রল আটকায় না
let beat = 0, spent = 0;

/** হিরোর পেছনে পুরোটা জুড়ে ক্যানভাস। দৃশ্যের কেন্দ্র বসে একই হিরোর ভেতরের .hero-art ঘরে।
 *  calm: ছোট কার্ডের জন্য। পর্দার কাছে এলে কোড নামে আর একবার আঁকা হয়; মাউস বা ফোকাস এলে চলে; টাচ পর্দায় কার্ডটা পুরো সামনে এলে চলে।
 *  কোড না আসা পর্যন্ত পেছনের রংটাই দেখায়। পর্দার বাইরে গেলে বা ট্যাব লুকালে আঁকা থামে; কম-নড়াচড়া সেটিংয়ে শুধু একটা স্থির ছবি। */
export function SceneCanvas({ scene, calm = false }: { scene: string; calm?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), want = useRef(scene), swap = useRef<() => void>(() => {});
  useEffect(() => { if (want.current === scene) return; want.current = scene; swap.current(); }, [scene]);

  useEffect(() => {
    const el = ref.current!, c = el.getContext("2d"), box = el.parentElement!, art = box.querySelector(".hero-art");
    if (!c || !art) return;
    const touch = matchMedia("(hover: none)").matches, still = matchMedia("(prefers-reduced-motion: reduce)");
    const f: Stage = { w: 0, h: 0, x: 0, y: 0, s: 1, mx: 0, my: 0, zoom: 1 };
    // cur: ক্যানভাসে এখন যেটা আছে, "" মানে এখনো কিছু না
    let cur = "", fade = 1, veil = 1, raf = 0, last = 0, t = 6, seen = false, near = !calm, stale = false, shown = false, waits = 0, line = false, tx = 0, ty = 0, mouse: PointerEvent | null = null, cost = 0, odd = false, skip = 0, live = !calm, speed = calm ? 0 : 1, tries = 0, wait = 0, gone = false;

    el.style.opacity = "1"; // CSS-এ .scene শুরুতে ০; ফাঁকা ক্যানভাস তো এমনিতেই দেখা যায় না, ছবিটা এলে নিজে আস্তে ফোটে
    const paint = () => {
      if (!cur || !f.w || !(f.s > 0)) return;
      if (el.dataset.scene !== cur) el.dataset.scene = cur;
      if (veil !== fade) el.style.opacity = String((veil = fade));
      c.clearRect(0, 0, f.w, f.h); if (fade > 0) drawScene(cur, c, f, t);
      if (!shown) { shown = true; if (!still.matches) el.animate({ opacity: [0, 1] }, { duration: 260, easing: "ease-out" }); }
    };
    const measure = () => {
      const b = box.getBoundingClientRect(), a = art.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      const s = Math.min(a.width / 2.1, a.height / 2); stale = false; if (!b.width || !s) { f.w = 0; return; }
      const z = calm ? Math.min(1, s / 130) : 1;
      Object.assign(f, { w: b.width / z, h: b.height / z, x: (a.left - b.left + a.width / 2) / z, y: (a.top - b.top + a.height / 2) / z, s: s / z, zoom: z, slim: b.width < s * 2.9 });
      el.width = Math.round(b.width * d); el.height = Math.round(b.height * d); c.setTransform(d * z, 0, 0, d * z, 0, 0);
    };
    // স্থির ছবি একবারই আঁকা হয়, তাই লেখার ফন্ট তখনো না এলে এলে আবার
    const once = () => { measure(); paint(); if (cur && document.fonts.status === "loading" && waits++ < 3) document.fonts.ready.then(() => { if (!gone) queue(); }); };
    const queue = () => { if (line) return; line = true; turns.push({ on: () => seen, f: () => { line = false; if (gone) return; once(); run(); } }); next(); };
    const take = () => { cur = want.current; t = startOf(cur); };

    // কোড এলে দেখায়, না এলে একটু পরপর আবার চায়। মাঝপথে দৃশ্য বদলালে পুরোনো উত্তরটা বাদ
    const ask = () => {
      clearTimeout(wait); const id = want.current;
      loadScene(id).then((ok) => {
        if (gone || id !== want.current) return;
        if (!ok) { if (tries < 5) wait = window.setTimeout(ask, 1500 * 2 ** tries++); return; }
        tries = 0; if (cur === id) return;
        if (calm) { take(); queue(); } else if (!cur || still.matches) { take(); once(); run(); }
      });
    };
    const tick = (at: number) => {
      // ১২০ হার্টজের পর্দায়ও সেকেন্ডে ৬০ বারই যথেষ্ট
      if (at - last < 9.5) { raf = requestAnimationFrame(tick); return; }
      const real = Math.max(0, at - last) / 1000, dt = Math.min(0.05, real); last = at;
      if (mouse) { const b = box.getBoundingClientRect(); tx = (mouse.clientX - b.left) / b.width - 0.5; ty = (mouse.clientY - b.top) / b.height - 0.5; mouse = null; }
      speed += ((live ? 1 : 0) - speed) * Math.min(1, real * 5); t += dt * speed;
      f.mx += (tx - f.mx) * 0.06; f.my += (ty - f.my) * 0.06;
      if (cur !== want.current) { fade = Math.max(0, fade - real / 0.3); if (!fade && hasScene(want.current)) take(); } else fade = Math.min(1, fade + real / 0.7);
      // দুর্বল ডিভাইসে এক ফ্রেম পরপর আঁকে, যাতে স্ক্রল আটকে না যায়
      odd = !odd; if (at !== beat) { beat = at; spent = 0; }
      if ((cost < 9 || odd) && (spent < 6 || ++skip > 3)) { const a = performance.now(), n = (paint(), performance.now() - a); cost += (n - cost) * 0.05; spent += n; skip = 0; }
      if (live || speed > 0.02) raf = requestAnimationFrame(tick);
    };
    const run = () => { cancelAnimationFrame(raf); if (cur && !still.matches && seen && !document.hidden && (live || speed > 0.02)) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const mode = () => { if (still.matches && cur && hasScene(want.current)) { cancelAnimationFrame(raf); take(); fade = 1; once(); } else run(); };
    // চলতে থাকা বড় ছবি tick নিজেই মিলিয়ে বদলায়; স্থিরটা মুছে নতুন করে আসে
    swap.current = () => { tries = 0; if (calm || still.matches) { cancelAnimationFrame(raf); cur = ""; shown = false; c.clearRect(0, 0, f.w, f.h); } if (near) ask(); };

    const size = new ResizeObserver(() => { if (!cur) return; if (calm && !seen) { stale = true; if (near) queue(); } else once(); });
    const view = new IntersectionObserver((all) => { const e = all[all.length - 1]; seen = e.isIntersecting; if (calm && touch) live = e.intersectionRatio > 0.9; if (line) next(); run(); }, { threshold: [0, 0.9] });
    // পাশে সরানো সারির ভেতরের কার্ডও যেন একটু আগে থেকেই তৈরি হয় (scrollMargin)
    const soonIn = calm ? new IntersectionObserver((all) => { near = all[all.length - 1].isIntersecting; if (!near) return; if (!cur) { tries = 0; ask(); } else if (stale) queue(); }, { rootMargin: "800px 100px", scrollMargin: "0px 300px" } as IntersectionObserverInit) : null;
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") mouse = e; };
    const card = calm ? (box.matches(".cover, .labtab, .labcard") ? box : box.closest("article")) : null, wake = () => { live = true; run(); }, rest = () => { live = !!card?.matches(":hover, :has(:focus-visible)"); };
    if (card && !touch) { card.addEventListener("pointerenter", wake); card.addEventListener("pointerleave", rest); card.addEventListener("focusin", wake); card.addEventListener("focusout", rest); }
    view.observe(box); soonIn?.observe(box); size.observe(box); size.observe(art); if (!calm) ask();
    box.addEventListener("pointermove", move, { passive: true }); document.addEventListener("visibilitychange", run); still.addEventListener("change", mode);
    return () => { gone = true; clearTimeout(wait); cancelAnimationFrame(raf); size.disconnect(); view.disconnect(); soonIn?.disconnect(); box.removeEventListener("pointermove", move); document.removeEventListener("visibilitychange", run); still.removeEventListener("change", mode); card?.removeEventListener("pointerenter", wake); card?.removeEventListener("pointerleave", rest); card?.removeEventListener("focusin", wake); card?.removeEventListener("focusout", rest); };
  }, [calm]);

  const Warm = calm ? undefined : WARM[packOf(scene) ?? ""];
  return <>{Warm && <Suspense><Warm /></Suspense>}<canvas ref={ref} className="scene" aria-hidden="true" /></>;
}
