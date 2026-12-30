"use client";
import { useState } from "react";
import { bn } from "@/lib/format";
import { makeScale, SUMS } from "@/lib/labs/scale";
import { useGoals } from "../lab-kit";
import { LabStage } from "../LabStage";

export function ScaleLab() {
  const [k, setK] = useState(0), [[a, b, c], setS] = useState(SUMS[0]), [a0, b0, c0] = SUMS[k], x = (c0 - b0) / a0, level = a * x + b === c, solved = level && a === 1 && b === 0;
  // এক পাশের বোতামটা: সমান থাকলে বাঁ থেকে, কাত হলে ভারী পাশ থেকে
  const one = level ? b > 0 : a * x + b > c;
  const fresh = (n: number) => { setK(n); setS(SUMS[n]); }, side = level ? "=" : a * x + b > c ? ">" : "<", left = `${a > 1 ? bn(a) : ""}x${b ? ` + ${bn(b)}` : ""}`;
  const { cheer, view } = useGoals("scale", [
    { t: "x + ৩ = ১০ থেকে x বের করো", ok: k === 0 && solved },
    { t: "শুধু এক পাশ থেকে নিলে কী হয় দেখো", ok: !level },
    { t: "২x + ৬ = ১৬ থেকে x বের করো", ok: k === 1 && solved },
  ]);
  return (
    <LabStage subject="math" make={makeScale} cheer={cheer} label={`দাঁড়িপাল্লা: ${left} ${side} ${bn(c)}`} p={{ a, b, c, x, take: (l) => setS(l ? [a, b - 1, c] : [a, b, c - 1]) }}>
      <div className="read" aria-live="polite"><b>{left} {side} {bn(c)}</b><span>{solved ? `পেয়ে গেছ! প্রতিটা বাক্সে ${bn(x)}টা গুটি` : level ? "পাল্লা সমান। বাক্সটা একা করতে পারবে?" : "পাল্লা কাত! অন্য পাশ থেকেও সরাও"}</span></div>
      <div className="choices"><button className="main" disabled={!b || !c} onClick={() => setS([a, b - 1, c - 1])}>দুপাশ থেকে ১ সরাও</button><button disabled={!level || b > 0 || a < 2} onClick={() => setS([1, 0, c / a])}>দুপাশ ÷ {bn(Math.max(2, a))}</button></div>
            <div className="choices"><button disabled={one ? !b : !c} onClick={() => setS(one ? [a, b - 1, c] : [a, b, c - 1])}>{level ? "শুধু এক পাশ থেকে ১" : "অন্য পাশ থেকেও ১"}</button><button onClick={() => fresh((k + 1) % SUMS.length)}>নতুন অঙ্ক</button></div>
      {view}
      <p className="hint">দুপাশে একই কাজ করলে পাল্লা সমান থাকে। পাল্লায় চাপ দিয়েও গুটি নেওয়া যায়।</p>
    </LabStage>
  );
}
