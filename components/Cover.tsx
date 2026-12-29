import { SceneCanvas } from "./SceneCanvas";

/** কোর্সের ছবি: হিরোর মতোই গাঢ় পটভূমি আর চলমান দৃশ্য (lib/arts)। এমনিতে স্থির, মাউস এলে চলে। */
export const Cover = ({ c, className = "thumb" }: { c: { art: string; subject: string }; className?: string }) => (
  <div className={className}><span className={`hero-bg bg-${c.subject}`} data-now /><SceneCanvas scene={c.art} calm /><span className="hero-art" /></div>
);
