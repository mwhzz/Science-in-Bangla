"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { CourseLite } from "@/content";
import { bn, taka } from "@/lib/format";
import { actions, useProgress, useStore } from "@/lib/store";
import { SaveButton } from "./CourseCard";
import { Icon } from "./Icon";

export function Buy({ c, ids }: { c: CourseLite; ids: string[] }) {
  const s = useStore();
  const router = useRouter();
  const { n, pct } = useProgress(c.slug, c.lessons);
  if (s.enrolled[c.slug]) {
    const next = ids.findIndex((id) => !s.done[id]);
    return (
      <>
        <div className="card-head"><span style={{ fontWeight: 500 }}>{bn(n)}/{bn(c.lessons)} পাঠ শেষ</span><span>{bn(pct)}%</span></div>
        <div className="bar"><i style={{ width: `${pct}%` }} /></div>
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
        : inCart ? <Link className="btn wide" href="/cart/">কার্টে আছে, কার্ট দেখো</Link>
        : <><button className="btn wide" onClick={() => { actions.addToCart(c.slug); router.push("/checkout/"); }}>এখনই নাও</button><button className="btn soft wide" onClick={() => actions.addToCart(c.slug)}><Icon name="cart" />কার্টে রাখো</button></>}
      {c.price > 0 && <Link className="link" style={{ justifySelf: "center", padding: 4 }} href={`/learn/${c.slug}/1/`}><Icon name="play" />প্রথম পাঠ ফ্রি দেখো</Link>}
    </>
  );
}
