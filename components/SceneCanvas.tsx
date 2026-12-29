"use client";
import { useEffect, useRef } from "react";
import type { Stage } from "@/lib/draw";
import { drawScene, START } from "@/lib/scenes";

// তালিকার পাতায় অনেক কার্ড একসঙ্গে প্রথমবার আঁকলে পাতা আটকে যায়, তাই ফাঁকে ফাঁকে একটা একটা করে আঁকে; পর্দায় যেগুলো আছে সেগুলো আগে
const queue: (() => void)[] = [];
let busy = false;
const idle = (f: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(f, { timeout: 200 }) : setTimeout(f, 16));
const step = () => { const f = queue.shift(); if (!f) { busy = false; return; } f(); idle(step); };
const later = (f: () => void, first: boolean) => { if (first) queue.unshift(f); else queue.push(f); if (!busy) { busy = true; idle(step); } };

/** হিরোর পেছনে পুরোটা জুড়ে ক্যানভাস। দৃশ্যের কেন্দ্র বসে একই হিরোর ভেতরের .hero-art ঘরে।
 *  calm: ছোট কার্ডের জন্য। স্থির থাকে, মাউস বা ফোকাস এলে চলে; টাচ পর্দায় কার্ডটা পুরো সামনে এলে চলে।
 *  পর্দার বাইরে গেলে বা ট্যাব লুকালে আঁকা থামে; কম-নড়াচড়া সেটিংয়ে শুধু একটা স্থির ছবি। */
export function SceneCanvas({ scene, calm = false }: { scene: string; calm?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const want = useRef(scene);
  const redraw = useRef<() => void>(() => {});
  useEffect(() => { want.current = scene; redraw.current(); }, [scene]);

  useEffect(() => {
    const el = ref.current!, c = el.getContext("2d"), box = el.parentElement!, art = box.querySelector(".hero-art");
    if (!c || !art) return;
    const touch = matchMedia("(hover: none)").matches, still = matchMedia("(prefers-reduced-motion: reduce)");
    const f: Stage = { w: 0, h: 0, x: 0, y: 0, s: 1, mx: 0, my: 0, zoom: 1 };
    let cur = want.current, fade = calm ? 1 : 0, raf = 0, last = 0, t = (START[want.current] ?? 6), seen = true, tx = 0, ty = 0, cost = 0, odd = false, live = !calm, speed = calm ? 0 : 1, fresh = true;

    const paint = () => { if (!f.w || !(f.s > 0)) return; el.dataset.scene = cur; c.clearRect(0, 0, f.w, f.h); drawScene(cur, c, f, t); el.style.opacity = String(fade); };
    const measure = () => {
      const b = box.getBoundingClientRect(), a = art.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      const s = Math.min(a.width / 2.1, a.height / 2); if (!b.width || !s) { f.w = 0; return; }
      const z = calm ? Math.min(1, s / 130) : 1;
      Object.assign(f, { w: b.width / z, h: b.height / z, x: (a.left - b.left + a.width / 2) / z, y: (a.top - b.top + a.height / 2) / z, s: s / z, zoom: z });
      el.width = Math.round(b.width * d); el.height = Math.round(b.height * d); c.setTransform(d * z, 0, 0, d * z, 0, 0);
      if (fresh && calm) later(() => { fresh = false; paint(); }, b.top < innerHeight && b.bottom > 0); else paint();
    };
    const tick = (now: number) => {
      const real = Math.max(0, now - last) / 1000, dt = Math.min(0.05, real); last = now;
      speed += ((live ? 1 : 0) - speed) * Math.min(1, real * 5); t += dt * speed;
      f.mx += (tx - f.mx) * 0.06; f.my += (ty - f.my) * 0.06;
      if (cur !== want.current) { fade -= real / 0.3; if (fade <= 0) { fade = 0; cur = want.current; t = START[cur] ?? 6; } } else fade = Math.min(1, fade + real / 0.7);
      // দুর্বল ডিভাইসে এক ফ্রেম পরপর আঁকে, যাতে স্ক্রল আটকে না যায়
      odd = !odd; if (cost < 9 || odd) { const a = performance.now(); paint(); cost += (performance.now() - a - cost) * 0.05; }
      if (live || speed > 0.02) raf = requestAnimationFrame(tick);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (still.matches) { cur = want.current; t = START[cur] ?? 6; fade = 1; paint(); return; }
      if (seen && !document.hidden && (live || speed > 0.02)) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    redraw.current = () => { if (still.matches) run(); };
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const b = box.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width - 0.5; ty = (e.clientY - b.top) / b.height - 0.5; };
    const size = new ResizeObserver(measure), view = new IntersectionObserver((all) => { const e = all[all.length - 1]; seen = e.isIntersecting; if (calm && touch) live = e.intersectionRatio > 0.9; run(); }, { threshold: [0, 0.9] });
    const card = calm ? (box.matches(".cover, .labtab, .labcard") ? box : box.closest("article")) : null, wake = () => { live = true; run(); }, rest = () => { live = !!card?.matches(":hover, :has(:focus-visible)"); };
    if (card && !touch) { card.addEventListener("pointerenter", wake); card.addEventListener("pointerleave", rest); card.addEventListener("focusin", wake); card.addEventListener("focusout", rest); }
    size.observe(box); size.observe(art); view.observe(box); let gone = false; if (calm) document.fonts.ready.then(() => { if (!gone) measure(); }); // স্থির ছবি একবারই আঁকা হয়, তাই ফন্ট এলে আবার
    box.addEventListener("pointermove", move, { passive: true }); document.addEventListener("visibilitychange", run); still.addEventListener("change", run);
    return () => { gone = true; cancelAnimationFrame(raf); size.disconnect(); view.disconnect(); box.removeEventListener("pointermove", move); document.removeEventListener("visibilitychange", run); still.removeEventListener("change", run); card?.removeEventListener("pointerenter", wake); card?.removeEventListener("pointerleave", rest); card?.removeEventListener("focusin", wake); card?.removeEventListener("focusout", rest); };
  }, [calm]);
  return <canvas ref={ref} className="scene" aria-hidden="true" />;
}
