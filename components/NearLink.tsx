"use client";
import Link from "next/link";
import { useState } from "react";

/** লম্বা তালিকার লিংক: পর্দায় এলেই নয়, মাউস, ফোকাস বা আঙুল কাছে এলে তবেই পাতাটা আগে নামে। প্রধান মেনু আর বড় বোতামে সাধারণ Link */
export function NearLink({ onMouseEnter, onFocus, onTouchStart, ...rest }: React.ComponentProps<typeof Link>) {
  const [near, set] = useState(false);
  return <Link {...rest} prefetch={near ? null : false} onMouseEnter={(e) => { set(true); onMouseEnter?.(e); }} onFocus={(e) => { set(true); onFocus?.(e); }} onTouchStart={(e) => { set(true); onTouchStart?.(e); }} />;
}
