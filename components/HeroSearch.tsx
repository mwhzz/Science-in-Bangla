"use client";
import { useRouter } from "next/navigation";
import { Icon } from "./Icon";
export function HeroSearch() {
  const router = useRouter();
  return (
    <form className="ask" role="search" onSubmit={(e) => { e.preventDefault(); const q = String(new FormData(e.currentTarget).get("q")).trim(); router.push(q ? `/courses/?q=${encodeURIComponent(q)}` : "/courses/"); }}>
      <Icon name="search" /><label className="sr" htmlFor="ask">কী শিখতে চাও?</label>
      <input id="ask" name="q" placeholder="কী শিখতে চাও? যেমন: চুম্বক" autoComplete="off" enterKeyHint="search" />
      <button className="btn">খোঁজো</button>
    </form>
  );
}
