"use client";
import { NearLink as Link } from "../NearLink";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { SectionHead } from "@/components/SectionHead";
import { bn } from "@/lib/format";
import { classOf, LEVELS } from "@/lib/site";
import { useStore } from "@/lib/store";

/** লেভেল বাছাই: রসায়নের ‘ডাইলিউশন সিরিজ’। প্লে-তে হালকা, অ্যাডভান্সডে গাঢ়। */
const TINT = [["#d3ecff", "#a9d6ff"], ["#aad8ff", "#7dbdff"], ["#7fc0ff", "#4f9fff"], ["#549fff", "#2c7fff"], ["#3584ff", "#1f5cf5"], ["#2a62f2", "#2a3fdc"], ["#2f41d8", "#2a14b4"]];
const many = (n: number) => (n ? `${bn(n)}টি কোর্স` : "কোর্স আসছে");
/** টিউবের নিচে জায়গা কম, তাই ‘১৮+ ও অলিম্পিয়াড’ থেকে শুধু বয়সটা */
const years = (age: string) => (age.endsWith("বছর") ? age : `${age.split(" ")[0]} বছর`);

export function Levels({ counts }: { counts: number[] }) {
  const level = useStore().level;
  const [on, setOn] = useState<number | null>(null);
  const mine = LEVELS.findIndex((l) => l.id === level);
  const at = on ?? mine, cur = LEVELS[at], total = counts.reduce((a, b) => a + b, 0);
  return (
    <section className="sec card levels">
      <div className="lv-intro">
        <SectionHead title="তুমি কোন ক্লাসে পড়ো?" sub="টিউবে চাপ দাও, ওই ক্লাসের সব কোর্স পাবে।" />
        <p className="lv-pick">
          <b>{cur ? cur.name : "প্লে থেকে অ্যাডভান্সড"}</b>
          <span>{cur ? cur.age : `${bn(LEVELS.length)}টি ধাপ`}</span><span>{many(cur ? counts[at] : total)}</span>{cur && at === mine && <span className="lv-own">তোমার ক্লাস</span>}
        </p>
      </div>
      <nav className="rack" onPointerLeave={() => setOn(null)} onBlur={() => setOn(null)} aria-label="ক্লাস বেছে নাও">
        {LEVELS.map((l, i) => (
          <Link key={l.id} href={`/courses/?level=${l.id}`} className="tube" onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)} onFocus={() => setOn(i)} aria-current={i === mine || undefined}
            style={{ "--fill": `${30 + i * 9}%`, "--t1": TINT[i][0], "--t2": TINT[i][1], "--i": i } as React.CSSProperties}>
            <span className="glass">{counts[i] > 0 && <span className="liquid"><i /><i /><i /></span>}</span>
            <b>{classOf(l.id)}</b>
            <small>{counts[i] ? years(l.age) : many(0)}</small>
            {counts[i] > 0 && <span className="sr">{many(counts[i])}</span>}
          </Link>
        ))}
        {/* ফোনে চার কলাম, দুই সারি: শেষ ঘরটা খালি না রেখে সব কোর্সের লিংক */}
        <Link href="/courses/" className="tube all"><span className="lv-more"><Icon name="arrow" /></span><b>সব ক্লাস</b><small>{many(total)}</small></Link>
      </nav>
    </section>
  );
}
