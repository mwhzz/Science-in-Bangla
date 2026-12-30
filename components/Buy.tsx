"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { CourseLite } from "@/content";
import { bn, taka } from "@/lib/format";
import { actions, useProgress, useStore } from "@/lib/store";
import { SaveButton } from "./CourseCard";
import { Bar } from "./Extra";
import { Icon } from "./Icon";

export function Buy({ c, ids }: { c: CourseLite; ids: string[] }) {
  const s = useStore();
  const router = useRouter();
  const { n, pct } = useProgress(c.slug, c.lessons);
  // এইমাত্র কার্টে রাখলে বোতামটা লিংক হয়ে যায়, কার্সর তখন লিংকেই থাকে
  const [added, setAdded] = useState(false), link = useRef<HTMLAnchorElement>(null);
  useEffect(() => { if (added) link.current?.focus({ preventScroll: true }); }, [added]);
  if (s.enrolled[c.slug]) {
    const next = ids.findIndex((id) => !s.done[id]);
    return (
      <>
        <div className="card-head"><span style={{ fontWeight: 500 }}>{bn(n)}/{bn(c.lessons)} পাঠ শেষ</span><span>{bn(pct)}%</span></div>
        <Bar id={`buy/${c.slug}`} pct={pct} />
        {pct === 100 ? <Link className="btn wide" href={`/certificate/?c=${c.slug}`}><Icon name="award" />সনদ দেখো</Link>
          : <Link className="btn wide" href={`/learn/${c.slug}/${next + 1}/`}>{n ? "যেখানে ছিলে, সেখান থেকে শুরু" : "শেখা শুরু করো"}<Icon name="arrow" /></Link>}
      </>
    );
  }
  const inCart = s.cart.includes(c.slug);
  return (
    <>
      <div className="card-head"><span className="big">{taka(c.price)}</span><SaveButton slug={c.slug} /></div>
      {c.price === 0 ? <button className="btn wide" onClick={() => { actions.enroll([c.slug]); router.push(`/learn/${c.slug}/1/`); }}>ফ্রি শুরু করো<Icon name="arrow" /></button>
        : <><button className="btn wide" onClick={() => { actions.addToCart(c.slug); router.push("/checkout/"); }}>এখনই নাও</button>
          {inCart ? <Link ref={link} className="btn soft wide kept" href="/cart/" data-new={added || undefined}><Icon name="check" /><span>কার্টে আছে, দেখো</span></Link>
            : <button className="btn soft wide" onClick={() => { actions.addToCart(c.slug); setAdded(true); }}><Icon name="cart" /><span>কার্টে রাখো</span></button>}
          <span className="sr" role="status">{added && inCart ? "কোর্সটা কার্টে রাখা হয়েছে" : ""}</span></>}
      {c.price > 0 && <Link className="link" style={{ justifySelf: "center", padding: 4 }} href={`/learn/${c.slug}/1/`}><Icon name="play" />প্রথম পাঠ ফ্রি দেখো</Link>}
    </>
  );
}
