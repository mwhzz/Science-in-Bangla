"use client";
import { bn } from "@/lib/format";
import { GOALS_EACH, labOf } from "@/lib/labs/list";
import type { LabId } from "@/lib/site";
import { useReady, useStore } from "@/lib/store";
import { Icon } from "./Icon";
import { MorphLink } from "./Morph";
import { SceneCanvas } from "./SceneCanvas";

/** ১২ ঘরের সারিতে কোন কার্ড কত ঘর নেবে। যতগুলো কার্ডই থাকুক শেষে ফাঁকা ঘর থাকে না */
const spans = (n: number) => {
  if (n === 1) return [12];
  const wide = n % 3 === 0 ? 0 : n % 3 === 2 ? 2 : 4;
  return Array.from({ length: n }, (_, i) => (i < wide ? 6 : 4));
};
/** একটা ল্যাবের কয়টা চ্যালেঞ্জ শেষ */
export const useWon = () => { const { goals } = useStore(), ready = useReady(); return (id: string) => (ready ? goals.filter((g) => g.startsWith(id + "/")).length : 0); };
export const Won = ({ n }: { n: number }) => (n ? <span className="won">{n >= GOALS_EACH && <Icon name="check" size={14} />}{n >= GOALS_EACH ? "সব চ্যালেঞ্জ শেষ" : `${bn(n)}/${bn(GOALS_EACH)} চ্যালেঞ্জ`}</span> : null);

export function LabCards({ ids }: { ids: readonly LabId[] }) {
  const won = useWon(), size = spans(ids.length);
  return (
    <ul className="labgrid" data-four={ids.length === 4 || undefined}>
      {ids.map((id, i) => { const l = labOf(id)!;
        return <li key={id} id={id} style={{ "--s": size[i] } as React.CSSProperties} data-wide={size[i] > 4 || undefined}><MorphLink name={`lab-${id}`} className={`labcard s-${l.subject}`} href={`/labs/${id}/`}>
          <span className={`hero-bg bg-${l.subject}`} data-now /><SceneCanvas scene={`lab-${id}`} calm /><span className="hero-art" />
          <strong>{l.name}</strong><span className="blurb">{l.blurb}</span><Won n={won(id)} />
        </MorphLink></li>; })}
    </ul>
  );
}
