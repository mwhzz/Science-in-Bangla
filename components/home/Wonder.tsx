"use client";
import Link from "next/link";
import { useState } from "react";
import { subjectOf } from "@/lib/site";
import { Icon } from "../Icon";
import { SectionHead } from "../SectionHead";

const QS = [
  { s: "math", q: "০.৯৯৯… কি ১-এর সমান?", a: "হ্যাঁ, একদম সমান। ১-কে ৩ দিয়ে ভাগ করলে হয় ০.৩৩৩…, আর সেটাকে আবার ৩ দিয়ে গুণ করলে ০.৯৯৯…। ভাগ করে গুণ করলে তো আগের সংখ্যাই ফেরে।" },
  { s: "physics", q: "আকাশ নীল কেন?", a: "সূর্যের আলোয় সব রং মিশে থাকে। বাতাসের অণু নীল আলোকে লালের চেয়ে অনেক বেশি চারদিকে ছড়িয়ে দেয়, তাই যেদিকে তাকাই নীল দেখি।" },
  { s: "chemistry", q: "বরফ পানিতে ভাসে কেন?", a: "পানি জমে বরফ হলে অণুগুলো ফাঁকা ফাঁকা হয়ে সাজে। একই ওজনের বরফ বেশি জায়গা নেয়, ঘনত্ব কমে যায়, তাই ভাসে।" },
  { s: "biology", q: "মধু সহজে নষ্ট হয় না কেন?", a: "মধুতে পানি খুব কম আর সেটা কিছুটা অম্লীয়। বেশির ভাগ জীবাণু এমন জায়গায় বাড়তে পারে না।" },
];

export function Wonder() {
  const [open, setOpen] = useState<number[]>([]);
  return (
    <section className="sec"><SectionHead title="আগে নিজে ভাবো, তারপর উত্তর দেখো" />
    <div className="wonders">
      {QS.map((x, i) => (
        <div key={x.q} className={`wonder s-${x.s}`}>
          <h3>{x.q}</h3>
          <div aria-live="polite">{open.includes(i) ? <><p>{x.a}</p><Link className="link" href={`/subjects/${x.s}/`}>{subjectOf(x.s).name} আরও দেখো<Icon name="arrow" /></Link></>
            : <button className="btn white" onClick={() => setOpen([...open, i])}>উত্তর দেখো</button>}</div>
        </div>
      ))}
    </div></section>
  );
}
