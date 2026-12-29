import { SUBJECTS } from "@/lib/site";
import { SectionHead } from "../SectionHead";
import { SubjectCard } from "../SubjectCard";

export function Subjects() {
  return (
    <section className="sec subj"><SectionHead title="চারটি বিষয়, অনেকগুলো শাখা" />
      <div className="grid">{SUBJECTS.map((s) => <SubjectCard key={s.id} subject={s} brief />)}</div>
    </section>
  );
}
