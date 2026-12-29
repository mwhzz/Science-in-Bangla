"use client";
import Link from "next/link";
import { useState, type KeyboardEvent } from "react";
import { bn } from "@/lib/format";
import { subjectOf, type SubjectId } from "@/lib/site";
import { HeroSearch } from "./HeroSearch";
import { Icon } from "./Icon";
import { SceneCanvas } from "./SceneCanvas";

export type Slide = { id: SubjectId; ask: string[]; text: string; tries: string[]; html: string; note: string; count: number };

/** হোমের হিরো: চার বিষয়ের চারটা আলাদা দৃশ্য, নিজে নিজে বদলায়।
 *  সময় মাপে নিচের সক্রিয় দাগটা; দাগ ভরলে পরের বিষয় আসে, তাই দাগ থামালেই সব থামে।
 *  কেউ নিজে বিষয় বাছলে সেটাতেই থেমে থাকে, আবার চালাতে পাশের বোতাম। */
export function Hero({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [stop, setStop] = useState(false);
  const now = slides[i], next = () => setI((i + 1) % slides.length), pick = (k: number) => { setI(k); setStop(true); };
  const cell = (k: number) => ({ "data-now": k === i || undefined, inert: k !== i });
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
    e.preventDefault(); const k = (i + d + slides.length) % slides.length; pick(k); (e.currentTarget.children[k] as HTMLElement).focus();
  };
  return (
    <section className={`hero s-${now.id}`} data-stop={stop || undefined} aria-label="চার বিষয়ের ঝলক">
      {slides.map((s, k) => <div key={s.id} className={`hero-bg bg-${s.id}`} data-now={k === i || undefined} />)}
      <SceneCanvas scene={now.id} />
      <div className="say">
        <div className="layers">
          {slides.map((s, k) => <div key={s.id} className="swap" {...cell(k)}><h2>{s.ask.map((x) => <span key={x}>{x} </span>)}</h2><p>{s.text}</p></div>)}
        </div>
        <HeroSearch />
        <div className="layers">
          {slides.map((s, k) => <p key={s.id} className="tries swap" {...cell(k)}><span>শুরু করতে পারো</span>{s.tries.map((x) => <Link key={x} href={`/courses/?q=${encodeURIComponent(x)}`}>{x}</Link>)}</p>)}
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
            {slides.map((s, k) => <button key={s.id} type="button" aria-pressed={k === i} onClick={() => pick(k)}>{subjectOf(s.id).name}{k === i && <span className="line"><i key={i} onAnimationEnd={next} /></span>}</button>)}
          </div>
          <button type="button" className="hold" aria-label={stop ? "নিজে নিজে বদলানো চালাও" : "নিজে নিজে বদলানো থামাও"} onClick={() => setStop(!stop)}><Icon name={stop ? "play" : "pause"} size={20} /></button>
        </div>
        <Link className="hero-go" href={`/subjects/${now.id}/`}>{subjectOf(now.id).name}, {bn(now.count)}টি কোর্স<Icon name="arrow" /></Link>
      </div>
    </section>
  );
}
