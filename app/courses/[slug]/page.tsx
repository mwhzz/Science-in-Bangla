import type { Metadata } from "next";
import Link from "next/link";
import { Buy } from "@/components/Buy";
import { CourseCard } from "@/components/CourseCard";
import { Curriculum, type Step } from "@/components/Curriculum";
import { Icon } from "@/components/Icon";
import { Lab } from "@/components/Labs";
import { LabTexProvider } from "@/components/LabTex";
import { Morph } from "@/components/Morph";
import { Prose, Tx } from "@/components/Rich";
import { SceneCanvas } from "@/components/SceneCanvas";
import { COURSES, courseOf, lessonsOf, lite, LITE } from "@/content";
import { POINTS } from "@/content/points";
import { bn, minutes } from "@/lib/format";
import { labTex } from "@/lib/lab-tex";
import { prose, rich } from "@/lib/tex";
import { levelOf, subjectOf, topicOf } from "@/lib/site";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => COURSES.map((c) => ({ slug: c.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const c = courseOf((await params).slug)!;
  return { title: c.title, description: c.about };
}

export default async function Page({ params }: P) {
  const c = courseOf((await params).slug)!;
  const l = lite(c), s = subjectOf(c.subject), t = topicOf(c.subject, c.topic), lv = levelOf(c.level);
  const flat = lessonsOf(c);
  const more = LITE.filter((x) => x.slug !== c.slug && (x.subject === c.subject || x.level === c.level))
    .sort((a, b) => Number(b.subject === c.subject) - Number(a.subject === c.subject)).slice(0, 4);
  const first = flat[0], lab = flat.find((x) => x.lab)?.lab;
  const peek = first.body?.split("\n\n").slice(0, 2).join("\n\n");
  const quizzes = flat.filter((x) => x.quiz).length;
  const steps: Step[] = flat.map((x) => ({ id: x.id, no: x.no, title: x.title, section: x.section, minutes: x.minutes, preview: x.preview, kind: x.quiz ? "quiz" : x.lab ? "lab" : x.video ? "play" : "book" }));
  return (
    <div className={`s-${c.subject}`}>
      <div className="cd">
        <Morph name={`course-${c.slug}`}><header className="cd-hero">
          <span className={`hero-bg bg-${c.subject}`} data-now /><SceneCanvas scene={c.art} />
          <div className="cd-say">
            <nav className="crumbs" aria-label="অবস্থান"><Link href={`/subjects/${s.id}/`}>{s.name}</Link><span aria-hidden="true">/</span><Link href={`/subjects/${s.id}/#${t.id}`}>{t.name}</Link></nav>
            <h1>{c.title}</h1>
            <p>{c.subtitle}</p>
            <ul><li><Icon name="user" />{lv.name}</li><li><Icon name="clock" />{minutes(l.minutes)}</li><li><Icon name="book" />{bn(l.lessons)}টি পাঠ</li></ul>
          </div>
          <div className="hero-art cd-art" />
        </header></Morph>

        <aside className="cd-side"><div className="card cd-buy">
          <Buy c={l} ids={flat.map((x) => x.id)} />
          <ul className="gets">
            <li><Icon name="book" />{bn(l.lessons)}টি পাঠ, মোট {minutes(l.minutes)}</li>
            {lab && <li><Icon name="lab" />নিজে চালানোর মতো ল্যাব</li>}
            <li><Icon name="quiz" />{bn(quizzes)}টি কুইজ, ব্যাখ্যাসহ উত্তর</li>
            <li><Icon name="award" />শেষে নিজের নামে সনদ</li>
          </ul>
          {c.price > 0 && <p className="mute small">পেমেন্ট এখনো ডেমো, কোনো টাকা কাটা হবে না।</p>}
        </div></aside>

        <div className="cd-body">
          <section className="cd-about"><p>{c.about}</p><p className="need"><b>শুরুর আগে লাগবে</b>{c.needs}</p></section>

          <section aria-labelledby="points"><h2 id="points">কোর্সের মূল পয়েন্ট</h2>
            <dl className="card points">{POINTS[c.slug]?.map(([k, d]) => <div key={k}><dt><Tx html={rich(k)} /></dt><dd><Tx html={rich(d)} /></dd></div>)}</dl>
          </section>

          <section><h2>এই কোর্স শেষে তুমি পারবে</h2>
            <ul className="wins">{c.outcomes.map((o) => <li key={o} className="card"><span className="node done"><Icon name="check" size={19} /></span><Tx html={rich(o)} /></li>)}</ul>
          </section>

          {peek && <section><h2>প্রথম পাঠ থেকে একটু</h2>
            <div className="card peek"><h3>{first.title}</h3><div className="fade"><Prose html={prose(peek)} /></div><Link className="btn soft" href={`/learn/${c.slug}/1/`}>পুরো পাঠটা ফ্রি পড়ো<Icon name="arrow" /></Link></div>
          </section>}

          <section><h2>যে পথে শিখবে</h2><Curriculum slug={c.slug} steps={steps} /></section>
        </div>
      </div>

      {lab && <section className="block"><div className="block-head"><h2>কোর্সের ল্যাবটা এখনই চালিয়ে দেখো</h2></div><LabTexProvider value={labTex(lab)}><Lab id={lab} /></LabTexProvider></section>}
      <section className="block"><div className="block-head"><h2>এর সঙ্গে দেখতে পারো</h2></div><div className="courses few">{more.map((x) => <CourseCard key={x.slug} c={x} />)}</div></section>
    </div>
  );
}
