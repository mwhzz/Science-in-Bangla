import Link from "next/link";
import { COURSES, courseOf, lessonsOf, totalMinutes } from "@/content";
import { bn, minutes } from "@/lib/format";
import { levelOf, subjectOf } from "@/lib/site";
import { Cover } from "../Cover";
import { Icon } from "../Icon";
import { Logo } from "../Logo";
import { SceneCanvas } from "../SceneCanvas";
import { SectionHead } from "../SectionHead";

// ছোট ছবিগুলোর সব লেখা একটা আসল কোর্স থেকে আসে: পাঠ, ল্যাব, কুইজ, সনদ
const DEMO = courseOf("acid-khar")!, LIST = lessonsOf(DEMO), FREE = courseOf("ronger-jadu")!;
const READ = LIST[0], ASK = LIST.find((l) => l.quiz)!.quiz![0], MISS = ASK.options.length - 1;
const TIMES = COURSES.flatMap(lessonsOf).map((l) => l.minutes);

const Read = () => (
  <div className="how-pic mini-read"><Cover c={DEMO} className="cover" />
    <b>{READ.title}</b><p>{READ.body!.split("।")[0]}।</p></div>
);
const Try = () => (
  <div className="how-pic mini-lab cover"><span className="hero-bg bg-chemistry" data-now /><SceneCanvas scene="lab-ph" calm /><span className="hero-art" />
    <div><b>আগে অনুমান করো, তারপর ঢালো</b>{["লেবুর রস", "দুধ", "সাবান পানি"].map((x) => <span key={x}>{x}</span>)}</div></div>
);
const Check = () => (
  <div className="how-pic mini-quiz"><b>{ASK.q}</b>
    {ASK.options.map((o, i) => <span key={o} className={i === ASK.answer ? "right" : i === MISS ? "wrong" : undefined}><i />{o}{i === ASK.answer ? <em>সঠিক</em> : i === MISS && <em>তোমার উত্তর</em>}</span>)}
    <p>{ASK.why}</p></div>
);
const Award = () => (
  <div className="how-pic mini-cert"><div className="logo"><Logo size={26} /></div>
    <small>কোর্স সম্পন্ন করার সনদ</small><b>তোমার নাম</b><p>{subjectOf(DEMO.subject).name} বিষয়ের ‘{DEMO.title}’ কোর্সের {bn(LIST.length)}টি পাঠ সম্পন্ন করেছে</p></div>
);

const STEPS = [
  { pic: Read, t: "পাঠ পড়ো", d: `${bn(Math.min(...TIMES))} থেকে ${bn(Math.max(...TIMES))} মিনিটের, প্রথমটা ফ্রি।` },
  { pic: Try, t: "নিজে করে দেখো", d: "ব্রাউজারের ল্যাবে, বা ঘরের জিনিস দিয়ে।" },
  { pic: Check, t: "কুইজে যাচাই করো", d: "ভুল হলে কেন ভুল, সেটাও লেখা থাকে।" },
  { pic: Award, t: "সনদ নাও", d: "সব পাঠ শেষ হলে নিজের নামে প্রিন্ট করো।" },
];

export function How() {
  return (
    <section className="sec howto">
      <SectionHead title="একটা কোর্স যেভাবে চলে" sub={`ছবিগুলো ‘${DEMO.title}’ কোর্স থেকে নেওয়া।`} />
      <ol role="list" className={`how-steps s-${DEMO.subject}`} data-scroll>{STEPS.map(({ pic: Pic, t, d }) => <li key={t}><div aria-hidden="true"><Pic /></div><h3>{t}</h3><p>{d}</p></li>)}</ol>
      <div className="how-start"><Link className="btn" href={`/courses/${FREE.slug}/`}>ফ্রি কোর্সটা দেখো<Icon name="arrow" /></Link>
        <p>‘{FREE.title}’ পুরোটাই ফ্রি। {bn(lessonsOf(FREE).length)}টি পাঠ, {minutes(totalMinutes(FREE))}, {levelOf(FREE.level).name}র জন্য।</p></div>
    </section>
  );
}
