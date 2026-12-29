"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { bn } from "@/lib/format";
import { findLabs, GOALS_EACH, labOf } from "@/lib/labs/list";
import { LABS, SUBJECTS, subjectOf } from "@/lib/site";
import { useReady, useStore } from "@/lib/store";
import { Icon } from "./Icon";
import { LabCards } from "./LabCards";

/** ল্যাবের তালিকা: বিষয় বাছো, খোঁজো, কার্ড চেপে ল্যাবে ঢোকো */
export function LabGallery() {
  const [q, setQ] = useState(""), [subject, setSubject] = useState(""), router = useRouter(), box = useRef<HTMLInputElement>(null), top = useRef<HTMLDivElement>(null), { labs, goals } = useStore(), ready = useReady();
  // পাতাটা আগে থেকেই পুরো তালিকাসহ আঁকা থাকে, ঠিকানায় বাছাই থাকলে এখানে এসে বসে। পুরোনো ?lab= লিংক সোজা ল্যাবে যায়
  useEffect(() => {
    const sp = new URLSearchParams(location.search), lab = labOf(sp.get("lab") ?? ""); if (lab) { router.replace(`/labs/${lab.id}/`); return; }
    const word = sp.get("q") ?? "", s = sp.get("subject") ?? ""; setQ(word); setSubject(SUBJECTS.some((x) => x.id === s) ? s : ""); if (box.current) box.current.value = word;
  }, [router]);
  const pick = (next: { q?: string; subject?: string }) => {
    const n = { q, subject, ...next }, sp = new URLSearchParams(Object.entries(n).filter(([, v]) => v)); setQ(n.q); setSubject(n.subject);
    window.history.replaceState(null, "", `${location.pathname}${sp.size ? `?${sp}` : ""}`);
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ behavior: "instant" });
  };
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
        : q ? <section className="labset"><h2>{bn(found.length)}টি ল্যাব পাওয়া গেছে</h2><LabCards ids={found} /></section>
        : groups.map((g) => <section key={g.name} className="labset"><h2>{g.name}{!subject && <small>{subjectOf(g.subject).name}</small>}</h2><LabCards ids={g.ids} /></section>)}
    </>
  );
}
