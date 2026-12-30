import { NearLink as Link } from "./NearLink";
import { bn } from "@/lib/format";
import { classOf, LABS, LEVELS, SUBJECTS, type LabId } from "@/lib/site";
import { Logo } from "./Logo";

/** ফুটারে তিন বিষয়ের তিনটা ল্যাব, বাকিগুলো ‘সব ল্যাব’-এ */
const PICK: LabId[] = ["fraction", "flight", "ph"];
const COLS: [string, [string, string][]][] = [
  ["বিষয়", SUBJECTS.map((s) => [s.name, `/subjects/${s.id}/`])],
  ["ক্লাস", LEVELS.map((l) => [classOf(l.id), `/courses/?level=${l.id}`])],
  ["ল্যাব", [...PICK.map((id): [string, string] => [LABS.find((l) => l.id === id)!.name, `/labs/${id}/`]), [`সব ${bn(LABS.length)}টি ল্যাব`, "/labs/"]]],
  ["শেখা", [["সব কোর্স", "/courses/"], ["ফ্রি কোর্স", "/courses/?price=free"], ["আমার শেখা", "/my/"], ["কার্ট", "/cart/"]]],
];

export function Footer() {
  return (
    <footer>
      <div className="foot-brand">
        <Link href="/" className="logo"><Logo size={36} /></Link>
        <p>প্লে থেকে অ্যাডভান্সড, বিজ্ঞান ও গণিত বাংলায়।</p>
      </div>
      <nav aria-label="সাইটের সব পাতা">
        {COLS.map(([title, links]) => <div key={title}><h2>{title}</h2><ul>{links.map(([name, href]) => <li key={href}><Link href={href}>{name}</Link></li>)}</ul></div>)}
      </nav>
    </footer>
  );
}
