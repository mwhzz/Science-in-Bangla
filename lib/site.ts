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
      { id: "geometry", name: "জ্যামিতি", blurb: "রেখা, কোণ, ক্ষেত্রফল, স্থানাঙ্ক" },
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

/** branch: কোন শাখার ল্যাব */
export const LABS = [
  { id: "ph", subject: "chemistry" as SubjectId, branch: "অ্যাসিড ও ক্ষার", name: "অ্যাসিড না ক্ষার?", blurb: "ঘরের জিনিস ইন্ডিকেটরে মেশাও, রং দেখে pH বোঝো।" },
  { id: "atom", subject: "chemistry" as SubjectId, branch: "পরমাণু", name: "পরমাণু বানাও", blurb: "প্রোটন, নিউট্রন, ইলেকট্রন বসিয়ে মৌল তৈরি করো।" },
  { id: "pendulum", subject: "physics" as SubjectId, branch: "দোলন", name: "দোলক", blurb: "সুতার দৈর্ঘ্য আর অভিকর্ষ বদলে দোলনকাল দেখো।" },
  { id: "shake", subject: "physics" as SubjectId, branch: "কম্পন", name: "সেতু দোলে কেন?", blurb: "ট্যাংক দোলাও, মাটি কাঁপিয়ে ভবন নাড়াও, ঠিক জায়গায় ড্যাম্পার বসিয়ে সেতু থামাও।" },
  { id: "cannon", subject: "physics" as SubjectId, branch: "গতি", name: "কামানের নিশানা", blurb: "কোণ আর বেগ বেছে গোলা ছোড়ো, লক্ষ্যে লাগাও।" },
  { id: "motion", subject: "physics" as SubjectId, branch: "গতিবিদ্যা", name: "গতির গ্রাফ", blurb: "গাড়ি টেনে গ্রাফ মেলাও, ত্বরণ দাও। গরুর আগে ব্রেক কষতে পারবে?" },
  { id: "force", subject: "physics" as SubjectId, branch: "বল ও ভরবেগ", name: "ঠেলা আর ধাক্কা", blurb: "বাক্স ঠেলো, গাড়ি ঠোকাও। ৩ মিটার থেকে ফেলে ডিম বাঁচাতে পারবে?" },
  { id: "stress", subject: "physics" as SubjectId, branch: "উপাদান", name: "কতটা টানলে ছেঁড়ে?", blurb: "তারে ওজন ঝোলাও, প্লেনের ডানা বাঁকাও, দেখো জানালার কোন পাশে টান জমে।" },
  { id: "flight", subject: "physics" as SubjectId, branch: "উড়ান", name: "প্লেন ওড়ে কেন?", blurb: "ডানা ঘুরিয়ে বাতাস দেখো, রানওয়ে থেকে ওড়াও, তারপর ইঞ্জিন বন্ধ করো।" },
  { id: "air", subject: "physics" as SubjectId, branch: "অ্যারোডাইনামিকস", name: "বল বাঁকে কেন?", blurb: "আকার বদলে বাতাসের বাধা দেখো, প্যারাস্যুটে নামো, বাঁকানো ফ্রি কিক মারো।" },
  { id: "fluid", subject: "physics" as SubjectId, branch: "প্রবাহী", name: "পানির চাপ", blurb: "গভীরে নেমে বেলুন চাপো, এক হাতে গাড়ি তোলো, সরু নলে পানি ছোটাও।" },
  { id: "light", subject: "physics" as SubjectId, branch: "আলো", name: "আলো বাঁকাও", blurb: "লেজার ঘুরিয়ে দেখো, কখন আলো হীরার ভেতরেই আটকে যায়।" },
  { id: "lens", subject: "physics" as SubjectId, branch: "আলোকযন্ত্র", name: "লেন্সের খেলা", blurb: "মোমবাতি সরিয়ে ছবি বড় করো, দুরবিনে শনির বলয় দেখো, চাঁদে লেজার ফেলো।" },
  { id: "doppler", subject: "physics" as SubjectId, branch: "তরঙ্গ", name: "অ্যাম্বুলেন্সের সুর", blurb: "কাছে এলে সুর চড়া, দূরে গেলে নিচু। কানে শোনো, তারপর শব্দকেই হারাও।" },
  { id: "gas", subject: "physics" as SubjectId, branch: "তাপ", name: "গ্যাসের বাক্স", blurb: "গরম করো বা চাপ দাও। অণুর ধাক্কা থেকেই চাপের সূত্র বেরিয়ে আসে।" },
  { id: "heat", subject: "physics" as SubjectId, branch: "তাপগতিবিদ্যা", name: "তাপ কোথায় যায়?", blurb: "গরম-ঠান্ডা মেশাও, কণা এলোমেলো হতে দেখো, তাপ দিয়ে ইঞ্জিন চালাও।" },
  { id: "thrust", subject: "physics" as SubjectId, branch: "প্রপালশন", name: "রকেট ঠেলে কে?", blurb: "মহাশূন্যে ব্যাগ ছুড়ে জাহাজে ফেরো, তারপর রকেট তোলো কক্ষপথে।" },
  { id: "plasma", subject: "physics" as SubjectId, branch: "প্লাজমা", name: "প্লাজমা ইঞ্জিন", blurb: "গরমে গ্যাস ভেঙে প্লাজমা বানাও, বিদ্যুতে আয়ন ছোড়ো, রকেটকে দৌড়ে হারাও।" },
  { id: "magnet", subject: "physics" as SubjectId, branch: "চুম্বক", name: "চুম্বকে বিদ্যুৎ", blurb: "কয়েলের ভেতর চুম্বক নাড়াও, বাতি জ্বলে। থামলেই নিভে যায়।" },
  { id: "radio", subject: "physics" as SubjectId, branch: "তড়িৎচৌম্বক", name: "রেডিও কীভাবে যায়?", blurb: "চার্জ টেনে জোর মাপো, চুম্বকে ইলেকট্রন ঘোরাও, তারপর ৩০০ কিমি দূরের প্লেনে কথা পাঠাও।" },
  { id: "clock", subject: "physics" as SubjectId, branch: "আপেক্ষিকতা", name: "সময় ধীর হয়", blurb: "রকেট যত জোরে চলে, তার ঘড়ি তত ধীর। ফিরে এসে দেখে, যমজ বুড়ো।" },
  { id: "gravity", subject: "physics" as SubjectId, branch: "মহাকর্ষ", name: "আলোও বাঁকে", blurb: "কৃষ্ণগহ্বরের পাশ দিয়ে আলো ছোড়ো, GPS ঘড়ি মেলাও, পৃথিবীকে চেপে ছোট করো।" },
  { id: "quanta", subject: "physics" as SubjectId, branch: "কোয়ান্টাম", name: "কণা না ঢেউ?", blurb: "একটা একটা ইলেকট্রন ছুড়ে ডোরা বানাও, দানা ছোট করে আলোর রং বদলাও।" },
  { id: "fraction", subject: "math" as SubjectId, branch: "ভগ্নাংশ", name: "ভগ্নাংশের পিৎজা", blurb: "পিৎজা কাটো, টুকরো নাও, ভগ্নাংশ নিজে বানাও।" },
  { id: "scale", subject: "math" as SubjectId, branch: "বীজগণিত", name: "দাঁড়িপাল্লায় x", blurb: "দুপাশে একই কাজ করো, পাল্লা সমান রেখে x বের করো।" },
  { id: "coord", subject: "math" as SubjectId, branch: "স্থানাঙ্ক জ্যামিতি", name: "নৌকা কোথায়?", blurb: "ডানে কত, ওপরে কত: দুটো সংখ্যায় যেকোনো জায়গা চেনাও।" },
  { id: "wheel", subject: "math" as SubjectId, branch: "ত্রিকোণমিতি", name: "সাইনের চাকা", blurb: "চাকা ঘোরাও, sin আর cos নিজেই ঢেউ হয়ে যাবে।" },
  { id: "galton", subject: "math" as SubjectId, branch: "সম্ভাবনা", name: "বলের পাহাড়", blurb: "একটা বল কোথায় যাবে কেউ জানে না। হাজারটা বল কিন্তু জানে।" },
  { id: "rocket", subject: "math" as SubjectId, branch: "ক্যালকুলাস", name: "রকেটের ক্যালকুলাস", blurb: "বেগ বদলাচ্ছে। রকেট তাহলে কত দূর গেল?" },
  { id: "partial", subject: "math" as SubjectId, branch: "আংশিক অন্তরজ", name: "পাহাড়ের ঢাল", blurb: "একটা দিক আটকে রেখে দেখো, অন্য দিকে পাহাড় কতটা খাড়া।" },
  { id: "box", subject: "math" as SubjectId, branch: "অপটিমাইজেশন", name: "সবচেয়ে বড় বাক্স", blurb: "কাগজের কোণা কতটা কাটলে বাক্সে সবচেয়ে বেশি ধরে?" },
  { id: "tea", subject: "math" as SubjectId, branch: "অন্তরক সমীকরণ", name: "চায়ের কাপ", blurb: "গরম চা কত দ্রুত ঠান্ডা হয়, আর কেন ধীরে হয়ে আসে?" },
  { id: "matrix", subject: "math" as SubjectId, branch: "লিনিয়ার অ্যালজেব্রা", name: "ম্যাট্রিক্সের জাদু", blurb: "চারটা সংখ্যা দিয়ে ছবি ঘোরাও, বাঁকাও, উল্টাও।" },
  { id: "newton", subject: "math" as SubjectId, branch: "নিউমেরিক্যাল", name: "আন্দাজ থেকে √২", blurb: "ভুল আন্দাজ থেকে শুরু, কয়েক ধাপেই প্রায় নিখুঁত।" },
  { id: "fourier", subject: "math" as SubjectId, branch: "ফুরিয়ার বিশ্লেষণ", name: "ঢেউয়ের রেসিপি", blurb: "সরল ঢেউ জোড়া দিয়ে চৌকো ঢেউ বানাও, আবার ভেঙে দেখো। কানেও শোনো।" },
  { id: "signal", subject: "math" as SubjectId, branch: "সিগন্যাল প্রসেসিং", name: "শব্দ থেকে সংখ্যা", blurb: "ঢেউ মেপে সংখ্যা বানাও, গোলমাল মুছে দাও। কম মাপলে ধরা পড়ে নকল ঢেউ।" },
  { id: "satellite", subject: "math" as SubjectId, branch: "কন্ট্রোল থিওরি", name: "স্যাটেলাইট সামলাও", blurb: "ধাক্কায় ঘুরে গেলে স্যাটেলাইট কীভাবে আবার স্থির হয়?" },
  { id: "genes", subject: "biology" as SubjectId, branch: "বংশগতি", name: "মটরশুঁটির জিন", blurb: "দুটি গাছের জিন বেছে দেখো, সন্তান লম্বা না খাটো।" },
  { id: "forest", subject: "biology" as SubjectId, branch: "বাস্তুতন্ত্র", name: "বাঘ আর হরিণ", blurb: "বাঘ, হরিণ, ঘাস। একজনকে সরাও, দেখো পুরো বনের কী হয়।" },
] as const;
export type LabId = (typeof LABS)[number]["id"];

export const QUIZ_PASS = 60;
