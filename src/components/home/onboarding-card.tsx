"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { PillButton } from "@/components/brand/pill-button";
import { DotIcon } from "@/components/brand/dots";
import { Smiley } from "@/components/brand/smiley";
import { OPEN_TOUR_EVENT } from "@/components/home/welcome-tour";
import type { StartProgress } from "@/lib/onboarding";
import { cn } from "@/lib/utils";

export const FIRST_STEPS_KEY = "webjoy.firstSteps.v1";
const KEY = FIRST_STEPS_KEY;

export function OnboardingCard({ progress }: { progress: StartProgress }) {
  // null = nog niet gelezen uit localStorage; voorkomt dat de kaart kort opflitst
  // bij wie hem al heeft weggeklikt.
  const [dismissed, setDismissed] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      setDismissed(!!localStorage.getItem(KEY));
    } catch {
      setDismissed(false);
    }
  }, []);

  function dismiss() {
    setDismissed(true);
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* storage unavailable */
    }
  }

  const steps = [
    { label: "Bouw je strategie", done: progress.strategy, href: "/strategy" },
    { label: "Bewaar een viral post", done: progress.savedPost, href: "/discover" },
    { label: "Schrijf en plan je eerste post", done: progress.firstPost, href: "/publish" },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const next = steps.findIndex((s) => !s.done);

  if (dismissed !== false || next === -1) return null;

  return (
    <section aria-label="Je eerste stappen" className="relative grid overflow-hidden rounded-card bg-surface md:grid-cols-[1.1fr_1fr]">
      <button
        aria-label="Sluit onboarding"
        onClick={dismiss}
        className="absolute right-4 top-4 z-10 rounded-full p-1.5 text-text-muted hover:bg-black/5"
      >
        <X className="size-4" />
      </button>
      <div className="flex flex-col gap-5 p-7">
        <p className="eyebrow">Je eerste stappen · {doneCount} van {steps.length}</p>
        <ul className="flex flex-col gap-1">
          {steps.map((s) => (
            <li key={s.label}>
              <Link
                href={s.href}
                className={cn("-mx-2 flex items-center gap-3 rounded-2xl px-2 py-1.5 text-[16px] hover:bg-black/5", s.done && "text-text-muted")}
              >
                <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border", s.done ? "border-transparent bg-brand text-white" : "border-foreground/20")}>
                  {s.done && <Check className="size-3.5" />}
                </span>
                <span className={cn(s.done && "line-through")}>{s.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          <PillButton href={steps[next].href} smiley>
            {doneCount === 0 ? "Start met stap 1" : "Ga verder"}
          </PillButton>
          <button
            onClick={() => window.dispatchEvent(new Event(OPEN_TOUR_EVENT))}
            className="h-10 rounded-full px-4 text-[14px] text-text-muted hover:bg-black/5"
          >
            Bekijk de rondleiding
          </button>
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
