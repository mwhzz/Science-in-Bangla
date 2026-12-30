"use client";
import { NearLink as Link } from "./NearLink";
import { useEffect, useRef, useState } from "react";
import { findLabs, GOALS_EACH, labOf } from "@/lib/labs/list";
import { subjectOf, type LabId } from "@/lib/site";
import { actions } from "@/lib/store";
import { Icon } from "./Icon";
import { useWon } from "./LabCards";

/** ল্যাবের ভেতর থেকেই অন্য ল্যাবে যাওয়ার তালিকা */
export function LabPicker({ id }: { id: LabId }) {
  const box = useRef<HTMLDialogElement>(null), list = useRef<HTMLDivElement>(null), [q, setQ] = useState(""), won = useWon(), groups = findLabs(q);
  useEffect(() => actions.openLab(id), [id]);
  const open = (e: React.MouseEvent<HTMLElement>) => {
    const d = box.current!, b = e.currentTarget.getBoundingClientRect(); setQ(""); d.showModal(); const now = d.querySelector<HTMLElement>("[aria-current]");
    // বাক্সটা যেন এই বোতাম থেকেই বড় হয়
    d.style.setProperty("--from", `${b.left + b.width / 2 - d.offsetLeft}px ${b.top + b.height / 2 - d.offsetTop}px`);
    if (now && list.current) list.current.scrollTop += now.getBoundingClientRect().top - list.current.getBoundingClientRect().top - list.current.clientHeight / 2;
    // ফোনে তালিকা খুলতেই কিবোর্ড উঠে এলে তালিকা ঢেকে যায়
    if (matchMedia("(hover: none)").matches) now?.focus({ preventScroll: true });
  };
  const find = (word: string) => { setQ(word); if (list.current) list.current.scrollTop = 0; };
  const close = () => box.current?.close();
  return (
    <>
      <button className="btn soft" aria-haspopup="dialog" onClick={open}><Icon name="grid" />ল্যাব বদলাও</button>
      <dialog ref={box} className="picker" aria-label="ল্যাব বদলাও" onClick={(e) => { if (e.target === box.current) close(); }}>
        <div className="picker-in">
          <div className="picker-top"><label className="find"><Icon name="search" /><span className="sr">ল্যাব খোঁজো</span><input type="search" value={q} placeholder="ল্যাব খোঁজো" onChange={(e) => find(e.target.value)} /></label><button className="round" aria-label="বন্ধ করো" onClick={close}><Icon name="close" /></button></div>
          <div ref={list} className="picker-list"><div>{groups.length ? groups.map((g) => <section key={g.name} className={`s-${g.subject}`}><h3>{g.name}<small>{subjectOf(g.subject).name}</small></h3><ul>{g.ids.map((x) => <li key={x}><Link href={`/labs/${x}/`} aria-current={x === id ? "page" : undefined} onClick={close}><i />{labOf(x)!.name}{won(x) >= GOALS_EACH && <><Icon name="check" size={16} /><span className="sr">সব চ্যালেঞ্জ শেষ</span></>}</Link></li>)}</ul></section>) : <p className="mute">এমন ল্যাব নেই, অন্য শব্দে খোঁজো।</p>}</div></div>
        </div>
      </dialog>
    </>
  );
}
