// সাইটের নাম, লেভেল, বিষয় ও শাখা: সব এখানে। এখানে বদলালেই পুরো সাইটে বদলে যাবে।

export const SITE = {
  name: "বাংলায় বিজ্ঞান",
  description:
    "প্লে থেকে অ্যাডভান্সড পর্যন্ত বাংলায় গণিত, পদার্থবিজ্ঞান, রসায়ন ও জীববিজ্ঞান শেখার অনলাইন স্কুল।",
};

export const LEVELS = [
  { id: "play", name: "প্লে ও নার্সারি", short: "প্লে", age: "৩–৫ বছর" },
  { id: "early", name: "কেজি – ২য় শ্রেণি", short: "কেজি–২", age: "৫–৮ বছর" },
  { id: "primary", name: "৩য় – ৫ম শ্রেণি", short: "৩–৫", age: "৮–১১ বছর" },
  { id: "middle", name: "৬ষ্ঠ – ৮ম শ্রেণি", short: "৬–৮", age: "১১–১৪ বছর" },
  { id: "ssc", name: "৯ম – ১০ম (SSC)", short: "SSC", age: "১৪–১৬ বছর" },
  { id: "hsc", name: "একাদশ – দ্বাদশ (HSC)", short: "HSC", age: "১৬–১৮ বছর" },
  { id: "advanced", name: "অ্যাডভান্সড", short: "উচ্চতর", age: "১৮+ ও অলিম্পিয়াড" },
] as const;
export type LevelId = (typeof LEVELS)[number]["id"];
export const levelOf = (id: string) => LEVELS.find((l) => l.id === id) ?? LEVELS[0];

/** ‘৩–৫’ একা লিখলে বয়স মনে হতে পারে, তাই সঙ্গে ‘ক্লাস’ বসে */
export const classOf = (id: string) => { const s = levelOf(id).short; return /^[০-৯]/.test(s) ? `ক্লাস ${s}` : s; };

export type Topic = { id: string; name: string; blurb: string };
export type SubjectId = "math" | "physics" | "chemistry" | "biology";
export type Subject = { id: SubjectId; name: string; en: string; blurb: string; topics: Topic[] };

export const SUBJECTS: Subject[] = [
  {
    id: "math", name: "গণিত", en: "Mathematics",
    blurb: "আঙুলে গোনা থেকে ক্যালকুলাস। উত্তর মেলানোর আগে কারণটা বোঝা।",
    topics: [
      { id: "numbers", name: "সংখ্যা ও গণনা", blurb: "গোনা, স্থানীয় মান, যোগ-বিয়োগ" },
      { id: "fractions", name: "ভগ্নাংশ ও দশমিক", blurb: "ভাগ করা, তুলনা, শতকরা" },
      { id: "algebra", name: "বীজগণিত", blurb: "চলক, সমীকরণ, সূত্র" },
      { id: "geometry", name: "জ্যামিতি", blurb: "রেখা, কোণ, ক্ষেত্রফল" },
      { id: "trigonometry", name: "ত্রিকোণমিতি", blurb: "সাইন, কোসাইন, উচ্চতা মাপা" },
      { id: "statistics", name: "পরিসংখ্যান ও সম্ভাবনা", blurb: "গড়, লেখচিত্র, সম্ভাবনা" },
      { id: "calculus", name: "ক্যালকুলাস", blurb: "লিমিট, অন্তরীকরণ, যোগজীকরণ" },
      { id: "olympiad", name: "ম্যাথ অলিম্পিয়াড", blurb: "সংখ্যাতত্ত্ব, কম্বিনেটরিক্স" },
    ],
  },
  {
    id: "physics", name: "পদার্থবিজ্ঞান", en: "Physics",
    blurb: "বল কেন গড়ায়, আলো কেন বাঁকে। চারপাশের ঘটনার নিয়ম খোঁজা।",
    topics: [
      { id: "light", name: "আলো ও ছায়া", blurb: "প্রতিফলন, প্রতিসরণ, লেন্স" },
      { id: "motion", name: "গতি ও বল", blurb: "বেগ, ত্বরণ, নিউটনের সূত্র" },
      { id: "energy", name: "কাজ, শক্তি ও ক্ষমতা", blurb: "শক্তির রূপান্তর ও সংরক্ষণ" },
      { id: "electricity", name: "বিদ্যুৎ ও চুম্বক", blurb: "বর্তনী, রোধ, চৌম্বক ক্ষেত্র" },
      { id: "waves", name: "তরঙ্গ ও শব্দ", blurb: "কম্পাঙ্ক, প্রতিধ্বনি" },
      { id: "heat", name: "তাপ ও তাপগতিবিদ্যা", blurb: "তাপমাত্রা, পরিবহন, এনট্রপি" },
      { id: "space", name: "মহাকাশ", blurb: "সৌরজগৎ, নক্ষত্র, গ্যালাক্সি" },
      { id: "modern", name: "আধুনিক পদার্থবিজ্ঞান", blurb: "কোয়ান্টাম, আপেক্ষিকতা" },
    ],
  },
  {
    id: "chemistry", name: "রসায়ন", en: "Chemistry",
    blurb: "রান্নাঘর থেকে ল্যাব। কী দিয়ে কী তৈরি, আর মেশালে কী হয়।",
    topics: [
      { id: "matter", name: "পদার্থ ও মিশ্রণ", blurb: "কঠিন, তরল, বায়বীয়, দ্রবণ" },
      { id: "atom", name: "পরমাণুর গঠন", blurb: "প্রোটন, নিউট্রন, ইলেকট্রন" },
      { id: "periodic", name: "পর্যায় সারণি", blurb: "মৌলের পরিবার ও ধর্ম" },
      { id: "bonding", name: "রাসায়নিক বন্ধন", blurb: "আয়নিক, সমযোজী, ধাতব" },
      { id: "acidbase", name: "অ্যাসিড, ক্ষার ও লবণ", blurb: "pH, নির্দেশক, প্রশমন" },
      { id: "reactions", name: "বিক্রিয়া ও মোল", blurb: "সমতাকরণ, মোলের হিসাব" },
      { id: "organic", name: "জৈব রসায়ন", blurb: "হাইড্রোকার্বন, কার্যকরী মূলক" },
    ],
  },
  {
    id: "biology", name: "জীববিজ্ঞান", en: "Biology",
    blurb: "বীজ, কোষ, হৃৎপিণ্ড, ডিএনএ। বেঁচে থাকা ব্যাপারটা কীভাবে চলে।",
    topics: [
      { id: "plants", name: "উদ্ভিদজগৎ", blurb: "বীজ, পাতা, সালোকসংশ্লেষণ" },
      { id: "animals", name: "প্রাণিজগৎ", blurb: "শ্রেণিবিন্যাস, অভ্যাস, বাসস্থান" },
      { id: "body", name: "মানবদেহ", blurb: "হৃৎপিণ্ড, ফুসফুস, হাড়" },
      { id: "cell", name: "কোষ", blurb: "অঙ্গাণু, কোষ বিভাজন" },
      { id: "genetics", name: "জিনতত্ত্ব", blurb: "ডিএনএ, বংশগতি" },
      { id: "microbes", name: "অণুজীব", blurb: "ব্যাকটেরিয়া, ভাইরাস, টিকা" },
      { id: "ecology", name: "পরিবেশ ও বাস্তুতন্ত্র", blurb: "খাদ্যশৃঙ্খল, জীববৈচিত্র্য" },
    ],
  },
];
export const subjectOf = (id: string) => SUBJECTS.find((s) => s.id === id) ?? SUBJECTS[0];
export const topicOf = (subject: string, topic: string) =>
  subjectOf(subject).topics.find((t) => t.id === topic) ?? subjectOf(subject).topics[0];

export const LABS = [
  { id: "ph", subject: "chemistry" as SubjectId, name: "অ্যাসিড না ক্ষার?", blurb: "ঘরের জিনিস ইন্ডিকেটরে মেশাও, রং দেখে pH বোঝো।" },
  { id: "pendulum", subject: "physics" as SubjectId, name: "দোলক", blurb: "সুতার দৈর্ঘ্য আর অভিকর্ষ বদলে দোলনকাল দেখো।" },
  { id: "fraction", subject: "math" as SubjectId, name: "ভগ্নাংশের পিৎজা", blurb: "পিৎজা কাটো, টুকরো নাও, ভগ্নাংশ নিজে বানাও।" },
  { id: "genes", subject: "biology" as SubjectId, name: "মটরশুঁটির জিন", blurb: "দুটি গাছের জিন বেছে দেখো, সন্তান লম্বা না খাটো।" },
  { id: "atom", subject: "chemistry" as SubjectId, name: "পরমাণু বানাও", blurb: "প্রোটন, নিউট্রন, ইলেকট্রন বসিয়ে মৌল তৈরি করো।" },
  { id: "cannon", subject: "physics" as SubjectId, name: "কামানের নিশানা", blurb: "কোণ আর বেগ বেছে গোলা ছোড়ো, লক্ষ্যে লাগাও।" },
  { id: "wheel", subject: "math" as SubjectId, name: "সাইনের চাকা", blurb: "চাকা ঘোরাও, sin আর cos নিজেই ঢেউ হয়ে যাবে।" },
  { id: "rocket", subject: "math" as SubjectId, name: "রকেটের ক্যালকুলাস", blurb: "বেগ বদলাচ্ছে। রকেট তাহলে কত দূর গেল?" },
  { id: "forest", subject: "biology" as SubjectId, name: "বাঘ আর হরিণ", blurb: "বাঘ, হরিণ, ঘাস। একজনকে সরাও, দেখো পুরো বনের কী হয়।" },
] as const;
export type LabId = (typeof LABS)[number]["id"];

export const QUIZ_PASS = 60;
