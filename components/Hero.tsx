"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { bn } from "@/lib/format";
import { subjectOf, type SubjectId } from "@/lib/site";
import { HeroSearch } from "./HeroSearch";
import { Icon } from "./Icon";
import { NearLink } from "./NearLink";
import { SceneCanvas } from "./SceneCanvas";

export type Slide = { id: SubjectId; ask: string[]; text: string; tries: string[]; html: string; note: string; count: number };

// দুটো আঁকার বিন্দুর সংখ্যা সমান, তাই একটা গলে আরেকটা হয়
const PAUSE = "M9 6L9 6L9 18L9 18ZM15 6L15 6L15 18L15 18Z", PLAY = "M8 5L13.5 8.5L13.5 15.5L8 19ZM13.5 8.5L19 12L19 12L13.5 15.5Z";

/** হোমের হিরো: চার বিষয়ের চারটা আলাদা দৃশ্য, নিজে নিজে বদলায়।
 *  সময় মাপে নিচের সক্রিয় দাগটা; দাগ ভরলে পরের বিষয় আসে, তাই দাগ থামালেই সব থামে।
 *  কেউ নিজে বিষয় বাছলে সেটাতেই থেমে থাকে, আবার চালাতে পাশের বোতাম।
 *  বদলের নড়াচড়া hero.css-এ: data-now আসে, data-was যায়, --d দিক (১ সামনে, -১ পেছনে)। */
export function Hero({ slides }: { slides: Slide[] }) {
  const box = useRef<HTMLElement>(null), pull = useRef<{ x: number; y: number; on: boolean; els: HTMLElement[] } | null>(null);
  const [{ i, was }, setAt] = useState({ i: 0, was: -1 });
  const [stop, setStop] = useState(false);
  const now = slides[i], n = slides.length;
  // পর্দার বাইরে গেলে বা ট্যাব লুকালে দাগটা থামে
  useEffect(() => {
    const el = box.current!; let seen = true;
    const set = () => el.toggleAttribute("data-live", seen && !document.hidden);
    const view = new IntersectionObserver((all) => { seen = all[all.length - 1].intersectionRatio > .3; set(); }, { threshold: [0, .3, .31] });
    view.observe(el); document.addEventListener("visibilitychange", set);
    return () => { view.disconnect(); document.removeEventListener("visibilitychange", set); };
  }, []);
  const go = (k: number, d = k > i ? 1 : -1) => {
    if (k === i) return;
    const el = box.current!, picks = el.querySelector<HTMLElement>(".hero-picks")!, mark = el.querySelector(".glide")!.getBoundingClientRect(), to = picks.children[k].getBoundingClientRect(), old = el.style.getPropertyValue("--d");
    picks.style.setProperty("--from", `${mark.left - to.left}px`); picks.style.setProperty("--wide", String(mark.width / to.width));
    if (old !== String(d)) el.style.setProperty("--d", String(d));
    // দিক উল্টালে নতুন লেখা যেন ঠিক পাশ থেকে আসে, তাই বদলের আগে তার শুরুর জায়গাটা হিসাব করাই; একই দিকে চললে লাগে না
    if (Number(old || 1) !== d) void getComputedStyle(el.querySelector(".ln")!).translate;
    setAt({ i: k, was: i });
  };
  const pick = (k: number, d?: number) => { go(k, d); setStop(true); };
  const cell = (k: number) => ({ "data-now": k === i || undefined, "data-was": k === was || undefined, inert: k !== i });
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
    e.preventDefault(); const k = (i + d + n) % n; pick(k, d); (e.currentTarget.children[k] as HTMLElement).focus();
  };
  // আঙুলে পাশে টানলে বিষয় বদলায়; লেখা একটু সঙ্গে সরে, ওপর-নিচে টানলে পাতা স্ক্রল হয়
  const down = (e: PointerEvent) => { pull.current = e.pointerType === "touch" && e.isPrimary && !(e.target as Element).closest(".ask") ? { x: e.clientX, y: e.clientY, on: false, els: [...box.current!.querySelectorAll<HTMLElement>(".layers")] } : null; };
  const drag = (e: PointerEvent) => {
    const p = pull.current; if (!p) return; const x = e.clientX - p.x;
    if (!p.on) { if (Math.abs(x) < 10 || Math.abs(x) < Math.abs(e.clientY - p.y) * 1.3) return; p.on = true; box.current!.dataset.pull = ""; }
    p.els.forEach((l) => { l.style.translate = `${24 * Math.tanh(x / 110)}px`; });
  };
  const drop = (e: PointerEvent) => {
    const p = pull.current; pull.current = null; if (!p?.on) return;
    delete box.current!.dataset.pull; p.els.forEach((l) => { l.style.translate = ""; });
    const x = e.clientX - p.x, d = x < 0 ? 1 : -1; if (e.type === "pointerup" && Math.abs(x) > 44) pick((i + d + n) % n, d);
  };
  return (
    <section ref={box} className={`hero s-${now.id}`} data-stop={stop || undefined} aria-label="চার বিষয়ের ঝলক" onPointerDown={down} onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop}>
      {slides.map((s, k) => <div key={s.id} className={`hero-bg bg-${s.id}`} data-now={k === i || undefined} data-was={k === was || undefined} />)}
      <SceneCanvas scene={now.id} />
      <div className="say">
        <div className="layers">
          {slides.map((s, k) => <div key={s.id} className="swap" {...cell(k)}><h2>{s.ask.map((x, n) => <span key={x}><span className={n ? "ln ln2" : "ln"}>{x} </span></span>)}</h2><p>{s.text}</p></div>)}
        </div>
        <HeroSearch />
        <div className="layers">
          {slides.map((s, k) => <p key={s.id} className="tries swap" {...cell(k)}><span>শুরু করতে পারো</span>{s.tries.map((x) => <NearLink key={x} href={`/courses/?q=${encodeURIComponent(x)}`}>{x}</NearLink>)}</p>)}
        </div>
      </div>
      <div className="show">
        <div className="hero-art" />
        <div className="layers">
          {slides.map((s, k) => <div key={s.id} className="swap show-ex" {...cell(k)}><span className="show-f" dangerouslySetInnerHTML={{ __html: s.html }} /><span className="show-n">{s.note}</span></div>)}
        </div>
      </div>
      <div className="hero-nav">
        <div className="hero-pick">
          <div className="hero-picks" role="group" aria-label="বিষয় বদলাও" onKeyDown={keys}>
            {slides.map((s, k) => <button key={s.id} type="button" aria-pressed={k === i} onClick={() => pick(k)}>{subjectOf(s.id).name}{k === i && <span className="glide"><span className="line"><i onAnimationEnd={() => go((i + 1) % n, 1)} /></span></span>}</button>)}
          </div>
          <button type="button" className="hold" aria-label={stop ? "নিজে নিজে বদলানো চালাও" : "নিজে নিজে বদলানো থামাও"} onClick={() => setStop(!stop)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={stop ? PLAY : PAUSE} /></svg>
          </button>
        </div>
        <Link className="hero-go" href={`/subjects/${now.id}/`}><span key={i}>{subjectOf(now.id).name}, {bn(now.count)}টি কোর্স</span><Icon name="arrow" /></Link>
      </div>
    </section>
  );
}
