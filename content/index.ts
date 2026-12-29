import type { Course, Lesson } from "./types";
import { math } from "./math";
import { physics } from "./physics";
import { chemistry } from "./chemistry";
import { biology } from "./biology";
import { LEVELS } from "@/lib/site";

export type { Course, Lesson, Question, Section } from "./types";

const rank = (c: Course) => LEVELS.findIndex((l) => l.id === c.level);
export const COURSES: Course[] = [...math, ...physics, ...chemistry, ...biology].sort((a, b) => rank(a) - rank(b));

export type FlatLesson = Lesson & { id: string; no: number; section: string };
/** পাঠের আইডি: "<কোর্স>/<ক্রমিক>" */
export const lessonsOf = (c: Course): FlatLesson[] => {
  let no = 0;
  return c.sections.flatMap((s) => s.lessons.map((l) => ({ ...l, no: ++no, id: `${c.slug}/${no}`, section: s.title })));
};
export const courseOf = (slug: string) => COURSES.find((c) => c.slug === slug);
export const totalMinutes = (c: Course) => lessonsOf(c).reduce((a, l) => a + l.minutes, 0);
export const lessonCount = (list: Course[]) => list.reduce((a, c) => a + lessonsOf(c).length, 0);

/** হোমপেজের মতো ক্লায়েন্ট কম্পোনেন্টে পুরো পাঠ না পাঠিয়ে শুধু এটুকু পাঠাই */
export type CourseLite = Pick<Course, "slug" | "title" | "subtitle" | "subject" | "topic" | "level" | "art" | "price"> & {
  lessons: number; minutes: number; hasLab: boolean;
};
export const lite = (c: Course): CourseLite => ({
  slug: c.slug, title: c.title, subtitle: c.subtitle, subject: c.subject, topic: c.topic, level: c.level, art: c.art, price: c.price,
  lessons: lessonsOf(c).length, minutes: totalMinutes(c), hasLab: lessonsOf(c).some((l) => l.lab),
});
export const LITE = COURSES.map(lite);
