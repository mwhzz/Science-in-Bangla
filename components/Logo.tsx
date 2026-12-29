import { useId } from "react";
import { SITE } from "@/lib/site";

const RING = "M2 50a48 18.5 0 1 0 96 0a48 18.5 0 1 0-96 0zM6.5 48.4a43.500 13 0 1 1 87 0a43.500 13 0 1 1-87 0z";

/** লোগো: চার বিষয়ের চার আইকন। গাঢ় কালির শরীর, আর প্রতিটায় বিষয়ের এক ফোঁটা রং।
 *  গণিত π, পদার্থবিজ্ঞান পরমাণু, রসায়ন ফ্লাস্ক, জীববিজ্ঞান চারাগাছ। প্রতিটা ১০০×১০০ ঘরে আঁকা। */
export function Mark({ size = 46 }: { size?: number }) {
  const id = "m" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const u = (k: string) => `url(#${id}${k})`;
  const grad = (k: string, a: string, b: string, c: string) => (
    <linearGradient id={id + k} x1=".1" y1="0" x2=".9" y2="1"><stop stopColor={a} /><stop offset=".45" stopColor={b} /><stop offset="1" stopColor={c} /></linearGradient>
  );
  return (
    <svg className="mark-svg" width={size} height={size} viewBox="0 0 216 216" aria-hidden="true">
      <defs>
        <linearGradient id={id + "k"} x1="0" y1="0" x2="60" y2="100" gradientUnits="userSpaceOnUse"><stop stopColor="var(--ink-a)" /><stop offset=".5" stopColor="var(--ink-b)" /><stop offset="1" stopColor="var(--ink-c)" /></linearGradient>
        {grad("m", "#7cc4ff", "#1f6bff", "#2413b8")}{grad("c", "#ff9cc8", "#ee2a86", "#8a0757")}{grad("b", "#c3ee6a", "#22ad3a", "#03592f")}
        <radialGradient id={id + "p"} cx=".34" cy=".28" r=".8"><stop stopColor="#fff3d6" /><stop offset=".2" stopColor="#ffc45c" /><stop offset=".58" stopColor="#f97a10" /><stop offset="1" stopColor="#b82c00" /></radialGradient>
      </defs>
      <g>
        <path fill={u("k")} d="M33 24H47C47 52 43 74 31 88 27 92 18 89 20 82 29 66 32 48 33 24zM60 24H74C73 44 72 56 72 66 72 76 78 78 84 73 88 70 93 75 90 80 85 88 78 91 71 90 61 89 57 81 57 70 57 56 59 42 60 24z" />
        <path fill={u("m")} d="M6 42C10 21 21 12 38 12H88a9 9 0 0 1 0 18H38C28 30 24 34 20 43 17 50 4 50 6 42z" />
        <path d="M13 36C17 23 26 17 38 17H86" stroke="#fff" strokeOpacity=".5" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </g>
      <g transform="translate(116 0)">
        <g className="orbits" fill={u("k")} fillRule="evenodd">{[30, 90, 150].map((a) => <path key={a} d={RING} transform={`rotate(${a} 50 50)`} />)}</g>
        <circle cx="50" cy="50" r="16" fill={u("p")} />
      </g>
      <g transform="translate(0 116)">
        <path fill={u("c")} d="M26 57C36 50 42 62 53 60 63 58 66 52 74.500 57.500L87 78C91 86 87 92 79 92H21C13 92 9 86 13 78z" />
        <path d="M26 57C36 50 42 62 53 60 63 58 66 52 74.500 57.500L78 63C68 58 64 66 53 68 42 69 35 59 22 63.500z" fill="#fff" opacity=".32" />
        <circle className="bub" cx="43" cy="80" r="4.500" fill="#fff" opacity=".9" /><circle className="bub" cx="58" cy="76" r="3" fill="#fff" opacity=".75" />
        <path d="M38.500 9V36L11 79C6 88 12 95 21 95H79C88 95 94 88 89 79L61.500 36V9M30 7H70" fill="none" stroke={u("k")} strokeWidth="6.500" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="translate(116 116)">
        <path fill={u("k")} d="M44.500 84C17 85 4 67 4 40 32 41 48 56 47 80Q45.500 88 48.500 96A3 3 0 0 1 42.600 97Q41.500 90 44.500 84z" />
        <path fill={u("b")} d="M50 78C40 40 57 13 97 5 101 46 86 74 50 78z" />
        <path d="M50 78C60 52 75 34 97 5 101 46 86 74 50 78z" fill="#03592f" opacity=".34" />
      </g>
    </svg>
  );
}

/** আইকন আর নাম একসঙ্গে। নামের শেষ শব্দটা মোটা হয়। */
export function Logo({ size }: { size?: number }) {
  const words = SITE.name.split(" "), last = words.pop();
  return <><Mark size={size} /><span className="word">{words.join(" ")} <b>{last}</b></span></>;
}
