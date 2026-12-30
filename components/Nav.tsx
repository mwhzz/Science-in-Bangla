"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { bn } from "@/lib/format";
import { play, SPRING, useGlide } from "@/lib/motion";
import { useReady, useStore } from "@/lib/store";
import { Icon } from "./Icon";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const MY = { href: "/my/", name: "আমার শেখা", icon: "user", match: ["/my", "/certificate"] };
const ITEMS = [
  { href: "/", name: "হোম", icon: "home", match: ["/"] },
  { href: "/subjects/", name: "বিষয়", icon: "spark", match: ["/subjects"] },
  { href: "/courses/", name: "কোর্স", icon: "book", match: ["/courses", "/learn"] },
  { href: "/labs/", name: "ল্যাব", icon: "lab", match: ["/labs"] },
];

/** পাতার নিজের খোঁজার ঘরে কার্সর বসায়; ঘর না থাকলে false */
function focusSearch() {
  const box = [...document.querySelectorAll<HTMLInputElement>("main :is([role=search], .find) input")].find((x) => x.checkVisibility({ visibilityProperty: true }));
  if (!box) return false;
  box.focus({ preventScroll: true });
  const { top, bottom } = box.getBoundingClientRect();
  if (top < 90 || bottom > innerHeight - 90) box.scrollIntoView({ block: "center" });
  return true;
}

export function Nav() {
  const path = usePathname(), { cart, name } = useStore(), ready = useReady(), bar = useRef<HTMLElement>(null), wants = useRef(false);
  const menu = useRef<HTMLElement>(null), tabs = useRef<HTMLElement>(null), badge = useRef<HTMLSpanElement>(null), had = useRef<number>(undefined);
  const on = (m: string[]) => (m.some((x) => (x === "/" ? path === "/" : path.startsWith(x))) ? "page" : undefined);

  useGlide(menu, "[aria-current]", path);
  useGlide(tabs, "[aria-current]", path);

  // জমা থাকা কার্ট লোড হওয়ার সময় চুপ, পরে সংখ্যা বদলালে তবেই নড়ে
  useLayoutEffect(() => {
    if (!ready) return;
    if (had.current !== undefined && had.current !== cart.length) play(badge.current, [{ scale: cart.length > had.current ? 0.4 : 0.8 }, { scale: 1 }], { duration: 480, easing: SPRING });
    had.current = cart.length;
  }, [ready, cart.length]);

  // নিচে নামলে হেডার সরে যায়, একটু ওপরে উঠলেই ফিরে আসে। ল্যাবের তালিকায় নিজের বার আটকে থাকে, তাই সেখানে হেডার আটকায় না (nav.css)
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    let last = Math.max(0, scrollY);
    const move = () => {
      const y = Math.max(0, scrollY);
      el.toggleAttribute("data-over", y > 6);
      if (y < 90) el.removeAttribute("data-away");
      else if (Math.abs(y - last) > 6) el.toggleAttribute("data-away", y > last);
      else return;
      last = y;
    };
    el.removeAttribute("data-away"); move();
    window.addEventListener("scroll", move, { passive: true });
    return () => window.removeEventListener("scroll", move);
  }, [path]);

  // অন্য পাতা থেকে খুঁজতে এলে কোর্সের পাতা আঁকা হওয়া পর্যন্ত একটু অপেক্ষা
  useEffect(() => {
    if (!wants.current) return;
    wants.current = false;
    let id = 0, n = 0;
    const look = () => { if (!focusSearch() && n++ < 90) id = requestAnimationFrame(look); };
    look();
    return () => cancelAnimationFrame(id);
  }, [path]);

  const search = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (focusSearch()) e.preventDefault(); else wants.current = true;
  };
  return (
    <>
      <header className="top" ref={bar}>
        <Link href="/" className="logo"><Logo size={40} /></Link>
        <nav className="menu" ref={menu} aria-label="প্রধান মেনু">
          {ITEMS.map((i) => <Link key={i.href} href={i.href} aria-current={on(i.match)}>{i.name}</Link>)}
        </nav>
        <div className="tools">
          <ThemeToggle />
          <Link href="/courses/" className="round" aria-label="খোঁজো" onClick={search}><Icon name="search" size={21} /></Link>
          <Link href="/cart/" className="round" aria-label={cart.length ? `কার্ট, ${bn(cart.length)}টি কোর্স` : "কার্ট, এখন খালি"} aria-current={on(["/cart", "/checkout"])}>
            <Icon name="cart" size={25} />{cart.length > 0 && <span className="badge" ref={badge}>{bn(cart.length)}</span>}
          </Link>
          <Link href={MY.href} className="me" aria-label={MY.name} aria-current={on(MY.match)}>
            <i>{name ? [...new Intl.Segmenter("bn").segment(name)][0].segment : <Icon name="user" />}</i><span>{MY.name}</span>
          </Link>
        </div>
      </header>
      <nav className="tabs" ref={tabs} aria-label="মোবাইল মেনু">
        {[...ITEMS, MY].map((i) => <Link key={i.href} href={i.href} aria-current={on(i.match)} onClick={(e) => play(e.currentTarget.firstElementChild, [{ scale: 0.84 }, { scale: 1 }], { duration: 480, easing: SPRING })}><Icon name={i.icon} size={22} />{i.name}</Link>)}
      </nav>
    </>
  );
}
