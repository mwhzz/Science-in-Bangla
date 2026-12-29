"use client";
import Link from "next/link";
import { useState } from "react";
import { bn } from "@/lib/format";
import { LABS, subjectOf, type LabId } from "@/lib/site";
import { Icon } from "../Icon";
import { Lab } from "../Labs";
import { SceneCanvas } from "../SceneCanvas";
import { SectionHead } from "../SectionHead";

/** হোমের ছোট ল্যাব: চার বিষয় থেকে একটা করে, এখানেই চালানো যায় */
const TASTE: LabId[] = ["ph", "flight", "wheel", "forest"];
export function HomeLab() {
  const [id, setId] = useState<LabId>(TASTE[0]);
  return (
    <section className="sec">
      <SectionHead title="ল্যাবে ঢোকো, নিজের হাতে চালাও"><Link className="link" href="/labs/">সব {bn(LABS.length)}টি ল্যাব দেখো<Icon name="arrow" /></Link></SectionHead>
      <div className="labtabs" role="group" aria-label="ল্যাব বাছাই">{TASTE.map((x) => { const l = LABS.find((q) => q.id === x)!;
        return <button key={x} className={`labtab s-${l.subject}`} aria-pressed={x === id} onClick={() => setId(x)}><span className={`hero-bg bg-${l.subject}`} data-now /><SceneCanvas scene={`lab-${x}`} calm /><span className="hero-art" /><small>{subjectOf(l.subject).name}</small><strong>{l.name}</strong></button>; })}</div>
      <Lab key={id} id={id} />
    </section>
  );
}
