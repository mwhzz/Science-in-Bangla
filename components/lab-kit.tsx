"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { bn } from "@/lib/format";
import type { LabId } from "@/lib/site";
import { actions, useStore } from "@/lib/store";
import { Icon } from "./Icon";

/** চ্যালেঞ্জ: শর্তটা একটু সময় টিকলে তবেই পূরণ ধরা হয়, যাতে স্লাইডার টেনে পার হলেই না হয়ে যায় */
export function useGoals(id: LabId, list: { t: string; ok: boolean }[]) {
  const { goals } = useStore(), [cheer, setCheer] = useState(0);
  const met = list.map((g) => (g.ok ? "1" : "0")).join(""), done = list.map((_, i) => goals.includes(`${id}/${i}`)), had = done.map((d) => (d ? "1" : "0")).join("");
  useEffect(() => {
    const fresh = [...met].flatMap((m, i) => (m === "1" && had[i] !== "1" ? [i] : [])); if (!fresh.length) return;
    const wait = setTimeout(() => { fresh.forEach((i) => actions.goal(`${id}/${i}`)); setCheer((n) => n + 1); }, 550);
    return () => clearTimeout(wait);
  }, [id, met, had]);
  const n = done.filter(Boolean).length;
  const view = (
    <div className="goals"><p><b>চ্যালেঞ্জ</b><span aria-live="polite">{n === list.length ? "সব শেষ, দারুণ!" : `${bn(n)}/${bn(list.length)}`}</span></p>
      <ul>{list.map((g, i) => <li key={g.t} data-done={done[i] || undefined}><i><Icon name="check" /></i><span>{g.t}{done[i] && <span className="sr"> (শেষ)</span>}</span></li>)}</ul>
    </div>
  );
  return { cheer, view };
}

/** ভরাট দাগসহ স্লাইডার */
export const Range = (p: { min: string; max: string | number; step?: string; value: number; disabled?: boolean; onChange: React.ChangeEventHandler<HTMLInputElement> }) => <input type="range" {...p} style={{ "--v": `${((p.value - +p.min) / (+p.max - +p.min)) * 100}%` } as React.CSSProperties} />;

const quiet = () => matchMedia("(prefers-reduced-motion: reduce)");
export const useQuiet = () => useSyncExternalStore((f) => { const m = quiet(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, () => quiet().matches, () => false);

/** ওপর-নিচ করে লেখা ভগ্নাংশ */
export const Frac = ({ n, d }: { n: number | string; d: number | string }) => <span className="fr"><span>{bn(n)}</span><span className="sr">/</span><span>{bn(d)}</span></span>;
