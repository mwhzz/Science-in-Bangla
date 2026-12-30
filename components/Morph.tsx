"use client";
import { NearLink as Link } from "./NearLink";
import { usePathname } from "next/navigation";
import { Fragment, useLayoutEffect, useRef, useState, ViewTransition } from "react";

// নতুন পাতার ছবি তুলতে ১৫০ms-এর বেশি লাগলে ডিভাইসটা দুর্বল: এরপর থেকে নড়াচড়া ছাড়াই পাতা বদলায়
let slow = false;

/** পাতা বদলালে পুরোনোটা মিলিয়ে যায়, নতুনটা একটু উঠে আসে (motion-page.css)। একই পাতায় ফিল্টার বা # বদলালে কিছু হয় না */
export function PageMotion({ children }: { children: React.ReactNode }) {
  const path = usePathname(), wake = useState(0)[1], at = useRef(0), kind = slow ? "none" : "page";
  useLayoutEffect(() => {
    at.current = performance.now();
    // লেখা না থাকলে React ধরে নেয় পাতার বাকিটা বদলায়নি, আর root-এর নড়াচড়া বাতিল করে দেয়
    document.documentElement.style.viewTransitionName = "root";
  }, [path]);
  const enter = () => {
    slow = performance.now() - at.current > 150;
    // React নতুন পাতার effect গুলো নড়াচড়া শেষ হওয়া পর্যন্ত আটকে রাখে; একটা ছোট আপডেট দিলে ছবি আঁকা তখনই শুরু হয়
    wake((n) => n + 1);
    // নড়াচড়ার মাঝে কেউ আবার চাপ দিলে সঙ্গে সঙ্গে শেষ, যাতে চাপটা আসল বোতামে পৌঁছায়
    const end = () => document.getAnimations().forEach((a) => { if ((a.effect as KeyframeEffect | null)?.pseudoElement?.startsWith("::view-transition")) a.finish(); });
    document.addEventListener("pointerdown", end, { capture: true, once: true });
    return () => document.removeEventListener("pointerdown", end, true);
  };
  // পুরো পাতায় নাম দিলে ব্রাউজারকে হাজার হাজার পিক্সেলের ছবি তুলতে হয়, পাতা খুলতে দেরি হয়। তাই নাম পায় একটা ফাঁকা চিহ্ন, আর নড়ে শুধু পর্দায় যেটুকু দেখা যাচ্ছে (root)
  return <Fragment key={path}><ViewTransition enter={kind} exit={kind} default="none" onEnter={enter}><i className="page-mark" aria-hidden="true" /></ViewTransition>{children}</Fragment>;
}

/** একই জিনিস দুই পাতায়: এক নামের দুটো ছবি একটা থেকে আরেকটায় বড় হয় */
export const Morph = ({ name, children }: { name?: string; children: React.ReactNode }) => <ViewTransition name={name} share={slow ? "none" : "morph"} default="none">{children}</ViewTransition>;

// এক কোর্স এক পাতায় দুবার থাকতে পারে, আর এক নাম দুবার থাকলে পুরো বদলটাই ভেঙে যায়। তাই নাম পায় শুধু যে কার্ডে চাপ পড়ল
let drop = () => {};
export function usePick(name: string) {
  const [on, set] = useState(false);
  const pick = (e: React.MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; drop(); drop = () => set(false); set(true);
    // সূত্রের ফন্ট নতুন পাতায় গিয়ে চাইলে React নড়াচড়া শুরু করতে সেটার জন্য অপেক্ষা করে; আগেই চাইলে করে না
    document.fonts.load("1em KaTeX_Main").catch(() => {});
  };
  return [on ? name : undefined, pick] as const;
}
export function MorphLink({ name, ...rest }: { name: string } & React.ComponentProps<typeof Link>) {
  const [on, pick] = usePick(name);
  return <Morph name={on}><Link {...rest} onClick={pick} /></Morph>;
}
