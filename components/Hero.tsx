"use client";
import Link from "next/link";
import { useState } from "react";
import { bn } from "@/lib/format";
import { SUBJECTS, type SubjectId } from "@/lib/site";
import { HeroSearch } from "./HeroSearch";
import { Icon } from "./Icon";
import { SceneCanvas } from "./SceneCanvas";

export type Slide = { id: SubjectId; ask: string[]; text: string; tries: string[]; html: string; note: string; count: number };

/** হোমের হিরো: চার বিষয়ের চারটা আলাদা দৃশ্য, নিজে নিজে বদলায়।
 *  সময় মাপে নিচের সক্রিয় দাগটা; দাগ ভরলে পরের বিষয় আসে, তাই দাগ থামালেই সব থামে। */
export function Hero({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [stop, setStop] = useState(false);
  const now = slides[i], next = () => setI((i + 1) % slides.length);
  const cell = (k: number) => ({ "data-now": k === i || undefined, inert: k !== i });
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
          {slides.map((s, k) => <div key={s.id} className="swap show-ex" {...cell(k)}><span className="show-f" dangerouslySetInnerHTML={{ __html: s.html }} /><span>{s.note}</span></div>)}
        </div>
      </div>
      <div className="hero-nav" role="group" aria-label="বিষয় বদলাও">
        {slides.map((s, k) => (
          <button key={s.id} type="button" aria-pressed={k === i} onClick={() => setI(k)}>
            <span className="line">{k === i && <i key={i} onAnimationEnd={next} />}</span>{SUBJECTS[k].name}
          </button>
        ))}
        <button type="button" className="hold" aria-pressed={stop} aria-label="নিজে নিজে বদলানো থামাও" onClick={() => setStop(!stop)}><Icon name={stop ? "play" : "pause"} size={17} /></button>
        <Link className="hero-go" href={`/subjects/${now.id}/`}>{SUBJECTS[i].name}, {bn(now.count)}টি কোর্স<Icon name="arrow" /></Link>
      </div>
    </section>
  );
}
