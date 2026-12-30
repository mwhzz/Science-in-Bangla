"use client";
import { useEffect } from "react";

/** নিচের অংশগুলো (globals.css-এর content-visibility) পাতা দেখা যাওয়ার পর অবসরে একটা একটা করে সাজিয়ে রাখে, যাতে স্ক্রলের সময় হঠাৎ না আটকায় */
export function Settle() {
  useEffect(() => {
    const list = [...document.querySelectorAll<HTMLElement>("main > .sec")].filter((e) => getComputedStyle(e).contentVisibility === "auto");
    const can = typeof window.requestIdleCallback === "function"; // পুরোনো Safari-তে নেই
    const idle = (f: () => void): number => (can ? requestIdleCallback(f, { timeout: 1500 }) : Number(setTimeout(f, 120)));
    let id = 0, off = false;
    const next = () => { const e = list.shift(); if (!e || off) return; e.style.contentVisibility = "visible"; id = idle(next); };
    const start = setTimeout(() => { id = idle(next); }, 700);
    return () => { off = true; clearTimeout(start); if (can) cancelIdleCallback(id); else clearTimeout(id); };
  }, []);
  return null;
}
