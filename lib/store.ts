"use client";
import { useMemo, useSyncExternalStore } from "react";
import { QUIZ_PASS } from "./site";

// সাইটটা GitHub Pages-এ চলে, সার্ভার নেই। তাই সবকিছু এই ব্রাউজারের localStorage-এ থাকে।
// পরে আসল অ্যাকাউন্ট/পেমেন্ট যোগ করতে চাইলে শুধু এই ফাইলটাই বদলাতে হবে।

export type State = {
  name: string;
  level: string;
  cart: string[];
  saved: string[];
  enrolled: Record<string, number>;
  done: Record<string, number>;
  scores: Record<string, number>;
  /** ল্যাবের শেষ করা চ্যালেঞ্জ: "ph/0" */
  goals: string[];
  /** শেষ খোলা ল্যাব আগে */
  labs: string[];
};
const EMPTY: State = { name: "", level: "", cart: [], saved: [], enrolled: {}, done: {}, scores: {}, goals: [], labs: [] };
const KEY = "banglay-biggan-v1";

// নষ্ট বা পুরোনো ডেটায় পাতা যেন না ভাঙে: যে ঘরের ধরন মেলে শুধু সেটাই নেয়
const words = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === "string") : []);
const nums = (v: unknown) => Object.fromEntries(v && typeof v === "object" && !Array.isArray(v) ? Object.entries(v).filter(([, n]) => Number.isFinite(n)) : []);
export const clean = (d: unknown): State => {
  const o = (d && typeof d === "object" ? d : {}) as Record<string, unknown>;
  return Object.fromEntries(Object.entries(EMPTY).map(([k, e]) => [k, typeof e === "string" ? (typeof o[k] === "string" ? o[k] : "") : Array.isArray(e) ? words(o[k]) : nums(o[k])])) as State;
};

let cache: State | null = null;
const subs = new Set<() => void>();

function read(): State {
  if (cache) return cache;
  try {
    cache = clean(JSON.parse(localStorage.getItem(KEY) || "{}"));
  } catch {
    cache = EMPTY;
  }
  return cache!;
}
function write(fn: (s: State) => Partial<State>) {
  cache = { ...read(), ...fn(read()) };
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* প্রাইভেট মোডে সেভ না-ও হতে পারে */ }
  subs.forEach((f) => f());
}
function subscribe(f: () => void) {
  subs.add(f);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; f(); } };
  window.addEventListener("storage", onStorage);
  return () => { subs.delete(f); window.removeEventListener("storage", onStorage); };
}

export const useStore = () => useSyncExternalStore(subscribe, read, () => EMPTY);
const noop = () => () => {};
/** প্রথম রেন্ডারে false, ব্রাউজারে লোড হওয়ার পর true */
export const useReady = () => useSyncExternalStore(noop, () => true, () => false);

const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export const actions = {
  profile: (name: string, level: string) => write(() => ({ name: name.trim(), level })),
  addToCart: (slug: string) => write((s) => ({ cart: s.cart.includes(slug) ? s.cart : [...s.cart, slug] })),
  removeFromCart: (slug: string) => write((s) => ({ cart: s.cart.filter((x) => x !== slug) })),
  toggleSaved: (slug: string) => write((s) => ({ saved: toggle(s.saved, slug) })),
  enroll: (slugs: string[]) => write((s) => ({
    enrolled: { ...Object.fromEntries(slugs.map((x) => [x, Date.now()])), ...s.enrolled },
    cart: s.cart.filter((x) => !slugs.includes(x)),
  })),
  finish: (id: string) => write((s) => ({ done: { ...s.done, [id]: s.done[id] ?? Date.now() } })),
  unfinish: (id: string) => write((s) => {
    const done = { ...s.done };
    delete done[id];
    return { done };
  }),
  score: (id: string, pct: number) => write((s) => ({
    scores: { ...s.scores, [id]: Math.max(pct, s.scores[id] ?? 0) },
    done: pct >= QUIZ_PASS ? { ...s.done, [id]: s.done[id] ?? Date.now() } : s.done,
  })),
  goal: (id: string) => write((s) => (s.goals.includes(id) ? {} : { goals: [...s.goals, id] })),
  openLab: (id: string) => write((s) => (s.labs[0] === id ? {} : { labs: [id, ...s.labs.filter((x) => x !== id)].slice(0, 8) })),
  reset: () => write(() => EMPTY),
};

/** একটা কোর্সে কতগুলো পাঠ শেষ */
export function useProgress(slug: string, total: number) {
  const { done } = useStore();
  return useMemo(() => {
    const n = Math.min(total, Object.keys(done).filter((k) => k.startsWith(slug + "/")).length);
    return { n, pct: total ? Math.round((n / total) * 100) : 0 };
  }, [done, slug, total]);
}
