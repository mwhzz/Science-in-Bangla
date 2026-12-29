"use client";
import Link from "next/link";
import { useState } from "react";
import { SUBJECTS } from "@/lib/site";
import { Icon } from "./Icon";

export type Example = { html: string; note: string; long?: boolean };

/** হিরোর ঘুরতে থাকা উদাহরণ। list-এ বিষয়গুলো পালা করে আসে: গণিত, পদার্থ, রসায়ন, জীব, আবার গণিত...
 *  সময় মাপে সক্রিয় বোতামের নিচের দাগটা; দাগ ভরলে পরেরটা আসে, তাই থামানো মানে শুধু দাগ থামানো। */
export function HeroShow({ list }: { list: Example[] }) {
  const [i, setI] = useState(0);
  const [stop, setStop] = useState(false);
  const n = SUBJECTS.length, now = SUBJECTS[i % n], ex = list[i];
  const jump = (s: number) => setI((i + (((s - i) % n) + n) % n || i + n) % list.length);
  return (
    <div className={`show s-${now.id}`} data-on={now.id} data-stop={stop || undefined}>
      <div className="show-tabs" role="group" aria-label="কোন বিষয়ের উদাহরণ">
        {SUBJECTS.map((s, k) => (
          <button key={s.id} type="button" className={`s-${s.id}`} aria-pressed={k === i % n} onClick={() => jump(k)}>
            {s.name}{k === i % n && <i key={i} onAnimationEnd={() => setI((i + 1) % list.length)} />}
          </button>
        ))}
        <button type="button" className="show-stop" aria-pressed={stop} aria-label="উদাহরণ বদলানো থামাও" onClick={() => setStop(!stop)}><Icon name={stop ? "play" : "pause"} size={16} /></button>
      </div>
      <Link key={i} href={`/subjects/${now.id}/`} className={ex.long ? "show-ex long" : "show-ex"}>
        <span className="show-f" dangerouslySetInnerHTML={{ __html: ex.html }} />
        <span>{ex.note}</span>
      </Link>
    </div>
  );
}
