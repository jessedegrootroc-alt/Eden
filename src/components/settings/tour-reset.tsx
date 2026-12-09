"use client";

import { useRouter } from "next/navigation";
import { PillButton } from "@/components/brand/pill-button";
import { TOUR_KEY } from "@/components/home/welcome-tour";
import { FIRST_STEPS_KEY } from "@/components/home/onboarding-card";

export function TourReset() {
  const router = useRouter();

  function replay() {
    try {
      localStorage.removeItem(TOUR_KEY);
      localStorage.removeItem(FIRST_STEPS_KEY);
    } catch {
      /* storage unavailable */
    }
    router.push("/home");
  }

  return (
    <section aria-label="Rondleiding" className="flex flex-wrap items-center justify-between gap-4 rounded-card bg-surface p-6">
      <div>
        <p className="text-[16px] font-medium">Rondleiding</p>
        <p className="text-[14px] text-text-muted">Loop nog eens langs hoe Webjoy werkt en waar je begint.</p>
      </div>
      <PillButton variant="paper" onClick={replay}>Opnieuw bekijken</PillButton>
    </section>
  );
}
