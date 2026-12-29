import Link from "next/link";
import { CourseTabs } from "@/components/CourseCard";
import { Hero, type Slide } from "@/components/Hero";
import { Icon } from "@/components/Icon";
import { LabPlayground } from "@/components/Labs";
import { SubjectCard } from "@/components/SubjectCard";
import { Tubes } from "@/components/Tubes";
import { Wonder } from "@/components/Wonder";
import { COURSES, LITE } from "@/content";
import { bn } from "@/lib/format";
import { LABS, LEVELS, SITE, SUBJECTS, type SubjectId } from "@/lib/site";
import { rich } from "@/lib/tex";

// হোমের হিরো: প্রতি বিষয়ের প্রশ্ন, কথা, খোঁজার শর্টকাট, আর দৃশ্যের সঙ্গে মেলানো সূত্র (দৃশ্যগুলো lib/scenes.ts-এ)
const HERO: Record<SubjectId, Omit<Slide, "id" | "count">> = {
  math: { ask: ["ঘুরন্ত চাকা", "ঢেউ আঁকে কীভাবে?"], text: "আঙুলে গোনা থেকে ক্যালকুলাস। আগে কারণটা চোখে দেখো, তারপর অঙ্ক করো, সবটা বাংলায়।", tries: ["ভগ্নাংশ", "ত্রিকোণমিতি", "ক্যালকুলাস"], html: rich("$y = \\sin\\theta + \\dfrac{\\sin 3\\theta}{3} + \\dfrac{\\sin 5\\theta}{5}$"), note: "তিনটা চাকা একসঙ্গে ঘুরে এই ঢেউটা আঁকছে" },
  physics: { ask: ["গ্রহগুলো সূর্যে", "পড়ে যায় না কেন?"], text: "আলো, গতি, চুম্বক থেকে কোয়ান্টাম। প্রশ্ন করো, ল্যাবে মেপে দেখো, উত্তরটা নিজেই বের করো।", tries: ["চুম্বক", "আলো", "কোয়ান্টাম"], html: rich("$F = G\\,\\dfrac{m_1 m_2}{r^2}$"), note: "দূরত্ব অর্ধেক হলে টান হয় চার গুণ" },
  chemistry: { ask: ["যে পানি আগুন নেভায়,", "সেটা আগুনেই জন্মায়?"], text: "রং মেশানো থেকে জৈব যৌগ। কী দিয়ে কী তৈরি, আর মেশালে কী হয়, পরীক্ষা করে শেখো।", tries: ["অ্যাসিড", "পরমাণু", "রং"], html: rich("$\\ce{2H2 + O2 -> 2H2O}$"), note: "হাইড্রোজেন পুড়লে তৈরি হয় পানি" },
  biology: { ask: ["মাত্র চার অক্ষরে", "লেখা যায় একটা মানুষ?"], text: "বীজ থেকে গাছ, কোষ থেকে ডিএনএ। বেঁচে থাকা ব্যাপারটা কীভাবে চলে, একটু একটু করে দেখো।", tries: ["ডিএনএ", "কোষ", "বীজ"], html: rich("$\\mathrm{A} = \\mathrm{T} \\qquad \\mathrm{G} \\equiv \\mathrm{C}$"), note: "ডিএনএতে A বসে T-এর পাশে, G বসে C-এর পাশে" },
};
const SLIDES: Slide[] = SUBJECTS.map((s) => ({ id: s.id, count: COURSES.filter((c) => c.subject === s.id).length, ...HERO[s.id] }));
const HOW = [
  { icon: "book", t: "পড়ো বা দেখো", d: "ছোট ছোট পাঠ, একেকটা ৪ থেকে ১৮ মিনিটের। প্রতিটি কোর্সের প্রথম পাঠ সবার জন্য খোলা।" },
  { icon: "lab", t: "নিজে করে দেখো", d: "ব্রাউজারের ভেতরেই ল্যাব, আর ছোটদের জন্য ঘরের জিনিস দিয়ে পরীক্ষা।" },
  { icon: "quiz", t: "কুইজে যাচাই করো", d: "ভুল হলে শুধু ভুল বলা হয় না, কেন ভুল সেটাও লেখা থাকে।" },
  { icon: "award", t: "সনদ নাও", d: "সব পাঠ শেষ হলে নিজের নামে সনদ প্রিন্ট করা যায়।" },
];
const FAQ = [
  { q: "আমার বাচ্চা প্লে-তে পড়ে। ও কি একা শিখতে পারবে?", a: "প্লে ও নার্সারির পাঠগুলো আপনার পাশে বসে করার জন্য বানানো। প্রতিটা ৫ মিনিটের মতো, আর লাগে শুধু ঘরের জিনিস। বড় ক্লাসের পাঠ শিক্ষার্থী নিজেই করতে পারবে।" },
  { q: "কোন লেভেল থেকে শুরু করব?", a: "নিজের ক্লাস দিয়ে শুরু করো। প্রথম পাঠ খুব সহজ লাগলে এক ধাপ ওপরে যাও, কঠিন লাগলে এক ধাপ নিচে নামো। প্রতিটি কোর্সের প্রথম পাঠ ফ্রি, তাই যাচাই করতে খরচ নেই।" },
  { q: "কোর্স নিতে এখন টাকা লাগবে?", a: "না। পেমেন্ট এখনো চালু হয়নি, চেকআউটটা ডেমো। দাম দেখানো থাকলেও কোনো টাকা কাটা হয় না, আর কোর্স সঙ্গে সঙ্গে খুলে যায়।" },
  { q: "ফোনে চলবে? কিছু ইনস্টল করতে হবে?", a: "চলবে, আর কিছুই ইনস্টল করতে হবে না। ফোন, ট্যাব বা কম্পিউটারের ব্রাউজারেই সব পাঠ, ল্যাব আর কুইজ খোলে।" },
  { q: "কুইজে খারাপ করলে কী হবে?", a: "কিছুই আটকে থাকবে না। যতবার খুশি আবার দেওয়া যায়, আর সবচেয়ে ভালো স্কোরটাই জমা থাকে। পাস করতে লাগে ৬০%।" },
  { q: "অগ্রগতি কোথায় জমা থাকে?", a: "এখন তোমার এই ব্রাউজারেই। অন্য ফোন বা কম্পিউটারে গেলে সেটা দেখা যাবে না, আর ব্রাউজারের ডেটা মুছলে অগ্রগতিও মুছে যাবে।" },
];

export default function Home() {
  const counts = LEVELS.map((l) => COURSES.filter((c) => c.level === l.id).length);
  return (
    <>
      <h1 className="sr">{SITE.name}: প্রশ্ন করো, পরীক্ষা করো, বিজ্ঞান শেখো বাংলায়</h1>
      <Hero slides={SLIDES} />

      <Tubes counts={counts} />

      <section className="block">
        <div className="block-head"><h2>ল্যাবে ঢোকো, নিজের হাতে চালাও</h2><Link className="link" href="/labs/">সব {bn(LABS.length)}টি ল্যাব দেখো<Icon name="arrow" /></Link></div>
        <LabPlayground />
      </section>

      <section className="block"><div className="block-head"><h2>চারটি বিষয়, অনেকগুলো শাখা</h2></div>
        <div className="grid">{SUBJECTS.map((s) => <SubjectCard key={s.id} subject={s} />)}</div>
      </section>

      <section className="block"><CourseTabs courses={LITE} /></section>

      <section className="block"><div className="block-head"><h2>আগে নিজে ভাবো, তারপর উত্তর দেখো</h2></div><Wonder /></section>

      <section className="block grid">
        <div className="card c5"><h2 style={{ marginBottom: 14 }}>একটা কোর্স যেভাবে চলে</h2>
          <ul className="how">{HOW.map((h) => <li key={h.t}><span className="round"><Icon name={h.icon} /></span><div><b>{h.t}</b><p className="mute">{h.d}</p></div></li>)}</ul>
        </div>
        <div className="card c7 faq"><h2 style={{ marginBottom: 8 }}>যা জানতে চাইতে পারো</h2>
          {FAQ.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}<Icon name="down" /></summary><p>{f.a}</p></details>)}
        </div>
      </section>
    </>
  );
}
