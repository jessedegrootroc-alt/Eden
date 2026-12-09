"use client";

import { useCallback, useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { DotIcon, type DotPattern } from "@/components/brand/dots";
import { Smiley } from "@/components/brand/smiley";
import { PillButton } from "@/components/brand/pill-button";
import { cn } from "@/lib/utils";

const STEPS: { title: string; body: string; pattern: DotPattern; tone: string }[] = [
  {
    title: "Welkom bij Webjoy",
    body: "Webjoy is je werkplek voor content. Je bewaart wat je inspireert, ziet wat het goed doet, en maakt daar samen met Joy posts van. Deze rondleiding duurt een minuutje.",
    pattern: "cluster",
    tone: "bg-pastel-pink",
  },
  {
    title: "Drie ruimtes bovenin",
    body: "Links bovenin wissel je tussen Chat, Workspace en Store. Chat is Joy, Workspace is alles wat je bewaart en maakt, Store is wat je verkoopt.",
    pattern: "line",
    tone: "bg-pastel-blue",
  },
  {
    title: "Alles komt in je bibliotheek",
    body: "Plak een link, typ een idee of markeer een zin uit een boek. Het verzamelt zich in Bibliotheek — en Joy leest met je mee.",
    pattern: "grid",
    tone: "bg-pastel-yellow",
  },
  {
    title: "Ontdek wat viraal gaat",
    body: "In Ontdek zie je posts die veel beter liepen dan die maker normaal haalt. Bewaar er een die je raakt; dan heb je een voorbeeld om van te lenen.",
    pattern: "funnel",
    tone: "bg-pastel-mint",
  },
  {
    title: "Zet je strategie neer",
    body: "In Strategie beantwoord je een paar korte vragen. Daarna weet je welke pijlers en onderwerpen bij je passen — en Joy weet het voortaan ook.",
    pattern: "stairs",
    tone: "bg-pastel-peach",
  },
  {
    title: "Schrijven en plannen",
    body: "Vraag Joy om ideeën of een eerste versie. In Publiceren zet je die post klaar voor al je platforms tegelijk, met een datum erbij.",
    pattern: "diamond",
    tone: "bg-pastel-blue",
  },
  {
    title: "Zo begin je",
    body: "Op je startpagina staan drie stappen: bouw je strategie, bewaar een viral post, en schrijf je eerste post. Begin bij stap 1 — de rest wijst zich vanzelf.",
    pattern: "cluster",
    tone: "bg-pastel-pink",
  },
];

export const TOUR_KEY = "webjoy.tour.v1";
const KEY = TOUR_KEY;
export const OPEN_TOUR_EVENT = "webjoy:open-tour";

export function WelcomeTour() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setOpen(true);
    } catch {
      setOpen(true);
    }
  }, []);

  const reopen = useCallback(() => {
    setStep(0);
    setOpen(true);
  }, []);

  useEffect(() => {
    window.addEventListener(OPEN_TOUR_EVENT, reopen);
    return () => window.removeEventListener(OPEN_TOUR_EVENT, reopen);
  }, [reopen]);

  function close() {
    setOpen(false);
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* storage unavailable */
    }
  }

  const s = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) close(); }}>
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-card bg-surface p-0">
        <div className={cn("relative grid h-44 place-items-center", s.tone)}>
          <DotIcon pattern={s.pattern} className="size-16 text-brand" />
          <Smiley tone="peach" className="absolute right-6 top-6 size-10" />
        </div>
        <div className="flex flex-col gap-3 p-6">
          <p className="eyebrow">Rondleiding · stap {step + 1} van {STEPS.length}</p>
          <DialogTitle className="text-[24px] font-normal tracking-tight">{s.title}</DialogTitle>
          <DialogDescription className="text-[15px] leading-relaxed text-text-muted">{s.body}</DialogDescription>
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex gap-1.5 max-sm:hidden" aria-hidden>
              {STEPS.map((_, i) => (
                <span key={i} className={cn("size-2 rounded-full", i === step ? "bg-brand" : "bg-black/15")} />
              ))}
            </div>
            <div className="flex items-center gap-1 max-sm:ml-auto">
              {step > 0 && (
                <button onClick={() => setStep(step - 1)} className="h-10 rounded-full px-3 text-[14px] text-text-muted hover:bg-black/5">
                  Vorige
                </button>
              )}
              {!last && (
                <button onClick={close} className="h-10 rounded-full px-3 text-[14px] text-text-muted hover:bg-black/5">
                  Overslaan
                </button>
              )}
              <PillButton onClick={() => (last ? close() : setStep(step + 1))}>
                {last ? "Aan de slag" : "Volgende"}
              </PillButton>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
