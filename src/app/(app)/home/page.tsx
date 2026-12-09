import { Settings } from "lucide-react";
import Link from "next/link";
import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { PastelBlock } from "@/components/brand/pastel-block";
import { OnboardingCard } from "@/components/home/onboarding-card";
import { WelcomeTour } from "@/components/home/welcome-tour";
import { startProgress } from "@/lib/onboarding";
import { DotIcon } from "@/components/brand/dots";
import { PillButton } from "@/components/brand/pill-button";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const progress = await startProgress();
  return (
    <div className="flex flex-col gap-10">
      <div className="flex items-center justify-between">
        <TwoToneHeading lead="Welkom bij" tail="Webjoy." />
        <Link href="/settings" aria-label="Instellingen" className="rounded-full p-2 text-text-muted hover:bg-black/5">
          <Settings className="size-5" strokeWidth={1.5} />
        </Link>
      </div>

      <WelcomeTour />
      <OnboardingCard progress={progress} />

      <section aria-label="Snel starten" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <PastelBlock tone="blue" pattern="grid" title="Typ een idee" href="/new?type=note" />
        <PastelBlock tone="mint" pattern="diamond" title="Start een document" href="/new?type=doc" />
        <PastelBlock tone="pink" pattern="funnel" title="Chat met Joy" href="/chat" />
        <PastelBlock tone="yellow" pattern="stairs" title="Start een tabel" href="/new?type=table" />
      </section>

      <section aria-labelledby="recents">
        <h2 id="recents" className="eyebrow mb-3">Recent</h2>
        <div className="flex items-center gap-4 rounded-card bg-surface p-6">
          <DotIcon pattern="cluster" className="size-8 text-brand" />
          <div className="flex-1">
            <p className="text-[16px] font-medium">Nog niets recents</p>
            <p className="text-[14px] text-text-muted">Wat je opent of bewerkt verschijnt hier.</p>
          </div>
          <PillButton href="/new" variant="paper">Maak iets nieuws</PillButton>
        </div>
      </section>

      <section aria-labelledby="reading">
        <h2 id="reading" className="eyebrow mb-3">Leeslijst</h2>
        <div className="rounded-card border border-dashed border-foreground/15 p-6 text-[14px] text-text-muted">
          Plak een link in je bibliotheek en hij staat hier klaar om te lezen.
        </div>
      </section>
    </div>
  );
}
