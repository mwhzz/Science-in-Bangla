"use client";
import { useLayoutEffect, useRef, type RefObject } from "react";

// ---------- ছোট নড়াচড়ার যন্ত্র, পুরো সাইটের জন্য। মাপগুলো globals.css-এর টোকেনের সমান ----------
export const EASE = "cubic-bezier(.2, .8, .2, 1)", SPRING = "linear(0, .32 9%, .78 20%, 1.02 31%, 1.07 38%, 1.05 47%, 1 63%, .995 78%, 1)";
/** কম-নড়াচড়া সেটিংয়ে কিছুই চালায় না, তখন null ফেরে */
export function play(el: Element | null | undefined, frames: Keyframe[], o: KeyframeAnimationOptions = {}) {
  if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  try { return el.animate(frames, { duration: 260, easing: EASE, ...o }); } catch { return null; /* পুরোনো ব্রাউজার linear() বা ::before চেনে না */ }
}
/** বাছাইয়ের দাগটা (::before) আগের ঘর থেকে নতুন ঘরে সরে যায়। প্রথমবার দাগ সোজা নিজের জায়গায় থাকে */
export function useGlide(box: RefObject<HTMLElement | null>, on: string, key: unknown) {
  const was = useRef<HTMLElement | null>(undefined);
  useLayoutEffect(() => {
    const el = box.current?.querySelector<HTMLElement>(on) ?? null, old = was.current;
    was.current = el;
    if (old === undefined || !el?.offsetWidth || old === el) return;
    play(el, old ? [{ transform: `translateX(${old.offsetLeft - el.offsetLeft}px) scaleX(${old.offsetWidth / el.offsetWidth})` }, { transform: "none" }]
      : [{ opacity: 0 }, { opacity: 1 }], { duration: old ? 420 : 260, pseudoElement: "::before" });
  }, [box, on, key]);
}
