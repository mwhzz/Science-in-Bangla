"use client";
import { useEffect, useRef } from "react";
import { SCENES, START, type Stage } from "@/lib/scenes";
import type { SubjectId } from "@/lib/site";

/** হিরোর পেছনে পুরোটা জুড়ে ক্যানভাস। দৃশ্যের কেন্দ্র বসে একই হিরোর ভেতরের .hero-art ঘরে।
 *  পর্দার বাইরে গেলে বা ট্যাব লুকালে আঁকা থামে; কম-নড়াচড়া সেটিংয়ে শুধু একটা স্থির ছবি। */
export function SceneCanvas({ scene }: { scene: SubjectId }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const want = useRef(scene);
  const redraw = useRef<() => void>(() => {});
  useEffect(() => { want.current = scene; redraw.current(); }, [scene]);

  useEffect(() => {
    const el = ref.current!, c = el.getContext("2d"), box = el.parentElement!, art = box.querySelector(".hero-art");
    if (!c || !art) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const f: Stage = { w: 0, h: 0, x: 0, y: 0, s: 1, mx: 0, my: 0 };
    let cur = want.current, fade = 0, raf = 0, last = 0, t = START[want.current], seen = true, tx = 0, ty = 0, cost = 0, odd = false;

    const paint = () => { el.dataset.scene = cur; c.clearRect(0, 0, f.w, f.h); c.save(); SCENES[cur](c, f, t); c.restore(); el.style.opacity = String(fade); };
    const measure = () => {
      const b = box.getBoundingClientRect(), a = art.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      Object.assign(f, { w: b.width, h: b.height, x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, s: Math.min(a.width / 2.1, a.height / 2) });
      el.width = Math.round(b.width * d); el.height = Math.round(b.height * d); c.setTransform(d, 0, 0, d, 0, 0);
      paint();
    };
    const tick = (now: number) => {
      const real = Math.max(0, now - last) / 1000, dt = Math.min(0.05, real); last = now; t += dt;
      f.mx += (tx - f.mx) * 0.06; f.my += (ty - f.my) * 0.06;
      if (cur !== want.current) { fade -= real / 0.3; if (fade <= 0) { fade = 0; cur = want.current; t = START[cur]; } } else fade = Math.min(1, fade + real / 0.7);
      // দুর্বল ডিভাইসে এক ফ্রেম পরপর আঁকে, যাতে স্ক্রল আটকে না যায়
      odd = !odd; if (cost < 9 || odd) { const a = performance.now(); paint(); cost += (performance.now() - a - cost) * 0.05; }
      raf = requestAnimationFrame(tick);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (still.matches) { cur = want.current; t = START[cur]; fade = 1; paint(); return; }
      if (seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    redraw.current = () => { if (still.matches) run(); };
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const b = box.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width - 0.5; ty = (e.clientY - b.top) / b.height - 0.5; };
    const size = new ResizeObserver(measure), view = new IntersectionObserver((all) => { seen = all[all.length - 1].isIntersecting; run(); });
    size.observe(box); size.observe(art); view.observe(box);
    box.addEventListener("pointermove", move, { passive: true }); document.addEventListener("visibilitychange", run); still.addEventListener("change", run);
    return () => { cancelAnimationFrame(raf); size.disconnect(); view.disconnect(); box.removeEventListener("pointermove", move); document.removeEventListener("visibilitychange", run); still.removeEventListener("change", run); };
  }, []);
  return <canvas ref={ref} className="scene" aria-hidden="true" />;
}
