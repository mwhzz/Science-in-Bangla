"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { bn } from "@/lib/format";
import { LABS, subjectOf, type LabId } from "@/lib/site";
import { Icon } from "../Icon";
import { SceneCanvas } from "../SceneCanvas";
import { SectionHead } from "../SectionHead";

/** হোমের ল্যাব: চার বিষয় থেকে একটা করে। চওড়া পর্দায় এখানেই চলে, ছোট পর্দায় ছবি দেখে নিজের পাতায় গিয়ে চালাতে হয় */
const TASTE = (["ph", "magnet", "galton", "forest"] satisfies LabId[]).map((x) => LABS.find((l) => l.id === x)!);
// ল্যাবের কোড ভারী, তাই আলাদা করে নামে; ফোনে নামেই না
const Lab = dynamic(() => import("../Labs").then((m) => m.Lab), { ssr: false, loading: () => <p className="hlab-wait">ল্যাব খুলছে</p> });
const WIDE = "(min-width: 1000px)"; // home-lab.css-এর মাপের সঙ্গে এক
const watch = (f: () => void) => { const m = matchMedia(WIDE); m.addEventListener("change", f); return () => m.removeEventListener("change", f); };

export function HomeLab() {
  const [lab, setLab] = useState(TASTE[0]), wide = useSyncExternalStore(watch, () => matchMedia(WIDE).matches, () => false), href = `/labs/${lab.id}/`;
  return (
    <section className="sec hlab">
      <SectionHead title="ল্যাবে ঢোকো, নিজের হাতে চালাও" sub="জিনিস মেশাও, টানো, দেখো কী বদলায়। সব ল্যাব ফ্রি।"><Link className="link" href="/labs/">সব {bn(LABS.length)}টি ল্যাব দেখো<Icon name="arrow" /></Link></SectionHead>
      <div className={`hlab-box s-${lab.subject}`}>
        {TASTE.map((l) => <span key={l.id} className={`hero-bg bg-${l.subject}`} data-now={l === lab || undefined} />)}
        <div className="hlab-rail">
          <div className="labtabs" role="group" aria-label="কোন ল্যাব চালাবে">{TASTE.map((l) => (
            <button key={l.id} className={`labtab s-${l.subject}`} aria-pressed={l === lab} onClick={() => setLab(l)}>
              <span className={`hero-bg bg-${l.subject}`} data-now /><SceneCanvas scene={`lab-${l.id}`} calm /><span className="hero-art" />
              <small>{subjectOf(l.subject).name}</small><strong>{l.name}</strong><span className="blurb">{l.blurb}</span>
            </button>))}</div>
          <Link className="hlab-full" href={href} aria-label={`${lab.name}: পুরো পাতায় খোলো`}>পুরো পাতায় খোলো<Icon name="arrow" /></Link>
        </div>
        <div className="hlab-stage">
          {wide ? <Lab key={lab.id} id={lab.id} /> : <div className="hlab-card">
            <SceneCanvas scene={`lab-${lab.id}`} /><div className="hero-art" />
            <div className="t"><h3>{lab.name}</h3><p>{lab.blurb}</p></div>
            <Link className="btn white" href={href} aria-label={`${lab.name} ল্যাব চালাও`}><Icon name="play" fill />চালাও</Link>
          </div>}
        </div>
      </div>
    </section>
  );
}
