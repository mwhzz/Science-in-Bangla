"use client";
import dynamic from "next/dynamic";
import { Suspense, useState, useSyncExternalStore } from "react";
import { LABS, type LabId } from "@/lib/site";

/** নেট গেলে বা ফাইল না এলে পাতা ভাঙে না, একটু পরপর আবার চায়; ততক্ষণ সার্ভারের HTML বা খালি মঞ্চটা থাকে */
const keep = <T,>(get: () => Promise<T>, wait = 1500): Promise<T> => get().catch(() => new Promise<T>((ok) => setTimeout(() => ok(keep(get, Math.min(wait * 2, 30000))), wait)));

// প্রতিটা ল্যাব আলাদা ফাইল: যে পাতায় যে ল্যাব, শুধু সেটুকুই নামে। import() সরাসরি dynamic()-এর ভেতরে লেখা চাই, না হলে preload লিংক বসে না
const MAP: Record<LabId, React.ComponentType> = {
  ph: dynamic(() => keep(() => import("./labs/PhLab").then((m) => m.PhLab))),
  pendulum: dynamic(() => keep(() => import("./labs/PendulumLab").then((m) => m.PendulumLab))),
  fraction: dynamic(() => keep(() => import("./labs/FractionLab").then((m) => m.FractionLab))),
  genes: dynamic(() => keep(() => import("./labs/GenesLab").then((m) => m.GenesLab))),
  atom: dynamic(() => keep(() => import("./labs/AtomLab").then((m) => m.AtomLab))),
  cannon: dynamic(() => keep(() => import("./labs/CannonLab").then((m) => m.CannonLab))),
  light: dynamic(() => keep(() => import("./labs/LightLab").then((m) => m.LightLab))),
  lens: dynamic(() => keep(() => import("./labs/LensLab").then((m) => m.LensLab))),
  gas: dynamic(() => keep(() => import("./labs/GasLab").then((m) => m.GasLab))),
  doppler: dynamic(() => keep(() => import("./labs/DopplerLab").then((m) => m.DopplerLab))),
  motion: dynamic(() => keep(() => import("./labs/MotionLab").then((m) => m.MotionLab))),
  force: dynamic(() => keep(() => import("./labs/ForceLab").then((m) => m.ForceLab))),
  stress: dynamic(() => keep(() => import("./labs/StressLab").then((m) => m.StressLab))),
  flight: dynamic(() => keep(() => import("./labs/FlightLab").then((m) => m.FlightLab))),
  heat: dynamic(() => keep(() => import("./labs/HeatLab").then((m) => m.HeatLab))),
  thrust: dynamic(() => keep(() => import("./labs/ThrustLab").then((m) => m.ThrustLab))),
  fluid: dynamic(() => keep(() => import("./labs/FluidLab").then((m) => m.FluidLab))),
  air: dynamic(() => keep(() => import("./labs/AirLab").then((m) => m.AirLab))),
  magnet: dynamic(() => keep(() => import("./labs/MagnetLab").then((m) => m.MagnetLab))),
  radio: dynamic(() => keep(() => import("./labs/RadioLab").then((m) => m.RadioLab))),
  shake: dynamic(() => keep(() => import("./labs/ShakeLab").then((m) => m.ShakeLab))),
  clock: dynamic(() => keep(() => import("./labs/ClockLab").then((m) => m.ClockLab))),
  quanta: dynamic(() => keep(() => import("./labs/QuantaLab").then((m) => m.QuantaLab))),
  gravity: dynamic(() => keep(() => import("./labs/GravityLab").then((m) => m.GravityLab))),
  plasma: dynamic(() => keep(() => import("./labs/PlasmaLab").then((m) => m.PlasmaLab))),
  wheel: dynamic(() => keep(() => import("./labs/WheelLab").then((m) => m.WheelLab))),
  coord: dynamic(() => keep(() => import("./labs/CoordLab").then((m) => m.CoordLab))),
  scale: dynamic(() => keep(() => import("./labs/ScaleLab").then((m) => m.ScaleLab))),
  tea: dynamic(() => keep(() => import("./labs/TeaLab").then((m) => m.TeaLab))),
  matrix: dynamic(() => keep(() => import("./labs/MatrixLab").then((m) => m.MatrixLab))),
  newton: dynamic(() => keep(() => import("./labs/NewtonLab").then((m) => m.NewtonLab))),
  galton: dynamic(() => keep(() => import("./labs/GaltonLab").then((m) => m.GaltonLab))),
  box: dynamic(() => keep(() => import("./labs/BoxLab").then((m) => m.BoxLab))),
  rocket: dynamic(() => keep(() => import("./labs/RocketLab").then((m) => m.RocketLab))),
  partial: dynamic(() => keep(() => import("./labs/PartialLab").then((m) => m.PartialLab))),
  fourier: dynamic(() => keep(() => import("./labs/FourierLab").then((m) => m.FourierLab))),
  signal: dynamic(() => keep(() => import("./labs/SignalLab").then((m) => m.SignalLab))),
  satellite: dynamic(() => keep(() => import("./labs/SatelliteLab").then((m) => m.SatelliteLab))),
  forest: dynamic(() => keep(() => import("./labs/ForestLab").then((m) => m.ForestLab))),
};

/** কোড আসার আগের খালি মঞ্চ: আসলটার মতোই মাপ, তাই পাতা লাফায় না */
const Blank = ({ id }: { id: LabId }) => {
  const s = LABS.find((l) => l.id === id)!.subject;
  return <div className={`labbox s-${s}`} aria-hidden="true"><div className="lab" data-tall={id === "atom" || undefined}><span className={`hero-bg bg-${s}`} data-now /><div className="hero-art" /><div className="ctrl" style={{ minHeight: 470 }} /></div></div>;
};

const none = () => () => {};
/** পাতার HTML-এ ল্যাবটা আগে থেকেই থাকলে Suspense লাগে না (দিলে React বড় HTML-টা লুকিয়ে শেষে পাঠায়)। পরে বসলে খালি মঞ্চটা দেখায় */
export function Lab({ id }: { id: LabId }) {
  const C = MAP[id], html = useSyncExternalStore(none, () => false, () => true), [first] = useState(html);
  return first ? <C /> : <Suspense fallback={<Blank id={id} />}><C /></Suspense>;
}

// সব ল্যাবের একই মঞ্চ আর হাতিয়ার এখানেই থাকুক, নইলে প্রতিটা ল্যাবের ফাইলে একটা করে কপি ঢোকে
export { LabStage } from "./LabStage";
export { useGoals } from "./lab-kit";
