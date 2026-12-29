"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { bn } from "@/lib/format";
import { useStore } from "@/lib/store";
import { Icon } from "./Icon";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const ITEMS = [
  { href: "/", name: "হোম", icon: "home", match: ["/"] },
  { href: "/subjects/", name: "বিষয়", icon: "spark", match: ["/subjects"] },
  { href: "/courses/", name: "কোর্স", icon: "book", match: ["/courses", "/learn"] },
  { href: "/labs/", name: "ল্যাব", icon: "lab", match: ["/labs"] },
  { href: "/my/", name: "আমার শেখা", icon: "user", match: ["/my", "/certificate"] },
];

export function Nav() {
  const path = usePathname();
  const { cart, name } = useStore();
  const on = (m: string[]) => m.some((x) => (x === "/" ? path === "/" : path.startsWith(x))) || undefined;
  return (
    <>
      <header className="top">
        <Link href="/" className="logo"><Logo /></Link>
        <nav className="menu" aria-label="প্রধান মেনু">
          {ITEMS.map((i) => <Link key={i.href} href={i.href} aria-current={on(i.match) && "page"}>{i.name}</Link>)}
        </nav>
        <div className="tools">
          <ThemeToggle />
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
