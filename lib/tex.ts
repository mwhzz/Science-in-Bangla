import "server-only";
import katex from "katex";
import "katex/contrib/mhchem";

// বিল্ডের সময়ই ফর্মুলা HTML হয়ে যায়, তাই ব্রাউজারে KaTeX-এর কোড পাঠাতে হয় না।
//   $F = ma$        লেখার ভেতরে ফর্মুলা
//   $$x = 5$$       আলাদা লাইনে বড় ফর্মুলা
//   $\\ce{H2O}$     রাসায়নিক সংকেত
//   ১/৪             বাংলা অঙ্কের ভগ্নাংশ নিজে থেকেই ওপর-নিচ হয়ে যায়
// KaTeX বাংলা অক্ষরের উচ্চতা জানে না, তাই অদৃশ্য মাপকাঠি (\\rule) বসাই; নইলে ভগ্নাংশের দাগে লেখা লেগে যায়
const strut = (s: string) =>
  s.replace(/\\text\{[^}]*[\u0980-\u09ff][^}]*\}/g, (m) => `{${m}\\rule[-0.32em]{0pt}{1.3em}}`)
    .replace(/[০-৯.]*[০-৯](?![^{]*\}\\rule)/g, (m) => `{${m}\\rule[-0.08em]{0pt}{0.86em}}`);
// MathML-এর ভেতরে মূল TeX-ও লেখা থাকে, পাতায় সেটা কোনো কাজে লাগে না
const tex = (s: string, display = false) =>
  katex.renderToString(strut(s), { displayMode: display, throwOnError: true, strict: false })
    .replace(/<annotation[^>]*>[^<]*<\/annotation>/g, "").replace(/<\/?semantics>/g, "");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** এক লাইনের লেখা: ফর্মুলা আর **মোটা** */
export function rich(s: string): string {
  const math: string[] = [];
  const keep = (html: string) => `\u0001${math.push(html) - 1}\u0001`;
  const t = s
    .replace(/\$([^$]+)\$/g, (_, m) => keep(tex(m)))
    .replace(/([০-৯]+)\/([০-৯]+)/g, (_, a, b) => keep(tex(`\\dfrac{${a}}{${b}}`)));
  return esc(t).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\u0001(\d+)\u0001/g, (_, i) => math[+i]);
}

// লম্বা ফর্মুলা ফোনে একটু ছোট করে লিখি, নইলে ডান দিকে কেটে যায়
const wide = (html: string) => {
  const seen = html.split('class="katex-html"')[1] ?? "";
  return seen.replace(/<[^>]*>/g, "").replace(/[\s\u200b]/g, "").length > 23;
};

/** পুরো পাঠ: অনুচ্ছেদ, "- " তালিকা আর আলাদা লাইনের ফর্মুলা */
export const prose = (s: string) =>
  s.split(/\n{2,}/).map((b) => {
    const eq = b.match(/^\$\$([^$]+)\$\$$/);
    if (eq) {
      const html = tex(eq[1], true);
      return `<div class="eq${wide(html) ? " long" : ""}">${html}</div>`;
    }
    if (b.startsWith("- ")) return `<ul>${b.split("\n").map((l) => `<li><div>${rich(l.replace(/^- /, ""))}</div></li>`).join("")}</ul>`;
    return `<p>${rich(b)}</p>`;
  }).join("");
