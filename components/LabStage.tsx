"use client";
import { useEffect, useRef } from "react";
import { glow, put, setZoom, type Stage } from "@/lib/draw";
import type { Sim } from "@/lib/labs/sim";
import type { SubjectId } from "@/lib/site";

const SPARK: Record<SubjectId, string> = { math: "170 214 255", physics: "255 200 120", chemistry: "255 180 220", biology: "200 255 150" };

/** ল্যাবের মঞ্চ: পুরো বাক্সটা জুড়ে জীবন্ত ক্যানভাস, তার ওপরে কাচের কন্ট্রোল প্যানেল (children)।
 *  ছবির কেন্দ্র বসে .hero-art ঘরে। আঙুল বা মাউস দিয়ে টানা, চাপ দেওয়া সব এখানেই ধরা হয়। */
export function LabStage<P>({ subject, make, p, label, cheer, tall, children }: { subject: SubjectId; make: () => Sim<P>; p: P; label: string; cheer: number; /** প্যানেলটা লম্বা হলে মঞ্চও লম্বা */ tall?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLCanvasElement>(null), props = useRef(p), party = useRef(0), first = useRef(make);
  useEffect(() => { props.current = p; });
  useEffect(() => { if (cheer) party.current = performance.now(); }, [cheer]);

  useEffect(() => {
    const el = ref.current!, c = el.getContext("2d"), box = el.parentElement!, art = box.querySelector(".hero-art")!;
    if (!c) return;
    const sim = first.current(), still = matchMedia("(prefers-reduced-motion: reduce)"), f: Stage = { w: 0, h: 0, x: 0, y: 0, s: 1, mx: 0, my: 0, zoom: 1 };
    let raf = 0, last = 0, t = 2, seen = false, held = false, down: [number, number] | null = null, owe = 0, cost = 0, odd = false, tx = 0, ty = 0;
    const paint = (dt: number) => {
      if (!f.w || !(f.s > 0)) return; setZoom(1); c.clearRect(0, 0, f.w, f.h); sim.draw(c, f, t, dt, props.current); el.dataset.drawn = "1";
      const k = (performance.now() - party.current) / 1500; if (party.current && k < 1 && !still.matches) for (let i = 0; i < 54; i++) { const q = i * 2.4, r = (0.25 + 1.15 * ((i * 0.618) % 1)) * f.s * (1 - (1 - k) ** 3); put(c, glow(SPARK[subject]), f.x + Math.cos(q) * r, f.y + Math.sin(q) * r + k * k * f.s * 0.35, f.s * (0.03 + 0.05 * ((i * 0.37) % 1)), 1 - k); }
    };
    const measure = () => {
      const b = box.getBoundingClientRect(), a = art.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), s = Math.min(a.width / 2.12, a.height / 2.04); if (!b.width || !(s > 0)) { f.w = 0; return; }
      Object.assign(f, { w: b.width, h: b.height, x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, s }); el.width = Math.round(b.width * d); el.height = Math.round(b.height * d); c.setTransform(d, 0, 0, d, 0, 0); paint(0);
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000); last = now; owe += dt; if (!still.matches) { t += dt; f.mx += (tx - f.mx) * 0.06; f.my += (ty - f.my) * 0.06; }
      odd = !odd; if (cost < 9 || odd) { const a = performance.now(); paint(owe); owe = 0; cost += (performance.now() - a - cost) * 0.05; }
      raf = requestAnimationFrame(tick);
    };
    const run = () => { cancelAnimationFrame(raf); if (seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const at = (e: { clientX: number; clientY: number }): [number, number] => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const start = (e: PointerEvent) => { if (e.button) return; const [x, y] = at(e); down = [x, y]; if (sim.grab?.(x, y, f, props.current)) { held = true; el.setPointerCapture(e.pointerId); el.style.cursor = "grabbing"; } };
    const move = (e: PointerEvent) => { const [x, y] = at(e); if (held) { sim.drag?.(x, y, f, props.current); return; } if (e.pointerType === "mouse") { el.style.cursor = sim.over?.(x, y, f, props.current) ?? ""; tx = x / f.w - 0.5; ty = y / f.h - 0.5; } };
    const end = (e: PointerEvent) => { const [x, y] = at(e); if (held) { held = false; el.style.cursor = ""; sim.drop?.(props.current); } else if (down && e.type === "pointerup" && Math.hypot(x - down[0], y - down[1]) < 9) sim.tap?.(x, y, f, props.current); down = null; if (e.pointerType !== "mouse") sim.over?.(-999, -999, f, props.current); };
    const leave = () => { if (!held) sim.over?.(-999, -999, f, props.current); };
    // আঙুল যখন ধরার জিনিসের ওপর, শুধু তখনই পাতা স্ক্রল হওয়া আটকায়
    const touch = (e: TouchEvent) => { const q = e.touches[0]; if (q && sim.grab && sim.over?.(...at(q), f, props.current) === "grab") e.preventDefault(); };
    const size = new ResizeObserver(measure), view = new IntersectionObserver((all) => { seen = all[all.length - 1].isIntersecting; run(); });
    size.observe(box); size.observe(art); view.observe(box); document.addEventListener("visibilitychange", run);
    el.addEventListener("pointerdown", start); el.addEventListener("pointermove", move); el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end); el.addEventListener("pointerleave", leave); el.addEventListener("touchstart", touch, { passive: false });
    return () => { cancelAnimationFrame(raf); size.disconnect(); view.disconnect(); document.removeEventListener("visibilitychange", run); el.removeEventListener("pointerdown", start); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", end); el.removeEventListener("pointercancel", end); el.removeEventListener("pointerleave", leave); el.removeEventListener("touchstart", touch); };
  }, [subject]);

  return (
    <div className={`labbox s-${subject}`}>
      <div className="lab" data-tall={tall || undefined}>
        <span className={`hero-bg bg-${subject}`} data-now />
        <canvas ref={ref} className="lab-view" role="img" aria-label={label} />
        <div className="hero-art" />
        <div className="ctrl">{children}</div>
      </div>
    </div>
  );
}
