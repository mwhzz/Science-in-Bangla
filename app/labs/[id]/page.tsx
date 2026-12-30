import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { LabCards } from "@/components/LabCards";
import { LabPicker } from "@/components/LabPicker";
import { Lab } from "@/components/Labs";
import { LabTexProvider } from "@/components/LabTex";
import { Morph } from "@/components/Morph";
import { COURSES, lessonsOf } from "@/content";
import { labTex } from "@/lib/lab-tex";
import { LAB_GROUPS, LAB_ORDER, labOf } from "@/lib/labs/list";
import { classOf, LABS, type LabId } from "@/lib/site";

type P = { params: Promise<{ id: LabId }> };
export const dynamicParams = false;
export const generateStaticParams = () => LABS.map((l) => ({ id: l.id }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const l = labOf((await params).id)!;
  return { title: `${l.name} ল্যাব`, description: l.blurb };
}

export default async function Page({ params }: P) {
  const { id } = await params, lab = labOf(id)!, at = LAB_ORDER.indexOf(id), n = LAB_ORDER.length;
  const prev = labOf(LAB_ORDER[(at + n - 1) % n])!, next = labOf(LAB_ORDER[(at + 1) % n])!;
  // একই দলের পরের ল্যাবগুলো আগে, কম পড়লে একই বিষয়ের অন্যগুলো, তারপর বাকিরা
  const group = LAB_GROUPS.find((g) => g.ids.includes(id))!, i = group.ids.indexOf(id), after = [...LAB_ORDER.slice(at + 1), ...LAB_ORDER.slice(0, at)];
  const more = [...new Set([...group.ids.slice(i + 1), ...group.ids.slice(0, i), ...after.filter((x) => labOf(x)!.subject === lab.subject), ...after])].slice(0, 3);
  const course = COURSES.find((c) => lessonsOf(c).some((l) => l.lab === id)), lesson = course && lessonsOf(course).find((l) => l.lab === id)!, free = lesson && (lesson.preview || course.price === 0);
  return (
    <div className={`labview s-${lab.subject}`}>
      <div className="labbar">
        <Link className="round" href={`/labs/#${id}`} aria-label="সব ল্যাবে ফিরে যাও"><Icon name="back" /></Link>
        <div className="labname"><h1>{lab.name}</h1><p>{lab.blurb}</p></div>
        <LabPicker id={id} />
        <div className="steps2"><Link className="round" href={`/labs/${prev.id}/`} aria-label={`আগের ল্যাব: ${prev.name}`} title={prev.name}><Icon name="left" /></Link><Link className="round" href={`/labs/${next.id}/`} aria-label={`পরের ল্যাব: ${next.name}`} title={next.name}><Icon name="right" /></Link></div>
      </div>
      <Morph name={`lab-${id}`}><LabTexProvider value={labTex(id)}><Lab key={id} id={id} /></LabTexProvider></Morph>
      {lesson && <Link className="card labwhy" href={free ? `/learn/${course.slug}/${lesson.no}/` : `/courses/${course.slug}/`}>
        <span className="round"><Icon name="book" /></span>
        <span className="t"><b>কেন এমন হয়, জানতে চাও?</b><span className="mute">“{lesson.title}” পাঠে বুঝিয়ে বলা আছে। কোর্স: {course.title}, {classOf(course.level)}</span></span>
        <span className="link">{free ? "ফ্রি পাঠটা পড়ো" : "কোর্সটা দেখো"}<Icon name="arrow" /></span>
      </Link>}
      <section className="block"><div className="block-head"><h2>এরপর চালাও</h2><Link className="link" href="/labs/">সব ল্যাব দেখো<Icon name="arrow" /></Link></div><LabCards ids={more} /></section>
    </div>
  );
}
