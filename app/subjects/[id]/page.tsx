import type { Metadata } from "next";
import Link from "next/link";
import { CourseCard } from "@/components/CourseCard";
import { SceneCanvas } from "@/components/SceneCanvas";
import { LITE } from "@/content";
import { bn } from "@/lib/format";
import { classOf, SUBJECTS, subjectOf } from "@/lib/site";

type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => SUBJECTS.map((s) => ({ id: s.id }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = subjectOf((await params).id);
  return { title: s.name, description: s.blurb };
}

export default async function Page({ params }: P) {
  const s = subjectOf((await params).id);
  const list = LITE.filter((c) => c.subject === s.id);
  return (
    <div className={`s-${s.id}`}>
      <div className="hero mini">
        <div className={`hero-bg bg-${s.id}`} data-now />
        <SceneCanvas scene={s.id} />
        <div className="say"><span>{s.en}</span><h1>{s.name}</h1><p>{s.blurb}</p><Link className="btn white" href={`/courses/?subject=${s.id}`}>{bn(list.length)}টি কোর্স দেখো</Link></div>
        <div className="hero-art" />
      </div>
      <section className="block" style={{ marginTop: 44 }}>
        <div className="block-head"><h2>শাখাগুলো</h2></div>
        <div className="topic-list">
          {s.topics.map((t) => {
            const c = list.filter((x) => x.topic === t.id);
            const inner = <><h3>{t.name}</h3><span className="mute">{t.blurb}</span>{c.length ? <span className="tag">{bn(c.length)}টি কোর্স, {c.map((x) => classOf(x.level)).join(", ")}</span> : <span className="tag plain">কোর্স আসছে</span>}</>;
            return c.length ? <Link key={t.id} id={t.id} className="card topic-card" href={c.length === 1 ? `/courses/${c[0].slug}/` : `/courses/?subject=${s.id}&topic=${t.id}`}>{inner}</Link> : <div key={t.id} id={t.id} className="card topic-card">{inner}</div>;
          })}
        </div>
      </section>
      <section className="block"><div className="block-head"><h2>{s.name} কোর্স</h2></div><div className="courses">{list.map((c) => <CourseCard key={c.slug} c={c} />)}</div></section>
    </div>
  );
}
