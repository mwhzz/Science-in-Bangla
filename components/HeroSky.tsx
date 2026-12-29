"use client";
import { useEffect, useRef } from "react";

// তারাগুলো প্রতিবার একই জায়গায়: সার্ভার আর ব্রাউজারে একই ছবি আসে
const STARS = Array.from({ length: 96 }, (_, i) => {
  const r = (k: number) => { const v = Math.sin((i + 1) * k) * 43758.5453; return v - Math.floor(v); };
  return { x: +(r(12.9898) * 1240).toFixed(1), y: +(r(78.233) * 560).toFixed(1), s: +(0.5 + r(37.719) ** 3 * 1.5).toFixed(2), o: +(0.35 + r(4.581) * 0.6).toFixed(2) };
});
const ORBS = ["math", "biology", "physics", "chemistry"];

/** হিরোর পেছনে মহাকাশ থেকে দেখা ভোর। চার বিষয়ের চার গ্রহ সূর্যের চারপাশে ঘোরে, দিগন্তের আড়ালে ডোবে আর ওঠে। */
export function HeroSky() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sky = ref.current!, hero = sky.parentElement!;
    if (!matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const move = (e: PointerEvent) => {
      const b = hero.getBoundingClientRect();
      sky.style.setProperty("--mx", ((e.clientX - b.left) / b.width - 0.5).toFixed(3));
      sky.style.setProperty("--my", ((e.clientY - b.top) / b.height - 0.5).toFixed(3));
    };
    hero.addEventListener("pointermove", move, { passive: true });
    return () => hero.removeEventListener("pointermove", move);
  }, []);
  return (
    <div className="sky" ref={ref} aria-hidden="true">
      {[0, 1].map((k) => <svg key={k} className="stars" viewBox="0 0 1240 560" preserveAspectRatio="xMidYMid slice">{STARS.filter((_, i) => i % 2 === k).map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.s} opacity={s.o} fill="#fff" />)}</svg>)}
      <div className="sun" />
      <div className="orbits-bg">{ORBS.map((s, i) => <div key={s} className={`orbit o${i + 1} s-${s}`}><span className="ox"><span className="oy"><i /></span></span></div>)}</div>
      <div className="planet" />
    </div>
  );
}
