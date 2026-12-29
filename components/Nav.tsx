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

export function Mark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="1" y="1" width="14" height="14" rx="5" fill="#1766ff" /><rect x="17" y="1" width="14" height="14" rx="7" fill="#f67c12" />
      <rect x="1" y="17" width="14" height="14" rx="7" fill="#f2338a" /><rect x="17" y="17" width="14" height="14" rx="5" fill="#17a932" />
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
