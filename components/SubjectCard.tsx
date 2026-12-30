import { NearLink as Link } from "./NearLink";
import { COURSES } from "@/content";
import { bn } from "@/lib/format";
import { LABS, type Subject } from "@/lib/site";
import { Icon } from "./Icon";
import { MorphLink } from "./Morph";
import { SceneCanvas } from "./SceneCanvas";

/** brief: হোমের ছোট রূপ, কয়েকটা শাখা আর ‘সব শাখা’। না দিলে সব শাখা দেখায় */
export function SubjectCard({ subject, brief = false }: { subject: Subject; brief?: boolean }) {
  const { id, name, topics } = subject, href = `/subjects/${id}/`;
  const courses = COURSES.filter((c) => c.subject === id).length, labs = LABS.filter((l) => l.subject === id).length;
  return (
    <article className={`card subject s-${id}`} data-brief={brief || undefined}>
      <MorphLink name={`subject-${id}`} href={href} className="glow">
        <span className={`hero-bg bg-${id}`} data-now />
        <SceneCanvas scene={id} calm />
        <span className="hero-art" />
        <h3>{name}</h3>
        <span className="n"><span>{bn(courses)}টি কোর্স,</span> <span>{bn(labs)}টি ল্যাব</span></span>
        <i className="go"><Icon name="arrow" /></i>
      </MorphLink>
      <div className="in">
        {!brief && <p>{subject.blurb}</p>}
        <ul className="topics" aria-label={`${name}: শাখা`}>
          {(brief ? topics.slice(0, 5) : topics).map((t) => <li key={t.id}><Link href={`${href}#${t.id}`}>{t.name}</Link></li>)}
          {brief && <li className="all"><Link href={href}><span className="sr">{name}: </span>সব {bn(topics.length)}টি শাখা<Icon name="arrow" /></Link></li>}
        </ul>
      </div>
    </article>
  );
}
