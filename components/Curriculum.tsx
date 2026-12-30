"use client";
import { NearLink as Link } from "./NearLink";
import type { FlatLesson } from "@/content";
import { bn, minutes } from "@/lib/format";
import { useStore } from "@/lib/store";
import { Icon } from "./Icon";

export type Step = Pick<FlatLesson, "id" | "no" | "title" | "section" | "minutes" | "preview"> & { kind: "quiz" | "lab" | "play" | "book" };
const KIND = { quiz: "কুইজ", lab: "ল্যাব", play: "ভিডিও", book: "পড়া" };

/** পাঠের তালিকা, একটা পথের মতো: শেষ, খোলা আর তালাবদ্ধ পাঠ আলাদা দেখায় */
export function Curriculum({ slug, steps }: { slug: string; steps: Step[] }) {
  const s = useStore();
  const mine = !!s.enrolled[slug];
  const sections = [...new Set(steps.map((x) => x.section))];
  return (
    <div className="path">
      {sections.map((name) => {
        const list = steps.filter((x) => x.section === name);
        return (
          <details key={name} className="card" open>
            <summary><span><b>{name}</b><span className="mute small">{bn(list.length)}টি পাঠ, {minutes(list.reduce((a, x) => a + x.minutes, 0))}</span></span><Icon name="down" /></summary>
            <ol>
              {list.map((x) => {
                const done = !!s.done[x.id], open = mine || x.preview;
                const inner = <>
                  <span className={`node ${done ? "done" : open ? "open" : ""}`}><Icon name={done ? "check" : x.kind} size={19} /></span>
                  <span className="t"><b>{x.title}</b><span className="mute small">{KIND[x.kind]}, {minutes(x.minutes)}</span></span>
                  {done ? <span className="tag">শেষ</span> : mine ? <Icon name="arrow" /> : x.preview ? <span className="tag">ফ্রি দেখো</span> : <span className="shut"><Icon name="lock" size={17} /><span className="sr">কোর্স নিলে খুলবে</span></span>}
                </>;
                return <li key={x.id}>{open ? <Link href={`/learn/${slug}/${x.no}/`}>{inner}</Link> : <div>{inner}</div>}</li>;
              })}
            </ol>
          </details>
        );
      })}
    </div>
  );
}
