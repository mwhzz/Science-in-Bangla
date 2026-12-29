import type { Scene } from "../draw";
import { makeAtom } from "./atom";
import { makeCannon } from "./cannon";
import { ISLES, LOST, makeCoord, type CoordP } from "./coord";
import { makeForest } from "./forest";
import { makeFourier, series, type FourierP } from "./fourier";
import { makeFraction } from "./fraction";
import { makeGenes } from "./genes";
import { makePendulum } from "./pendulum";
import { makePh, THINGS } from "./ph";
import { makeRocket, type RocketP } from "./rocket";
import { makeSatellite } from "./satellite";
import { makeSignal, type SignalP } from "./signal";
import { makeDoppler, type DopplerP } from "./doppler";
import { makeClock, type TimeP } from "./clock";
import { makeQuanta, type QuantaP } from "./quanta";
import { makeGravity, type GravityP } from "./gravity";
import { makePlasma, type PlasmaP } from "./plasma";
import { makeMotion, type MotionP } from "./motion";
import { makeForce, type ForceP } from "./force";
import { makeFlight, type FlightP } from "./flight";
import { makeHeat, type HeatP } from "./heat";
import { makeThrust, type ThrustP } from "./thrust";
import { makeAir, type AirP } from "./air";
import { makeFluid, type FluidP } from "./fluid";
import { makeMagnet, type MagnetP } from "./magnet";
import { makeRadio, type RadioP } from "./radio";
import { makeShake, type ShakeP } from "./shake";
import { makeGas, type GasP } from "./gas";
import { makeLight, type LightP } from "./light";
import { makeLens, type LensP } from "./lens";
import { makeStress, type StressP } from "./stress";
import { tile } from "./sim";
import { makeBox } from "./box";
import { makeGalton } from "./galton";
import { makeMatrix, type Mat } from "./matrix";
import { makeNewton, next } from "./newton";
import { makeHill, type HillP } from "./partial";
import { makeScale } from "./scale";
import { makeTea, type TeaP } from "./tea";
import { makeWheel } from "./wheel";

const no = () => {};
const TURNS: Mat[] = [[1, 0, 0, 1], [1, 1, 0, 1], [0, -1, 1, 0], [1.5, 0, 0, 1.5], [-1, 0, 0, 1]];
const NEAR = [[1.6]]; for (let i = 0; i < 3; i++) NEAR.push([...NEAR[i], next(2, NEAR[i][i])]);
/** ল্যাবের ছোট কার্ডের ছবি: আসল ল্যাবটাই, নিজে নিজে চলে */
export const LAB_TILES: Record<string, Scene> = {
  "lab-pendulum": tile(makePendulum, () => ({ L: 120, place: 2, run: true, force: false, report: no, release: no }), 1.45, 0.25),
  "lab-ph": tile(makePh, (t) => { const turn = Math.floor(t / 3), x = THINGS[[3, 2, 5, 0][turn % 4]]; return { v: x.v, art: x.art, turn, tried: [] }; }, 1.3, 0.04),
  "lab-fraction": tile(makeFraction, (t) => { const n = Math.floor(t / 1.1) % 6; return { d: 6, on: Array.from({ length: n }, (_, i) => i), flip: no }; }, 1.42, 0.29),
  "lab-genes": tile(makeGenes, (t) => ({ ...[{ a: "Tt", b: "Tt" }, { a: "Tt", b: "tt" }][Math.floor(t / 4) % 2], garden: null, planted: 0 })),
  "lab-atom": tile(makeAtom, () => ({ p: 6, n: 6, e: 6, add: no }), 1.7, 0.2),
  "lab-cannon": tile(makeCannon, (t) => { const shot = Math.floor(t / 2.8); return { deg: [38, 52, 62][shot % 3], v: 28, place: 0, shot, target: 77.5, aim: no, landed: no }; }, 1.15, 0.12),
  "lab-fluid": tile<FluidP>(makeFluid, () => ({ step: "pipe", at: 48, pick: 1, run: true, set: no }), 1.15, 0),
  "lab-air": tile<AirP>(makeAir, () => ({ step: "drag", at: 80, pick: 1, run: true, set: no }), 1.3, 0),
  "lab-light": tile<LightP>(makeLight, (t) => ({ step: "out", mat: 1, deg: 38 - 20 * Math.cos(t * 0.7), run: true, aim: no }), 1.02, -0.17),
  "lab-lens": tile<LensP>(makeLens, (t) => ({ step: "one", at: 31 - 7 * Math.cos(t * 0.7), pick: 1, run: true, set: no }), 1.5, -0.02),
  "lab-gas": tile<GasP>(makeGas, (t) => ({ step: "float", at: 400 - 170 * Math.cos(t * 0.8), n: 1.5, run: true, set: no, tell: no }), 1.04, -0.06),
  "lab-doppler": tile<DopplerP>(makeDoppler, () => ({ step: "pass", kmh: 480, run: true, hear: no, tell: no }), 1.1, -0.02),
  "lab-motion": tile<MotionP>(makeMotion, () => ({ step: "gain", at: 3, pick: 0, auto: true, go: 0, set: no, hold: no, tell: no }), 1.1, 0),
  "lab-force": tile<ForceP>(makeForce, () => ({ step: "hit", at: 4, pick: 0, run: true, set: no }), 1.3, 0),
  "lab-stress": tile<StressP>(makeStress, () => ({ step: "pull", at: 32, pick: 0, run: true, set: no }), 1.25, 0.02),
  "lab-flight": tile<FlightP>(makeFlight, (t) => ({ step: "wing", at: Math.round(6 - 4 * Math.cos(t * 0.8)), pick: 1, run: true, set: no }), 1.5, 0),
  "lab-heat": tile<HeatP>(makeHeat, () => ({ step: "engine", at: 700, pick: 1, run: true, set: no, tell: no }), 1.15, 0.05),
  "lab-thrust": tile<ThrustP>(makeThrust, () => ({ step: "lift", at: 2600, pick: 1, run: true, set: no }), 1.2, 0),
  "lab-magnet": tile<MagnetP>(makeMagnet, () => ({ step: "shake", at: 1.5, n: 400, metal: 2, run: true, kick: 0, hold: no, tell: no }), 1.12, -0.04),
  "lab-radio": tile<RadioP>(makeRadio, (t) => ({ step: "talk", at: 7 - 1.6 * Math.cos(t * 0.6), pick: 1, run: true, set: no }), 1.1, 0),
  "lab-shake": tile<ShakeP>(makeShake, () => ({ step: "bridge", at: 0, pick: 1, run: true, set: no }), 1.15, 0),
  "lab-clock": tile<TimeP>(makeClock, () => ({ step: "tick", at: 80, pick: 0, run: true }), 1.5, 0),
  "lab-plasma": tile<PlasmaP>(makePlasma, () => ({ step: "engine", at: 1100, pick: 0, run: true, set: no }), 1.25, 0),
  "lab-gravity": tile<GravityP>(makeGravity, () => ({ step: "bend", at: 2.9, pick: 0, run: true, set: no }), 1.2, 0),
  "lab-quanta": tile<QuantaP>(makeQuanta, () => ({ step: "slits", at: 160, pick: 0, run: true, set: no }), 1.2, 0),
  "lab-coord": tile<CoordP>(makeCoord, (t) => { const [x, y] = [[3, 2], [-3, 3], [-2, -3], [4, -2]][Math.floor(t / 2.4) % 4]; return { step: "place", x, y, isle: ISLES[0], lost: LOST[0], set: no }; }, 1.15, 0),
  "lab-wheel": tile(makeWheel, () => ({ deg: 52, run: true, turn: no, hold: no }), 1.2, 0.27),
  "lab-rocket": tile<RocketP>(makeRocket, (t) => ({ t: Math.min(120, (t * 15) % 150), run: false, step: "far", n: 12, tell: no, hold: no, end: no }), 1.32, 0.17),
  "lab-fourier": tile<FourierP>(makeFourier, (t) => { const at = 1 + (Math.floor(t / 1.6) % 6); return { step: "join", mix: series("square", at), shape: "square", at, seen: [], run: true, set: no }; }, 1.04, 0),
  "lab-signal": tile<SignalP>(makeSignal, (t) => ({ step: "sample", at: [6, 9, 11, 16][Math.floor(t / 1.8) % 4], f: 4, noise: 0, run: true }), 1.04, 0),
  "lab-satellite": tile(makeSatellite, (t) => ({ on: true, brake: 14, kick: Math.floor(t / 6), tell: no }), 1.02, -0.07),
  "lab-scale": tile(makeScale, (t) => { const k = Math.min(3, Math.floor(t % 7)), one = t % 7 > 4 && t % 7 < 5; return { a: 1, b: 3 - k, c: 10 - k + (one && k < 3 ? 1 : 0), x: 7, take: no }; }, 1.02, 0.02),
  "lab-tea": tile<TeaP>(makeTea, (t) => ({ t: Math.min(60, (t * 7) % 75), run: false, cup: "open", tell: no, hold: no, end: no }), 1.3, 0.12),
  "lab-matrix": tile(makeMatrix, (t) => ({ m: TURNS[Math.floor(t / 2) % TURNS.length], set: no }), 1.22, -0.02),
  "lab-newton": tile(makeNewton, (t) => ({ n: 2, d: NEAR[Math.floor(t / 1.8) % 3], set: no }), 1.05, 0.05),
  "lab-galton": tile(makeGalton, (t) => ({ p: 50, want: Math.floor(t / 2) * 25, wipe: Math.floor(t / 30), tell: no }), 1.1, 0.02),
  "lab-partial": tile<HillP>(makeHill, (t) => ({ step: "x", x: Math.round(0.5 - 3.6 * Math.cos(t * 0.8)), y: -2, pour: 0, set: no }), 1.15, 0.06),
  "lab-box": tile(makeBox, (t) => ({ x: 5 - 3.6 * Math.cos(t * 0.7), w: 30, h: 30, set: no }), 1.3, 0.05),
  "lab-forest": tile(makeForest, () => ({ poke: { id: 0 }, run: true, tell: no }), 1.35, 0),
};
