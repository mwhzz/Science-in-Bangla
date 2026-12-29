// Windows-এ বিল্ড করলে Next.js "__next.a.b.txt" ফাইলকে "__next.a/b.txt" ফোল্ডার বানিয়ে ফেলে।
// GitHub Pages-এ যেন 404 না আসে, তাই নামগুলো ঠিক করি। Linux-এ এই স্ক্রিপ্টের কিছু করার থাকে না।
import fs from "node:fs";
import path from "node:path";

const files = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(d, e.name)) : [path.join(d, e.name)]));
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const p = path.join(dir, e.name);
    if (!e.name.startsWith("__next.")) { walk(p); continue; }
    for (const f of files(p)) fs.renameSync(f, path.join(dir, path.relative(dir, f).split(path.sep).join(".")));
    fs.rmSync(p, { recursive: true });
  }
})("out");
