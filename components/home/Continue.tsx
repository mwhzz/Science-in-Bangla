"use client";
import Link from "next/link";
import { useState } from "react";
import type { CourseLite } from "@/content";
import { bn } from "@/lib/format";
import { GOALS_EACH, labOf, type LabInfo } from "@/lib/labs/list";
import { useReady, useStore } from "@/lib/store";
import { Cover } from "../Cover";
import { Icon } from "../Icon";

type Item = { art: string; subject: string; title: string; more: string; cells: number[]; note: string; href: string; go: string; hint?: string; icon?: string; soft?: boolean };

const Row = ({ x }: { x: Item }) => (
  <li>
    <article className={`card s-${x.subject}`}>
      <Cover c={x} />
      <div className="cont-t"><h3>{x.title}</h3><p>{x.more}</p></div>
      <div className="cont-p"><span className="cont-bar" aria-hidden="true">{x.cells.map((v, i) => <i key={i} style={{ "--v": v } as React.CSSProperties} />)}</span><span>{x.note}</span></div>
      <Link className={x.soft ? "btn soft" : "btn"} href={x.href} aria-label={`${x.go}: ${x.title}${x.hint ?? ""}`}><span>{x.go}</span><Icon name={x.icon ?? "arrow"} /></Link>
    </article>
  </li>
);

// React জাগার আগেই ব্রাউজার জায়গাটা রেখে দেয়, তাই সারিটা এলে নিচের পাতা লাফায় না। চাবিটা lib/store.ts-এর KEY
const HOLD = `try{var s=JSON.parse(localStorage.getItem("banglay-biggan-v1")||"{}"),n=!!Object.keys(s.enrolled||{}).length+!!(s.labs||[]).length;if(n)document.currentScript.parentNode.dataset.n=n}catch(e){}`;

/** ফেরত আসা শিক্ষার্থীর জন্য: শেষ কোর্স আর ল্যাব। নতুন কেউ এলে কিছুই দেখায় না */
export function Continue({ courses }: { courses: CourseLite[] }) {
  const { enrolled, done, labs, goals } = useStore(), ready = useReady();
  // পাতা প্রথমবার লোড হলে সারিটা পরে আসে, তখনই শুধু আস্তে ফোটে। অন্য পাতা থেকে ফিরলে শুরু থেকেই থাকে
  const [late] = useState(!ready);
  if (!ready) return <div className="cont-hold" suppressHydrationWarning><script dangerouslySetInnerHTML={{ __html: HOLD }} /></div>;

  const mine = courses.filter((c) => enrolled[c.slug]).map((c) => {
    const at = Array.from({ length: c.lessons }, (_, i) => done[`${c.slug}/${i + 1}`] ?? 0);
    return { c, n: at.filter(Boolean).length, next: at.findIndex((t) => !t) + 1, last: Math.max(...at) || enrolled[c.slug] };
  }).sort((a, b) => b.last - a.last)[0];
  const lab = labs.map(labOf).find((l): l is LabInfo => !!l);
  if (!mine && !lab) return null;

  const list: Item[] = [];
  if (mine) {
    const { c, n, next } = mine;
    list.push({
      art: c.art, subject: c.subject, title: c.title, more: c.subtitle, cells: [n / c.lessons], note: `${bn(n)}/${bn(c.lessons)} পাঠ শেষ`,
      ...(next ? { href: `/learn/${c.slug}/${next}/`, go: n ? "চালিয়ে যাও" : "শুরু করো", hint: `, পাঠ ${bn(next)}` } : { href: `/certificate/?c=${c.slug}`, go: "সনদ দেখো", icon: "award" }),
    });
  }
  if (lab) {
    const won = Array.from({ length: GOALS_EACH }, (_, i) => +goals.includes(`${lab.id}/${i}`)).sort((a, b) => b - a), n = won.filter(Boolean).length;
    list.push({ art: `lab-${lab.id}`, subject: lab.subject, title: lab.name, more: lab.blurb, cells: won, note: `${bn(n)}/${bn(GOALS_EACH)} চ্যালেঞ্জ`, href: `/labs/${lab.id}/`, go: "ল্যাবে যাও", soft: !!mine });
  }
  return (
    <section className="cont" data-late={late || undefined} aria-labelledby="cont-h">
      <div><h2 id="cont-h" className="sr">যেখানে থেমেছিলে</h2><ul>{list.map((x) => <Row key={x.href} x={x} />)}</ul></div>
    </section>
  );
}
