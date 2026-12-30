import dynamic from "next/dynamic";
import { setZoom, type C, type Scene, type Stage } from "./draw";
import type { LabId, SubjectId } from "./site";

/** দৃশ্যের তালিকা। আঁকার কোড ভারী, তাই এখানে শুধু ঠিকানা থাকে; যার ছবি লাগে তার কোডটুকুই তখন নামে।
 *  হিরোর চারটা arts/hero.ts-এ, কোর্সের ছবি বিষয় ধরে arts/-এ, ল্যাবের ছবি (lab-*) যার যার ল্যাবের ফাইলে (TILE)। */
type Pack = Record<string, Scene>;
type ArtId = keyof (typeof import("./arts/math"))["MATH"] | keyof (typeof import("./arts/physics"))["PHYSICS"] | keyof (typeof import("./arts/chemistry"))["CHEMISTRY"] | keyof (typeof import("./arts/biology"))["BIOLOGY"];

/** কোর্সের কোন ছবি কোন বিষয়ের ফাইলে। নতুন ছবি আঁকলে এখানেও লিখতে হবে, না লিখলে টাইপ চেক ধরবে */
const ART: Record<ArtId, SubjectId> = {
  count: "math", pie: "math", balance: "math", triangle: "math", curve: "math", primes: "math", compass: "math", galton: "math",
  daynight: "physics", magnet: "physics", motion: "physics", quantum: "physics", energy: "physics", sound: "physics", heat: "physics", space: "physics",
  colors: "chemistry", atom: "chemistry", flask: "chemistry", benzene: "chemistry", table: "chemistry", lattice: "chemistry", reaction: "chemistry",
  sprout: "biology", heart: "biology", cell: "biology", dna: "biology", butterfly: "biology", microbes: "biology", pyramid: "biology",
};
type Group = SubjectId | "hero";
const PACKS = {} as Record<Group, () => Promise<Pack>>, Nil = () => null;
const own = (g: Group, get: () => Promise<Pack>) => { PACKS[g] = get; return () => bring(g, get).then(() => Nil); };
/** বড় ছবির সঙ্গে বসে, নিজে কিছু আঁকে না: dynamic() পাতার HTML-এ preload লিংক রাখে, তাই কোডটা শুরু থেকেই নামে।
 *  import()-টা এখানেই একবার লেখা; আলাদা করে আরেক জায়গায় লিখলে বান্ডলার আরেকটা কপি বানায় আর একই কোড দুবার নামে */
export const WARM: Record<string, React.ComponentType> = {
  hero: dynamic(own("hero", () => import("./arts/hero").then((m) => m.HERO))),
  math: dynamic(own("math", () => import("./arts/math").then((m) => m.MATH))),
  physics: dynamic(own("physics", () => import("./arts/physics").then((m) => m.PHYSICS))),
  chemistry: dynamic(own("chemistry", () => import("./arts/chemistry").then((m) => m.CHEMISTRY))),
  biology: dynamic(own("biology", () => import("./arts/biology").then((m) => m.BIOLOGY))),
};
const LAB: Record<LabId, () => Promise<{ TILE: Scene }>> = {
  motion: () => import("./labs/motion"),
  cannon: () => import("./labs/cannon"),
  force: () => import("./labs/force"),
  pendulum: () => import("./labs/pendulum"),
  shake: () => import("./labs/shake"),
  stress: () => import("./labs/stress"),
  flight: () => import("./labs/flight"),
  air: () => import("./labs/air"),
  fluid: () => import("./labs/fluid"),
  thrust: () => import("./labs/thrust"),
  light: () => import("./labs/light"),
  lens: () => import("./labs/lens"),
  doppler: () => import("./labs/doppler"),
  magnet: () => import("./labs/magnet"),
  radio: () => import("./labs/radio"),
  gas: () => import("./labs/gas"),
  heat: () => import("./labs/heat"),
  plasma: () => import("./labs/plasma"),
  gravity: () => import("./labs/gravity"),
  clock: () => import("./labs/clock"),
  quanta: () => import("./labs/quanta"),
  ph: () => import("./labs/ph"),
  atom: () => import("./labs/atom"),
  forest: () => import("./labs/forest"),
  genes: () => import("./labs/genes"),
  fraction: () => import("./labs/fraction"),
  scale: () => import("./labs/scale"),
  galton: () => import("./labs/galton"),
  newton: () => import("./labs/newton"),
  matrix: () => import("./labs/matrix"),
  coord: () => import("./labs/coord"),
  wheel: () => import("./labs/wheel"),
  fourier: () => import("./labs/fourier"),
  signal: () => import("./labs/signal"),
  rocket: () => import("./labs/rocket"),
  box: () => import("./labs/box"),
  tea: () => import("./labs/tea"),
  partial: () => import("./labs/partial"),
  satellite: () => import("./labs/satellite"),
};

/** কোন মুহূর্ত থেকে শুরু করলে ছবিটা সবচেয়ে গোছানো দেখায় */
const START: Record<string, number> = { math: 8.3, count: 2.4, pie: 3.2, triangle: 1, curve: 1.4, primes: 5, compass: 5, motion: 2, flask: 6.9, table: 6.4, "lab-fraction": 3.5, "lab-ph": 0.5, "lab-genes": 0.5 };
export const startOf = (id: string) => START[id] ?? 6;

const SUBJECTS = ["math", "physics", "chemistry", "biology"];
/** দৃশ্যটা কোন দলের ফাইলে: "hero", কোনো বিষয়, বা ল্যাবের নিজের নাম */
export const packOf = (id: string) => (id.startsWith("lab-") ? id : ART[id as ArtId] ?? (SUBJECTS.includes(id) ? "hero" : undefined));

const ready: Pack = {}, going = new Map<string, Promise<boolean>>();
const has = (id: string) => Object.hasOwn(ready, id);
/** একটা দলের কোড নামায়; একই সঙ্গে কয়েকজন চাইলেও একবারই */
function bring(g: string, get: () => Promise<Pack>): Promise<boolean> {
  let p = going.get(g);
  if (!p) going.set(g, (p = get().then((m) => { Object.assign(ready, m); return true; }).catch(() => { going.delete(g); return false; })));
  return p;
}
/** দৃশ্যের কোড নামায়। একবার নামলে মনে থাকে; না নামলে false, পরে আবার চাওয়া যায় */
export function loadScene(id: string): Promise<boolean> {
  const g = packOf(id), lab = LAB[id.slice(4) as LabId]; if (has(id)) return Promise.resolve(true);
  if (!g || (g === id && !lab)) return Promise.resolve(false);
  return bring(g, g === id ? () => lab().then((m) => ({ [id]: m.TILE })) : PACKS[g as Group]).then(() => has(id));
}
export const hasScene = has;
export function drawScene(id: string, c: C, f: Stage, t: number) { setZoom(f.zoom); c.save(); ready[id](c, f, t); c.restore(); }
