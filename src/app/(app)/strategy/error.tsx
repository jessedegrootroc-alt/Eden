"use client";

import { PillButton } from "@/components/brand/pill-button";

export default function StrategyError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-card bg-surface p-8">
      <p className="text-[20px] font-medium">Je strategie laadt niet</p>
      <p className="text-text-muted">Er ging iets mis. Probeer het nog een keer.</p>
      <PillButton variant="paper" onClick={reset}>Opnieuw proberen</PillButton>
    </div>
  );
}
