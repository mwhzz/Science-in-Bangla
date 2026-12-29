import Link from "next/link";
import { CourseTabs } from "@/components/CourseCard";
import { HeroSearch } from "@/components/HeroSearch";
import { Icon } from "@/components/Icon";
import { LabPlayground } from "@/components/Labs";
import { SubjectCard } from "@/components/SubjectCard";
import { Tubes } from "@/components/Tubes";
import { Wonder } from "@/components/Wonder";
import { COURSES, LITE } from "@/content";
import { LEVELS, SUBJECTS } from "@/lib/site";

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
  { q: "অগ্রগতি কোথায় জমা থাকে?", a: "এখন তোমার এই ব্রাউজারেই। অন্য ফোন বা কম্পিউটারে গেলে সেটা দেখা যাবে না, আর ব্রাউজারের ডেটা মুছলে অগ্রগতিও মুছে যাবে।" },
];

export default function Home() {
  const counts = LEVELS.map((l) => COURSES.filter((c) => c.level === l.id).length);
  return (
    <>
      <section className="hero">
        <div className="say">
          <h1>প্রশ্ন করো, পরীক্ষা করো, বিজ্ঞান শেখো বাংলায়</h1>
          <p>প্লে থেকে অ্যাডভান্সড, প্রতিটি বয়সের জন্য আলাদা করে সাজানো গণিত, পদার্থবিজ্ঞান, রসায়ন ও জীববিজ্ঞান।</p>
          <HeroSearch />
        </div>
        <div className="pick"><p>তুমি কোন ক্লাসে পড়ো?</p><Tubes counts={counts} /></div>
      </section>

      <section className="block"><div className="block-head"><h2>চারটি বিষয়, অনেকগুলো শাখা</h2></div>
        <div className="grid">{SUBJECTS.map((s) => <SubjectCard key={s.id} subject={s} />)}</div>
      </section>

      <section className="block"><CourseTabs courses={LITE} /></section>

      <section className="block"><div className="block-head"><h2>আগে নিজে ভাবো, তারপর উত্তর দেখো</h2></div><Wonder /></section>

      <section className="block">
        <div className="block-head"><h2>পড়ার আগে হাতে করে দেখো</h2><Link className="link" href="/labs/">ল্যাবের পাতায় যাও<Icon name="arrow" /></Link></div>
        <LabPlayground />
      </section>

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
