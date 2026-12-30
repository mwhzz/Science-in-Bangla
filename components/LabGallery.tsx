"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useEffect, useLayoutEffect, useRef, useState } from "react";
import { bn } from "@/lib/format";
import { findLabs, GOALS_EACH, labOf } from "@/lib/labs/list";
import { LABS, SUBJECTS, subjectOf } from "@/lib/site";
import { useReady, useStore } from "@/lib/store";
import { Icon } from "./Icon";
import { LabCards } from "./LabCards";

const cards = () => [...document.querySelectorAll(".labgrid > li")];
/** ল্যাবের তালিকা: বিষয় বাছো, খোঁজো, কার্ড চেপে ল্যাবে ঢোকো */
export function LabGallery() {
  const [q, setQ] = useState(""), [subject, setSubject] = useState(""), router = useRouter(), box = useRef<HTMLInputElement>(null), top = useRef<HTMLDivElement>(null), was = useRef<Map<string, DOMRect> | null>(null), { labs, goals } = useStore(), ready = useReady();
  // পাতাটা আগে থেকেই পুরো তালিকাসহ আঁকা থাকে, ঠিকানায় বাছাই থাকলে এখানে এসে বসে। পুরোনো ?lab= লিংক সোজা ল্যাবে যায়
  useEffect(() => {
    const sp = new URLSearchParams(location.search), lab = labOf(sp.get("lab") ?? ""); if (lab) { router.replace(`/labs/${lab.id}/`); return; }
    const word = sp.get("q") ?? "", s = sp.get("subject") ?? ""; setQ(word); setSubject(SUBJECTS.some((x) => x.id === s) ? s : ""); if (box.current) box.current.value = word;
  }, [router]);
  const pick = (next: { q?: string; subject?: string }) => {
    const n = { q: box.current?.value ?? q, subject, ...next }, sp = new URLSearchParams(Object.entries(n).filter(([, v]) => v));
    was.current = new Map(cards().map((x) => [x.id, x.getBoundingClientRect()]));
    // অনেক কার্ড একসঙ্গে বদলালেও লেখা যেন আটকে না যায়
    setSubject(n.subject); startTransition(() => setQ(n.q));
    window.history.replaceState(null, "", `${location.pathname}${sp.size ? `?${sp}` : ""}`);
  };
  // তালিকা বদলালে যে কার্ড কাছেই ছিল সেটা সরে গিয়ে বসে, নতুনগুলো একটু নিচ থেকে ফুটে ওঠে
  useLayoutEffect(() => {
    const old = was.current; if (!old) return; was.current = null;
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ behavior: "instant" });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const inView = (r: DOMRect) => r.bottom > 0 && r.top < innerHeight, moves = cards().map((el) => ({ el: el.firstElementChild!, to: el.getBoundingClientRect(), from: old.get(el.id) })).filter((m) => inView(m.to));
    for (const { el, to, from } of moves) {
      const x = from ? from.left - to.left : 0, y = from ? from.top - to.top : 0, near = from && inView(from) && Math.hypot(x, y) < 480;
      if (near && Math.hypot(x, y) < 1) continue;
      el.animate(near ? { translate: [`${x}px ${y}px`, "0 0"] } : { opacity: [0, 1], translate: ["0 12px", "0 0"] }, { duration: 260, easing: "cubic-bezier(.2, .8, .2, 1)" });
    }
  }, [q, subject]);
  const clear = () => { if (box.current) box.current.value = ""; pick({ q: "", subject: "" }); };
  const groups = findLabs(q, subject), found = groups.flatMap((g) => g.ids), recent = ready ? labs.filter((id) => labOf(id)).slice(0, 4) : [], won = ready ? goals.length : 0;
  return (
    <>
      <div ref={top} className="labtop" />
      <div className="labtools">
        <div className="seg" role="group" aria-label="বিষয়"><button aria-pressed={!subject} onClick={() => pick({ subject: "" })}>সব<small>{bn(LABS.length)}</small></button>{SUBJECTS.map((s) => <button key={s.id} aria-pressed={subject === s.id} onClick={() => pick({ subject: s.id })}>{s.name}<small>{bn(LABS.filter((l) => l.subject === s.id).length)}</small></button>)}</div>
        <label className="find"><Icon name="search" /><span className="sr">ল্যাব খোঁজো</span><input ref={box} type="search" placeholder="ল্যাব খোঁজো: রকেট, আলো, pH" onChange={(e) => pick({ q: e.target.value })} /></label>
      </div>
      {!q && recent.length > 0 && <div className="recent"><span className="mute">আবার চালাও</span>{recent.map((id) => <Link key={id} className={`s-${labOf(id)!.subject}`} href={`/labs/${id}/`}><i />{labOf(id)!.name}</Link>)}{won > 0 && <span className="mute end">{bn(LABS.length * GOALS_EACH)}টার মধ্যে {bn(won)}টা চ্যালেঞ্জ শেষ</span>}</div>}
      <p className="sr" aria-live="polite">{bn(found.length)}টি ল্যাব</p>
      {!found.length ? <div className="card empty"><h2>এমন ল্যাব এখনো নেই</h2><p className="mute">অন্য শব্দে খোঁজো, অথবা সবগুলো দেখে বেছে নাও।</p><button className="btn" onClick={clear}>সব ল্যাব দেখাও</button></div>
        // প্রথম দলের key একই থাকে, তাই খোঁজা শুরু করলে সামনের কার্ডগুলোর ছবি আবার আঁকতে হয় না
        : (q ? [{ ...groups[0], ids: found }] : groups).map((g) => <section key={g.name} className="labset"><h2>{q ? `${bn(found.length)}টি ল্যাব পাওয়া গেছে` : g.name}{!q && !subject && <small>{subjectOf(g.subject).name}</small>}</h2><LabCards ids={g.ids} /></section>)}
    </>
  );
}
