import type { Metadata } from "next";
import { LabTexProvider } from "@/components/LabTex";
import { LessonView } from "@/components/Lesson";
import { labTex } from "@/lib/lab-tex";
import { prose, rich } from "@/lib/tex";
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
  // ফর্মুলা এখানেই HTML হয়ে যায়
  const l = list[i];
  const lesson = { ...l, body: l.body && prose(l.body), quiz: l.quiz?.map((q) => ({ ...q, q: rich(q.q), options: q.options.map(rich), why: rich(q.why) })) };
  const view = <LessonView key={list[i].id} course={lite(c)} lesson={lesson} list={list.map(({ id, no, title, section, minutes, preview }) => ({ id, no, title, section, minutes, preview }))} />;
  return l.lab ? <LabTexProvider value={labTex(l.lab)}>{view}</LabTexProvider> : view;
}
