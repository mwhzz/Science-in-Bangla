/** প্রতিটি অংশের মাথা: শিরোনাম, দরকার হলে এক লাইনের ব্যাখ্যা, আর ডানে একটা কাজ (লিংক বা বাছাই) */
export const SectionHead = ({ title, sub, children }: { title: React.ReactNode; sub?: React.ReactNode; children?: React.ReactNode }) => (
  <div className="sec-head"><div><h2>{title}</h2>{sub && <p>{sub}</p>}</div>{children}</div>
);
