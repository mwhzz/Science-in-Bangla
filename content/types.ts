import type { LabId, LevelId, SubjectId } from "@/lib/site";

export type Question = { q: string; options: string[]; answer: number; why: string };
export type Lesson = {
  title: string;
  minutes: number;
  /** YouTube লিংক বা .mp4 ঠিকানা দিলে পাঠের ওপরে ভিডিও দেখাবে */
  video?: string;
  /** অনুচ্ছেদ আলাদা করতে ফাঁকা লাইন, মোটা লেখায় **এভাবে**, তালিকায় "- " */
  body?: string;
  lab?: LabId;
  quiz?: Question[];
  /** কেনার আগেই দেখা যাবে */
  preview?: boolean;
};
export type Section = { title: string; lessons: Lesson[] };
export type Course = {
  slug: string;
  title: string;
  subtitle: string;
  about: string;
  subject: SubjectId;
  topic: string;
  level: LevelId;
  art: string;
  price: number;
  outcomes: string[];
  needs: string;
  sections: Section[];
};
