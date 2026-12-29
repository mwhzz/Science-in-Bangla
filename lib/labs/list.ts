import { LABS, subjectOf, type LabId, type SubjectId } from "../site";

/** ল্যাবগুলো সহজ নামের দলে ভাগ করা। আগের-পরের ল্যাবও চলে এই ক্রমে */
export const LAB_GROUPS: { subject: SubjectId; name: string; ids: LabId[] }[] = [
  { subject: "physics", name: "গতি ও বল", ids: ["motion", "cannon", "force", "pendulum", "shake", "stress"] },
  { subject: "physics", name: "পানি, বাতাস ও উড়ান", ids: ["flight", "air", "fluid", "thrust"] },
  { subject: "physics", name: "আলো ও শব্দ", ids: ["light", "lens", "doppler"] },
  { subject: "physics", name: "তাপ, বিদ্যুৎ ও চুম্বক", ids: ["magnet", "radio", "gas", "heat", "plasma"] },
  { subject: "physics", name: "মহাকাশ ও কোয়ান্টাম", ids: ["gravity", "clock", "quanta"] },
  { subject: "chemistry", name: "পরমাণু ও অ্যাসিড-ক্ষার", ids: ["ph", "atom"] },
  { subject: "biology", name: "জিন ও বনের প্রাণী", ids: ["forest", "genes"] },
  { subject: "math", name: "সংখ্যা, সমীকরণ ও সম্ভাবনা", ids: ["fraction", "scale", "galton", "newton", "matrix"] },
  { subject: "math", name: "জ্যামিতি ও ঢেউ", ids: ["coord", "wheel", "fourier", "signal"] },
  { subject: "math", name: "কত দ্রুত বদলায়", ids: ["rocket", "box", "tea", "partial", "satellite"] },
];
export type LabInfo = (typeof LABS)[number];
export const labOf = (id: string) => LABS.find((l) => l.id === id);
export const LAB_ORDER = LAB_GROUPS.flatMap((g) => g.ids);
/** প্রতিটি ল্যাবে তিনটা করে চ্যালেঞ্জ */
export const GOALS_EACH = 3;

const text = (id: LabId, group: string) => { const l = labOf(id)!, s = subjectOf(l.subject); return `${l.name} ${l.blurb} ${l.branch} ${group} ${s.name} ${s.en} ${id}`.toLowerCase(); };
/** খোঁজার শব্দ আর বিষয় মিলিয়ে দলগুলো ছেঁকে দেয়, খালি দল বাদ */
export function findLabs(q: string, subject = "") {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return LAB_GROUPS.filter((g) => !subject || g.subject === subject)
    .map((g) => ({ ...g, ids: g.ids.filter((id) => { const t = text(id, g.name); return words.every((w) => t.includes(w)); }) }))
    .filter((g) => g.ids.length);
}
