import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { DotIcon } from "@/components/brand/dots";
import { ReferCard } from "@/components/settings/refer-card";
import { getWorkspace } from "@/lib/workspace";

export const dynamic = "force-dynamic";

const STEPS = [
  { t: "Deel je link", b: "Stuur hem naar een creator die hier wat aan heeft.", tone: "bg-pastel-blue", p: "grid" as const },
  { t: "Zij beginnen", b: "Ze maken een gratis Webjoy-account aan via jouw link.", tone: "bg-pastel-pink", p: "funnel" as const },
  { t: "Jullie krijgen iets", b: "Beloningen vullen we binnenkort in.", tone: "bg-pastel-mint", p: "stairs" as const },
];

export default async function ReferPage() {
  const ws = await getWorkspace();
  const code = ws.id.replace(/-/g, "").slice(0, 8);
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <TwoToneHeading lead="Verdien met" tail="Webjoy." />
      <p role="note" className="rounded-2xl bg-pastel-yellow/60 px-4 py-3 text-[14px]">Dit programma is nog in opbouw: je link bestaat al, maar uitnodigingen worden nog niet bijgehouden en er zijn nog geen beloningen.</p>
      <ReferCard code={code} />
      <ol className="grid gap-3 sm:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.t} className={`flex flex-col gap-2 rounded-card p-5 ${s.tone}`}>
            <DotIcon pattern={s.p} className="size-6 text-brand" />
            <p className="eyebrow">Stap {i + 1}</p>
            <p className="text-[17px] font-medium">{s.t}</p>
            <p className="text-[13px] text-foreground/70">{s.b}</p>
          </li>
        ))}
      </ol>
      <section aria-label="Cijfers" className="grid grid-cols-2 gap-6 rounded-card bg-surface p-6">
        {[["0", "uitnodigingen verstuurd"], ["0", "aanmeldingen"]].map(([n, c]) => <div key={c}><p className="text-[36px] leading-none tracking-tight">{n}</p><p className="mt-1 text-[14px] text-text-muted">{c}</p></div>)}
      </section>
    </div>
  );
}
