import type { Metadata } from "next";
import { LessonView } from "@/components/Lesson";
import { COURSES, courseOf, lessonsOf, lite } from "@/content";

type P = { params: Promise<{ slug: string; no: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => COURSES.flatMap((c) => lessonsOf(c).map((l) => ({ slug: c.slug, no: String(l.no) })));
const find = async ({ params }: P) => { const { slug, no } = await params; const c = courseOf(slug)!; return { c, list: lessonsOf(c), i: +no - 1 }; };
export async function generateMetadata(p: P): Promise<Metadata> {
  const { c, list, i } = await find(p);
  return { title: `${list[i].title}, ${c.title}` };
}
export default async function Page(p: P) {
  const { c, list, i } = await find(p);
  return <LessonView key={list[i].id} course={lite(c)} lesson={list[i]} list={list.map(({ id, no, title, section, minutes, preview }) => ({ id, no, title, section, minutes, preview }))} />;
}
