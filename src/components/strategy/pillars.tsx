"use client";

import { useState, useTransition } from "react";
import { Plus, TrendingUp, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { PillButton } from "@/components/brand/pill-button";
import type { StrategyView } from "@/lib/strategy";
import { addTopic, deleteTopic, renamePillar, resetStrategy } from "@/app/(app)/strategy/actions";

const TONE: Record<string, string> = { blue: "bg-pastel-blue", mint: "bg-pastel-mint", yellow: "bg-pastel-yellow", pink: "bg-pastel-pink" };

function AddTopic({ pillarId }: { pillarId: string }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const r = await addTopic(pillarId, title);
      if (r.ok) { setTitle(""); setOpen(false); setError(null); } else setError(r.error ?? "Mislukt.");
    });
  }

  if (!open) return (
    <button onClick={() => setOpen(true)} className="flex h-11 items-center justify-center gap-2 rounded-2xl border border-dashed border-foreground/25 text-[14px] text-text-muted hover:border-foreground/50 hover:text-foreground">
      <Plus className="size-4" /> Onderwerp toevoegen
    </button>
  );
  return (
    <form onSubmit={submit} className="flex flex-col gap-2 rounded-2xl bg-surface p-3">
      <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Titel van het onderwerp" placeholder="Waar gaat het over?" maxLength={160}
        className="h-10 rounded-xl bg-surface-soft px-3 text-[14px] outline-none ring-1 ring-border focus:ring-2 focus:ring-brand" />
      {error && <p role="alert" className="text-[12px] text-destructive">{error}</p>}
      <div className="flex gap-2">
        <button disabled={pending} className="h-9 rounded-full bg-ink px-4 text-[13px] text-white disabled:opacity-60">Voeg toe</button>
        <button type="button" onClick={() => setOpen(false)} className="h-9 rounded-full px-3 text-[13px] hover:bg-black/5">Annuleer</button>
      </div>
    </form>
  );
}

export function Pillars({ strategy }: { strategy: StrategyView }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-col gap-6">
      {strategy.source === "example" && (
        <p className="rounded-2xl bg-pastel-yellow/60 px-4 py-3 text-[14px]">Dit is een voorbeeldstrategie op basis van je antwoorden. Koppel Joy om hem door AI te laten maken.</p>
      )}
      <div className="grid gap-4 md:grid-cols-3">
        {strategy.pillars.map((p) => (
          <section key={p.id} aria-label={`Pijler ${p.name}`} className={cn("flex flex-col gap-3 rounded-card p-4", TONE[p.tone] ?? "bg-pastel-blue")}>
            <header className="px-1 pt-1">
              <input defaultValue={p.name} aria-label="Naam van de pijler" maxLength={60}
                onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== p.name) renamePillar(p.id, v); }}
                className="w-full bg-transparent text-[20px] font-medium tracking-tight outline-none focus:underline" />
              {p.description && <p className="mt-1 text-[13px] text-foreground/70">{p.description}</p>}
            </header>
            <ul className="flex flex-col gap-2">
              {p.topics.map((t) => (
                <li key={t.id} className="group relative rounded-2xl bg-surface p-3.5">
                  <p className="pr-6 text-[14px] font-medium leading-snug">{t.title}</p>
                  <div className="mt-2 flex items-center gap-2 text-[12px] text-text-muted">
                    {t.stat && <span>{t.stat}</span>}
                    {t.rising && <span className="inline-flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-white"><TrendingUp className="size-3" /> Stijgend</span>}
                  </div>
                  <button aria-label={`Verwijder ${t.title}`} onClick={() => start(() => deleteTopic(t.id))}
                    className="absolute right-2 top-2 grid size-7 place-items-center rounded-full opacity-0 hover:bg-black/5 focus:opacity-100 group-hover:opacity-100">
                    <X className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
            <AddTopic pillarId={p.id} />
          </section>
        ))}
      </div>
      <div className="flex justify-end">
        <PillButton variant="paper" disabled={pending} onClick={() => { if (confirm("Opnieuw beginnen? Je huidige strategie wordt verwijderd.")) start(() => resetStrategy()); }}>
          Opnieuw beginnen
        </PillButton>
      </div>
    </div>
  );
}
