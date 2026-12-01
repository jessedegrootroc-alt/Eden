"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { PillButton } from "@/components/brand/pill-button";
import { DotIcon } from "@/components/brand/dots";
import { Smiley } from "@/components/brand/smiley";

const steps = [
  { label: "Bouw je strategie", done: false },
  { label: "Vind een viral post", done: false },
  { label: "Schrijf je eerste post met Joy", done: false },
];

export function OnboardingCard() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <section aria-label="Je eerste stappen" className="relative grid overflow-hidden rounded-card bg-surface md:grid-cols-[1.1fr_1fr]">
      <button
        aria-label="Sluit onboarding"
        onClick={() => setOpen(false)}
        className="absolute right-4 top-4 z-10 rounded-full p-1.5 text-text-muted hover:bg-black/5"
      >
        <X className="size-4" />
      </button>
      <div className="flex flex-col gap-5 p-7">
        <p className="eyebrow">Je eerste stappen · {doneCount} van {steps.length}</p>
        <ul className="flex flex-col gap-3">
          {steps.map((s) => (
            <li key={s.label} className="flex items-center gap-3 text-[16px]">
              <span className={`grid size-6 place-items-center rounded-full border ${s.done ? "border-transparent bg-brand text-white" : "border-foreground/20"}`}>
                {s.done && <Check className="size-3.5" />}
              </span>
              {s.label}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-4">
          <PillButton href="/strategy" smiley>Start met stap 1</PillButton>
          <span className="text-[13px] text-text-muted">Duurt ongeveer 2 minuten</span>
        </div>
      </div>
      <div aria-hidden className="relative hidden min-h-56 bg-gradient-to-br from-pastel-blue via-pastel-pink to-pastel-peach md:block">
        <DotIcon pattern="stairs" className="absolute left-8 top-8 size-10 text-brand" />
        <Smiley tone="yellow" className="absolute right-10 top-10 size-14" />
        <Smiley tone="mint" className="absolute bottom-10 left-1/3 size-10" />
        <Smiley tone="blue" className="absolute bottom-8 right-8 size-8" />
      </div>
    </section>
  );
}
