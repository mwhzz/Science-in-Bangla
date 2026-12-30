"use client";
import { useEffect, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { PAGE, THEME_KEY, type Theme } from "@/lib/theme";
import { Icon } from "./Icon";

const subs = new Set<() => void>();
const read = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");
const paintBar = () => document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", PAGE[read()]));
const apply = (t: Theme) => { document.documentElement.dataset.theme = t; paintBar(); subs.forEach((f) => f()); };
const saved = () => { try { return localStorage.getItem(THEME_KEY); } catch { return null; } };
// পাতা বদলের নড়াচড়া চলছে কি না (থিমের নিজের গোলটা বাদে)
const moving = () => CSS.supports("selector(:active-view-transition-type(a))") && document.documentElement.matches(":active-view-transition:not(:active-view-transition-type(theme))");
const isTheme = (v: string | null): v is Theme => v === "dark" || v === "light";

function subscribe(f: () => void) {
  subs.add(f);
  return () => { subs.delete(f); };
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, read, () => "light") === "dark";

  useEffect(() => {
    paintBar();
    const mq = matchMedia("(prefers-color-scheme: dark)");
    // নিজে থিম না বাছলে ডিভাইসের সঙ্গে সঙ্গে বদলায়; অন্য ট্যাবে বদলালে এখানেও বদলায়
    const system = () => { if (!isTheme(saved())) apply(mq.matches ? "dark" : "light"); };
    const storage = (e: StorageEvent) => { if (e.key === THEME_KEY && isTheme(e.newValue)) apply(e.newValue); };
    mq.addEventListener("change", system);
    window.addEventListener("storage", storage);
    return () => { mq.removeEventListener("change", system); window.removeEventListener("storage", storage); };
  }, []);

  const flip = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next: Theme = read() === "dark" ? "light" : "dark";
    try { localStorage.setItem(THEME_KEY, next); } catch { /* প্রাইভেট মোডে সেভ না-ও হতে পারে */ }
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches || moving()) return apply(next);
    // নতুন থিমটা বোতাম থেকে গোল হয়ে ছড়িয়ে পড়ে
    const b = e.currentTarget.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const update = () => flushSync(() => apply(next)), typed = "ViewTransition" in window && "types" in ViewTransition.prototype;
    document.startViewTransition(typed ? { update, types: ["theme"] } : update).ready.then(() => {
      document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 520, easing: "cubic-bezier(.4, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" });
    }).catch(() => {});
  };
  return <button type="button" className="round theme" role="switch" aria-checked={dark} aria-label="ডার্ক মোড" onClick={flip}><Icon name="moon" size={21} /><Icon name="sun" size={21} /></button>;
}
