import type { Scene } from "../draw";
import { makeAtom } from "./atom";
import { makeCannon } from "./cannon";
import { makeForest } from "./forest";
import { makeFraction } from "./fraction";
import { makeGenes } from "./genes";
import { makePendulum } from "./pendulum";
import { makePh, THINGS } from "./ph";
import { makeRocket, type RocketP } from "./rocket";
import { tile } from "./sim";
import { makeWheel } from "./wheel";

const no = () => {};
/** ল্যাবের ছোট কার্ডের ছবি: আসল ল্যাবটাই, নিজে নিজে চলে */
export const LAB_TILES: Record<string, Scene> = {
  "lab-pendulum": tile(makePendulum, () => ({ L: 120, place: 2, run: true, force: false, report: no, release: no }), 1.45, 0.25),
  "lab-ph": tile(makePh, (t) => { const turn = Math.floor(t / 3), x = THINGS[[3, 2, 5, 0][turn % 4]]; return { v: x.v, art: x.art, turn, tried: [] }; }, 1.3, 0.04),
  "lab-fraction": tile(makeFraction, (t) => { const n = Math.floor(t / 1.1) % 6; return { d: 6, on: Array.from({ length: n }, (_, i) => i), flip: no }; }, 1.42, 0.29),
  "lab-genes": tile(makeGenes, (t) => ({ ...[{ a: "Tt", b: "Tt" }, { a: "Tt", b: "tt" }][Math.floor(t / 4) % 2], garden: null, planted: 0 })),
  "lab-atom": tile(makeAtom, () => ({ p: 6, n: 6, e: 6, add: no }), 1.7, 0.2),
  "lab-cannon": tile(makeCannon, (t) => { const shot = Math.floor(t / 2.8); return { deg: [38, 52, 62][shot % 3], v: 28, place: 0, shot, target: 77.5, aim: no, landed: no }; }, 1.15, 0.12),
  "lab-wheel": tile(makeWheel, () => ({ deg: 52, run: true, turn: no, hold: no }), 1.2, 0.27),
  "lab-rocket": tile<RocketP>(makeRocket, (t) => ({ t: Math.min(120, (t * 15) % 150), run: false, step: "far", n: 12, tell: no, hold: no, end: no }), 1.32, 0.17),
  "lab-forest": tile(makeForest, () => ({ poke: { id: 0 }, run: true, tell: no }), 1.35, 0),
};
