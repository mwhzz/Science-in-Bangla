import { Continue } from "@/components/home/Continue";
import { Faq } from "@/components/home/Faq";
import { HomeCourses } from "@/components/home/HomeCourses";
import { HomeLab } from "@/components/home/HomeLab";
import { How } from "@/components/home/How";
import { Levels } from "@/components/home/Levels";
import { Settle } from "@/components/home/Settle";
import { Subjects } from "@/components/home/Subjects";
import { Wonder } from "@/components/home/Wonder";
import { Hero, type Slide } from "@/components/Hero";
import { COURSES, LITE } from "@/content";
import { LEVELS, SITE, SUBJECTS, type SubjectId } from "@/lib/site";
import { rich } from "@/lib/tex";

// হোমের হিরো: প্রতি বিষয়ের প্রশ্ন, কথা, খোঁজার শর্টকাট, আর দৃশ্যের সঙ্গে মেলানো সূত্র (দৃশ্যগুলো lib/scenes.ts-এ)
const HERO: Record<SubjectId, Omit<Slide, "id" | "count">> = {
  math: { ask: ["ঘুরন্ত চাকা", "ঢেউ আঁকে কীভাবে?"], text: "আঙুলে গোনা থেকে ক্যালকুলাস। আগে কারণটা চোখে দেখো, তারপর অঙ্ক করো।", tries: ["ভগ্নাংশ", "ত্রিকোণমিতি", "ক্যালকুলাস"], html: rich("$y = \\sin\\theta + \\dfrac{\\sin 3\\theta}{3} + \\dfrac{\\sin 5\\theta}{5}$"), note: "তিনটা চাকা একসঙ্গে ঘুরে এই ঢেউটা আঁকছে" },
  physics: { ask: ["গ্রহগুলো সূর্যে", "পড়ে যায় না কেন?"], text: "আলো, গতি, চুম্বক থেকে কোয়ান্টাম। প্রশ্ন করো, ল্যাবে মেপে দেখো, উত্তরটা নিজেই বের করো।", tries: ["চুম্বক", "আলো", "কোয়ান্টাম"], html: rich("$F = G\\,\\dfrac{m_1 m_2}{r^2}$"), note: "দূরত্ব অর্ধেক হলে টান হয় চার গুণ" },
  chemistry: { ask: ["যে পানি আগুন নেভায়,", "সেটা আগুনেই জন্মায়?"], text: "রং মেশানো থেকে জৈব যৌগ। কী দিয়ে কী তৈরি, আর মেশালে কী হয়, পরীক্ষা করে শেখো।", tries: ["অ্যাসিড", "পরমাণু", "রং"], html: rich("$\\ce{2H2 + O2 -> 2H2O}$"), note: "হাইড্রোজেন পুড়লে তৈরি হয় পানি" },
  biology: { ask: ["মাত্র চার অক্ষরে", "লেখা যায় একটা মানুষ?"], text: "বীজ থেকে গাছ, কোষ থেকে ডিএনএ। বেঁচে থাকা কীভাবে চলে, একটু একটু করে দেখো।", tries: ["ডিএনএ", "কোষ", "বীজ"], html: rich("$\\mathrm{A} = \\mathrm{T} \\qquad \\mathrm{G} \\equiv \\mathrm{C}$"), note: "ডিএনএতে A বসে T-এর পাশে, G বসে C-এর পাশে" },
};
const SLIDES: Slide[] = SUBJECTS.map((s) => ({ id: s.id, count: COURSES.filter((c) => c.subject === s.id).length, ...HERO[s.id] }));
export default function Home() {
  const counts = LEVELS.map((l) => COURSES.filter((c) => c.level === l.id).length);
  return (
    <>
      <h1 className="sr">{SITE.name}: প্রশ্ন করো, পরীক্ষা করো, বিজ্ঞান শেখো বাংলায়</h1>
      <Hero slides={SLIDES} />
      <Continue courses={LITE} />
      <Levels counts={counts} />
      <HomeLab />
      <Subjects />
      <HomeCourses courses={LITE} />
      <Wonder />
      <How />
      <Faq />
      <Settle />
    </>
  );
}
