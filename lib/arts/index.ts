import type { Scene } from "../draw";
import { BIOLOGY } from "./biology";
import { CHEMISTRY } from "./chemistry";
import { MATH } from "./math";
import { PHYSICS } from "./physics";
import { LAB_TILES } from "../labs";

/** কোর্সের ছবি: নামটা content/-এর `art`-এ লেখা থাকে। নতুন ছবি আঁকলে বিষয়ের ফাইলে যোগ করলেই হবে। */
export const ARTS: Record<string, Scene> = { ...MATH, ...PHYSICS, ...CHEMISTRY, ...BIOLOGY, ...LAB_TILES };
/** স্থির অবস্থায় যে মুহূর্তটা দেখাবে */
export const ART_START: Record<string, number> = { count: 2.4, pie: 3.2, triangle: 1, curve: 1.4, primes: 5, compass: 5, motion: 2, heat: 6, flask: 6.9, table: 6.4, "lab-fraction": 3.5, "lab-ph": 0.5, "lab-genes": 0.5 };
