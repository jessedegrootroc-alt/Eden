"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { DotIcon, type DotPattern } from "@/components/brand/dots";
import { Smiley } from "@/components/brand/smiley";
import { PillButton } from "@/components/brand/pill-button";
import { cn } from "@/lib/utils";

const STEPS: { title: string; body: string; pattern: DotPattern; tone: string }[] = [
  { title: "Hoi, ik ben Joy", body: "Ik ben je assistent in Webjoy. Ik lees wat jij bewaart en denk mee, zodat je niet steeds opnieuw hoeft uit te leggen wie je bent.", pattern: "cluster", tone: "bg-pastel-pink" },
  { title: "Ik lees je highlights", body: "Markeer je iets dat je raakt? Dan weet ik wat jouw invalshoek is en kan ik er later naar verwijzen.", pattern: "grid", tone: "bg-pastel-yellow" },
  { title: "Ik ken je opgeslagen posts", body: "Alles wat je uit Ontdek bewaart, kan ik terugvinden: een hook, een structuur of een onderwerp.", pattern: "funnel", tone: "bg-pastel-blue" },
  { title: "Boeken en video's tellen mee", body: "Links naar artikelen, boeken en video's in je bibliotheek gebruik ik als bron, en ik noem welke ik gebruikte.", pattern: "stairs", tone: "bg-pastel-mint" },
  { title: "Spraaknotities en losse ideeën", body: "Gooi een half idee in een notitie. Ik help het uitwerken tot iets waar je mee kunt posten.", pattern: "diamond", tone: "bg-pastel-peach" },
  { title: "Jij houdt de regie", body: "In Geheugen zie je wat ik van je onthoud en kun je alles aanpassen of wissen. Klaar om te beginnen?", pattern: "line", tone: "bg-pastel-blue" },
];
const KEY = "webjoy.joyIntro.v1";

export function IntroModal() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    try { if (!localStorage.getItem(KEY)) setOpen(true); } catch { setOpen(true); }
  }, []);

  function close() {
    setOpen(false);
    try { localStorage.setItem(KEY, "1"); } catch { /* storage unavailable */ }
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
          <p className="eyebrow">Stap {step + 1} van {STEPS.length}</p>
          <DialogTitle className="text-[24px] font-normal tracking-tight">{s.title}</DialogTitle>
          <DialogDescription className="text-[15px] leading-relaxed text-text-muted">{s.body}</DialogDescription>
          <div className="mt-3 flex items-center justify-between">
            <div className="flex gap-1.5" aria-hidden>{STEPS.map((_, i) => <span key={i} className={cn("size-2 rounded-full", i === step ? "bg-brand" : "bg-black/15")} />)}</div>
            <div className="flex gap-2">
              {!last && <button onClick={close} className="h-10 rounded-full px-4 text-[14px] text-text-muted hover:bg-black/5">Overslaan</button>}
              <PillButton onClick={() => (last ? close() : setStep(step + 1))}>{last ? "Aan de slag" : "Volgende"}</PillButton>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
