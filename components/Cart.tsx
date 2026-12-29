"use client";
import Link from "next/link";
import { useState } from "react";
import type { CourseLite } from "@/content";
import { bn, taka } from "@/lib/format";
import { levelOf, subjectOf } from "@/lib/site";
import { actions, useReady, useStore } from "@/lib/store";
import { Cover } from "./Cover";
import { Suggest } from "./Extra";
import { Icon } from "./Icon";

const Sum = ({ list }: { list: CourseLite[] }) => <div className="total"><span>মোট</span><span className="big" style={{ fontSize: "2.2rem" }}>{taka(list.reduce((a, c) => a + c.price, 0))}</span></div>;
const Empty = ({ courses }: { courses: CourseLite[] }) => <><div className="card empty"><h2>কার্ট খালি</h2><p className="mute">পছন্দের কোর্স কার্টে রাখলে এখানে দেখা যাবে।</p><Link className="btn" href="/courses/">সব কোর্স দেখো</Link></div><Suggest courses={courses} title="এগুলো দিয়ে শুরু করতে পারো" /></>;

export function CartView({ courses }: { courses: CourseLite[] }) {
  const s = useStore(), ready = useReady();
  const list = courses.filter((c) => s.cart.includes(c.slug));
  if (!ready) return <div style={{ minHeight: 400 }} />;
  if (!list.length) return <Empty courses={courses} />;
  return (
    <><div className="split">
      <div className="stack">{list.map((c) => <div key={c.slug} className={`card go s-${c.subject}`}><Cover c={c} /><div className="t"><h3><Link href={`/courses/${c.slug}/`}>{c.title}</Link></h3><span className="mute small">{subjectOf(c.subject).name}, {levelOf(c.level).name}</span><span className="price">{taka(c.price)}</span></div><button className="round" aria-label={`${c.title} কার্ট থেকে সরাও`} onClick={() => actions.removeFromCart(c.slug)}><Icon name="close" /></button></div>)}</div>
      <div className="card"><h3>{bn(list.length)}টি কোর্স</h3><Sum list={list} /><Link className="btn wide" style={{ marginTop: 16 }} href="/checkout/">চেকআউটে যাও</Link></div>
    </div><Suggest courses={courses} title="এর সঙ্গে নিতে পারো" like={list.map((c) => c.subject)} /></>
  );
}

export function Checkout({ courses }: { courses: CourseLite[] }) {
  const s = useStore(), ready = useReady();
  const [bought, setBought] = useState<CourseLite[]>([]);
  const list = courses.filter((c) => s.cart.includes(c.slug));
  if (!ready) return <div style={{ minHeight: 400 }} />;
  if (bought.length) return (
    <div className="card empty" role="status"><span className="round" style={{ background: "#17a932", color: "#fff" }}><Icon name="check" /></span><h2>কোর্স খুলে গেছে</h2><p className="mute">{bought.map((c) => c.title).join(", ")}</p><Link className="btn" href={`/learn/${bought[0].slug}/1/`}>শেখা শুরু করো<Icon name="arrow" /></Link></div>
  );
  if (!list.length) return <Empty courses={courses} />;
  return (
    <div className="split">
      <form className="card stack" id="pay" onSubmit={(e) => { e.preventDefault(); actions.profile(String(new FormData(e.currentTarget).get("name")), s.level); setBought(list); actions.enroll(list.map((c) => c.slug)); }}>
        <p className="note">এটা ডেমো চেকআউট। কোনো টাকা কাটবে না, ফোন বা কার্ড নম্বরও লাগবে না। বোতাম চাপলেই কোর্স খুলে যাবে।</p>
        <label className="field">শিক্ষার্থীর নাম<input name="name" defaultValue={s.name} required maxLength={60} autoComplete="name" /></label>
        <ul className="gets"><li><Icon name="book" />{bn(list.reduce((a, c) => a + c.lessons, 0))}টি পাঠ সঙ্গে সঙ্গে খুলে যাবে</li><li><Icon name="quiz" />কুইজ যতবার খুশি দেওয়া যাবে</li><li><Icon name="award" />কোর্স শেষে এই নামেই সনদ তৈরি হবে</li></ul>
      </form>
      <div className="card"><h3>তোমার অর্ডার</h3>{list.map((c) => <div key={c.slug} className="row"><span className="t">{c.title}</span><span>{taka(c.price)}</span></div>)}<Sum list={list} /><button form="pay" className="btn wide" style={{ marginTop: 16 }}>ডেমো অর্ডার শেষ করো</button></div>
    </div>
  );
}
