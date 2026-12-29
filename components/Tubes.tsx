"use client";
import Link from "next/link";
import { bn } from "@/lib/format";
import { LEVELS } from "@/lib/site";
import { useStore } from "@/lib/store";

/** লেভেল বাছাই: রসায়নের ‘ডাইলিউশন সিরিজ’। প্লে-তে হালকা, অ্যাডভান্সডে গাঢ়। */
const TINT = [["#d3ecff", "#a9d6ff"], ["#aad8ff", "#7dbdff"], ["#7fc0ff", "#4f9fff"], ["#549fff", "#2c7fff"], ["#3584ff", "#1f5cf5"], ["#2a62f2", "#2a3fdc"], ["#2f41d8", "#2a14b4"]];

export function Tubes({ counts }: { counts: number[] }) {
  const mine = useStore().level;
  return (
    <nav className="rack" aria-label="লেভেল বেছে নাও">
      {LEVELS.map((l, i) => (
        <Link key={l.id} href={`/courses/?level=${l.id}`} className="tube" aria-label={`${l.name}, ${l.age}, ${bn(counts[i])}টি কোর্স`} aria-current={mine === l.id || undefined}
          style={{ "--fill": `${30 + i * 9}%`, "--t1": TINT[i][0], "--t2": TINT[i][1], "--i": i } as React.CSSProperties}>
          <span className="glass"><span className="liquid"><i /><i /><i /></span></span>
          <span className="lab-tag">{l.short}</span>
        </Link>
      ))}
    </nav>
  );
}
