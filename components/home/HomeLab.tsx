import { labTex } from "@/lib/lab-tex";
import type { LabId } from "@/lib/site";
import { LabTexProvider } from "../LabTex";
import { HomeLabView } from "./HomeLabView";

/** হোমের ল্যাব: চার বিষয় থেকে একটা করে। ফর্মুলা সার্ভারে তৈরি হয়, তাই এই মোড়কটা সার্ভারের */
const TASTE: LabId[] = ["ph", "magnet", "galton", "forest"];
export const HomeLab = () => <LabTexProvider value={labTex(...TASTE)}><HomeLabView ids={TASTE} /></LabTexProvider>;
