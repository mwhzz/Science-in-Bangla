"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type KeyboardEvent } from "react";
import { LABS, SUBJECTS } from "@/lib/site";
import { Icon } from "./Icon";

type Hit = { name: string; more: string; href: string; icon: string; text: string };
const flat = (s: string) => s.normalize("NFC").toLowerCase().trim();
const ALL: Hit[] = [
  ...SUBJECTS.flatMap((s) => s.topics.map((t) => ({ name: t.name, more: `${s.name} কোর্স`, href: `/courses/?subject=${s.id}&topic=${t.id}`, icon: "book", text: flat(`${t.name} ${t.blurb}`) }))),
  ...LABS.map((l) => ({ name: l.name, more: `${l.branch} ল্যাব`, href: `/labs/${l.id}/`, icon: "lab", text: flat(`${l.name} ${l.branch} ${l.blurb}`) })),
];
// নামের শুরুতে মিললে আগে, তারপর শব্দের শুরুতে, তারপর যেকোনো জায়গায়
const rank = (h: Hit, q: string) => { const n = flat(h.name); return n.startsWith(q) ? 0 : ` ${n}`.includes(` ${q}`) ? 1 : ` ${h.text}`.includes(` ${q}`) ? 2 : h.text.includes(q) ? 3 : 9; };
const find = (q: string) => (q ? ALL.map((h) => [rank(h, q), h] as const).filter(([r]) => r < 9).sort((a, b) => a[0] - b[0]).slice(0, 4).map(([, h]) => h) : []);

export function HeroSearch() {
  const router = useRouter(), form = useRef<HTMLFormElement>(null);
  // বন্ধ হওয়ার সময়ও শেষ তালিকাটা থাকে, নইলে মিলিয়ে যাওয়ার আগেই ফাঁকা হয়ে যায়
  const [list, setList] = useState<Hit[]>([]), [open, setOpen] = useState(false), [on, setOn] = useState(-1);
  const look = (v: string) => { const l = find(flat(v)); if (l.length) setList(l); setOpen(l.length > 0); setOn(-1); };
  const keys = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing || !open) return;
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (d) { e.preventDefault(); setOn((on + 1 + d + list.length + 1) % (list.length + 1) - 1); }
    else if (e.key === "Escape") { e.preventDefault(); setOpen(false); setOn(-1); }
    else if (e.key === "Enter" && on >= 0) { e.preventDefault(); document.getElementById(`ask-${on}`)?.click(); }
  };
  return (
    <form ref={form} className="ask" role="search" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { setOpen(false); setOn(-1); } }}
      onSubmit={(e) => { e.preventDefault(); const q = String(new FormData(e.currentTarget).get("q")).trim(); router.push(q ? `/courses/?q=${encodeURIComponent(q)}` : "/courses/"); }}>
      <Icon name="search" /><label className="sr" htmlFor="ask">কী শিখতে চাও?</label>
      <input id="ask" name="q" placeholder="কী শিখতে চাও? যেমন: চুম্বক" autoComplete="off" enterKeyHint="search" role="combobox" aria-expanded={open} aria-controls="ask-list" aria-autocomplete="list" aria-activedescendant={open && on >= 0 ? `ask-${on}` : undefined}
        onChange={(e) => look(e.target.value)} onFocus={(e) => look(e.target.value)} onKeyDown={keys} />
      <button className="btn">খোঁজো</button>
      <div id="ask-list" className="hits" role="listbox" aria-label="মিলে যাওয়া বিষয় ও ল্যাব" hidden={!open} onMouseDown={(e) => e.preventDefault()}>
        {list.map((h, k) => <Link key={h.href} id={`ask-${k}`} role="option" aria-selected={k === on} tabIndex={-1} prefetch={false} href={h.href}><Icon name={h.icon} size={20} /><span>{h.name}</span><small>{h.more}</small></Link>)}
      </div>
    </form>
  );
}
