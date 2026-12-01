"use client";

import { useState, useTransition } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { PillButton } from "@/components/brand/pill-button";
import { DotIcon } from "@/components/brand/dots";
import { Smiley } from "@/components/brand/smiley";
import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { QUESTIONS, type Answers } from "@/lib/strategy-consts";
import { generateStrategy, startFromScratch } from "@/app/(app)/strategy/actions";

type Draft = Partial<Record<keyof Answers, string | string[]>>;

export function Wizard() {
  const [step, setStep] = useState(-1); // -1 = intro
  const [draft, setDraft] = useState<Draft>({ platforms: [] });
  const [error, setError] = useState<string | null>(null);
  const [canExample, setCanExample] = useState(false);
  const [pending, start] = useTransition();

  const q = QUESTIONS[step];
  const value = q ? draft[q.key] : undefined;
  const filled = Array.isArray(value) ? value.length > 0 : Boolean(value?.toString().trim());

  function run(useExample = false) {
    setError(null);
    start(async () => {
      const res = await generateStrategy(draft, useExample);
      if (!res.ok) { setError(res.error); setCanExample(Boolean(res.canUseExample)); }
    });
  }

  if (step === -1) {
    return (
      <section className="relative flex flex-col items-center gap-5 overflow-hidden rounded-card bg-surface px-6 py-16 text-center">
        <DotIcon pattern="funnel" className="size-10 text-brand" />
        <TwoToneHeading lead="Laten we je" tail="contentstrategie bouwen." className="max-w-xl text-[40px]" />
        <p className="rounded-full bg-pastel-peach px-3 py-1 text-[13px]">Duurt ongeveer drie minuten</p>
        <p className="max-w-md text-[16px] text-text-muted">Je beantwoordt zes korte vragen. Joy maakt er pijlers en onderwerpen van waar je direct mee kunt beginnen.</p>
        <div className="flex flex-wrap justify-center gap-2">
          <PillButton smiley onClick={() => setStep(0)}>Start</PillButton>
          <PillButton variant="paper" onClick={() => start(async () => { await startFromScratch(); })} disabled={pending}>Of begin zelf van nul</PillButton>
        </div>
        <Smiley tone="mint" className="absolute left-10 top-10 size-10" />
        <Smiley tone="yellow" className="absolute bottom-10 right-12 size-14" />
      </section>
    );
  }

  return (
    <section aria-label="Strategie-wizard" className="mx-auto flex w-full max-w-2xl flex-col gap-6 rounded-card bg-surface p-7 md:p-10">
      <h1 className="sr-only">Contentstrategie</h1>
      <div className="flex items-center gap-3">
        <button aria-label="Vorige" onClick={() => setStep((s) => s - 1)} disabled={pending} className="grid size-9 place-items-center rounded-full hover:bg-black/5"><ArrowLeft className="size-4" /></button>
        <div className="flex flex-1 gap-1.5" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={QUESTIONS.length} aria-label="Voortgang">
          {QUESTIONS.map((_, i) => <span key={i} className={cn("h-1.5 flex-1 rounded-full", i <= step ? "bg-brand" : "bg-black/10")} />)}
        </div>
        <span className="eyebrow">{step + 1}/{QUESTIONS.length}</span>
      </div>

      <div>
        <h2 className="text-[28px]">{q.title}</h2>
        <p className="mt-1 text-[14px] text-text-muted">{q.hint}</p>
      </div>

      {q.kind === "text" ? (
        <textarea
          autoFocus rows={3} value={(value as string) ?? ""} placeholder={q.placeholder} aria-label={q.title}
          onChange={(e) => setDraft({ ...draft, [q.key]: e.target.value })}
          className="w-full resize-none rounded-[16px] bg-surface-soft p-4 text-[16px] outline-none ring-1 ring-border focus:ring-2 focus:ring-brand"
        />
      ) : (
        <div className="flex flex-wrap gap-2" role={q.kind === "single" ? "radiogroup" : "group"} aria-label={q.title}>
          {q.options!.map((o) => {
            const on = Array.isArray(value) ? value.includes(o) : value === o;
            return (
              <button key={o} role={q.kind === "single" ? "radio" : undefined} aria-checked={q.kind === "single" ? on : undefined} aria-pressed={q.kind === "multi" ? on : undefined}
                onClick={() => setDraft({ ...draft, [q.key]: q.kind === "single" ? o : on ? (value as string[]).filter((v) => v !== o) : [...((value as string[]) ?? []), o] })}
                className={cn("h-11 rounded-full px-5 text-[15px] transition-colors", on ? "bg-ink text-white" : "bg-surface-soft ring-1 ring-border hover:bg-white")}>
                {o}
              </button>
            );
          })}
        </div>
      )}

      {error && (
        <div role="alert" className="flex flex-col items-start gap-2 rounded-2xl bg-pastel-peach/60 p-4 text-[14px]">
          <p>{error}</p>
          {canExample && <PillButton variant="paper" onClick={() => run(true)} disabled={pending}>Gebruik voorbeeldstrategie</PillButton>}
        </div>
      )}

      <div className="flex items-center justify-between">
        <span className="text-[13px] text-text-muted">{pending ? "Joy denkt na…" : ""}</span>
        {step < QUESTIONS.length - 1 ? (
          <PillButton onClick={() => setStep((s) => s + 1)} disabled={!filled}>Volgende</PillButton>
        ) : (
          <PillButton onClick={() => run(false)} disabled={!filled || pending}>
            {pending && <Loader2 className="size-4 animate-spin" />} Maak mijn strategie
          </PillButton>
        )}
      </div>
    </section>
  );
}
