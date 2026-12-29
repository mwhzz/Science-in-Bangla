"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { bn } from "@/lib/format";
import { SITE } from "@/lib/site";
import { useStore } from "@/lib/store";
import { Icon } from "./Icon";

const ITEMS = [
  { href: "/", name: "হোম", icon: "home", match: ["/"] },
  { href: "/subjects/", name: "বিষয়", icon: "spark", match: ["/subjects"] },
  { href: "/courses/", name: "কোর্স", icon: "book", match: ["/courses", "/learn"] },
  { href: "/labs/", name: "ল্যাব", icon: "lab", match: ["/labs"] },
  { href: "/my/", name: "আমার শেখা", icon: "user", match: ["/my", "/certificate"] },
];

/** লোগো: চার বিষয়ের চার আইকন। গণিত ÷, পদার্থবিজ্ঞান পরমাণু, রসায়ন ফ্লাস্ক, জীববিজ্ঞান পাতা */
export function Mark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ flex: "none" }}>
      <g fill="#1766ff"><rect x="1" y="8.8" width="20" height="4.4" rx="2.2" /><circle cx="11" cy="3.6" r="2.9" /><circle cx="11" cy="18.4" r="2.9" /></g>
      <g transform="translate(26 0)" fill="none" stroke="#f67c12" strokeWidth="1.9">
        {[0, 60, 120].map((a) => <ellipse key={a} cx="11" cy="11" rx="9.9" ry="3.9" transform={`rotate(${a} 11 11)`} />)}
        <circle cx="11" cy="11" r="2.4" fill="#f67c12" stroke="none" />
      </g>
      <g transform="translate(0 26)"><path d="M7.5 1h7a1.4 1.4 0 0 1 0 2.8h-.6v4.6l6 9.2a2.6 2.6 0 0 1-2.2 4H4.3a2.6 2.6 0 0 1-2.2-4l6-9.2V3.8h-.6a1.4 1.4 0 0 1 0-2.8z" fill="#f2338a" /><circle cx="8.8" cy="16.5" r="1.7" fill="#fff" /><circle cx="13.3" cy="14" r="1.3" fill="#fff" /></g>
      <g transform="translate(26 26)" strokeLinecap="round" fill="none"><path d="M21 1c0 12-5 18.6-12.2 18.6A6.6 6.6 0 0 1 2.3 13C2.3 5.5 9 1 21 1z" fill="#17a932" /><path d="M2.2 20.7L6 15.9" stroke="#17a932" strokeWidth="2.2" /><path d="M5.8 16C8.7 12.4 11.6 9.8 15.5 7" stroke="#fff" strokeWidth="1.8" /></g>
    </svg>
  );
}

export function Nav() {
  const path = usePathname();
  const { cart, name } = useStore();
  const on = (m: string[]) => m.some((x) => (x === "/" ? path === "/" : path.startsWith(x))) || undefined;
  return (
    <>
      <header className="top">
        <Link href="/" className="logo"><Mark />{SITE.name}</Link>
        <nav className="menu" aria-label="প্রধান মেনু">
          {ITEMS.map((i) => <Link key={i.href} href={i.href} aria-current={on(i.match) && "page"}>{i.name}</Link>)}
        </nav>
        <div className="tools">
          <Link href="/courses/" className="round" aria-label="কোর্স খোঁজো"><Icon name="search" /></Link>
          <Link href="/cart/" className="round" aria-label={`কার্ট, ${bn(cart.length)}টি কোর্স`}>
            <Icon name="cart" />{cart.length > 0 && <span className="badge">{bn(cart.length)}</span>}
          </Link>
          <Link href="/my/" className="round me" aria-label="আমার শেখা"><span>{name ? [...new Intl.Segmenter("bn").segment(name)][0].segment : <Icon name="user" />}</span></Link>
        </div>
      </header>
      <nav className="tabs" aria-label="মোবাইল মেনু">
        {ITEMS.map((i) => <Link key={i.href} href={i.href} aria-current={on(i.match) && "page"}><Icon name={i.icon} size={20} />{i.name}</Link>)}
      </nav>
    </>
  );
}
