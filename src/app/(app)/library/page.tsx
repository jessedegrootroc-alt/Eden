import { Suspense } from "react";
import { Plus } from "lucide-react";
import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { PillButton } from "@/components/brand/pill-button";
import { Toolbar } from "@/components/library/toolbar";
import { PasteLink } from "@/components/library/paste-link";
import { Importers } from "@/components/library/importers";
import { CardList } from "@/components/library/card-list";
import { EmptyState } from "@/components/brand/empty-state";
import { listCards, listTags } from "@/lib/library";
import { TABS, type TabKey } from "@/lib/library-tabs";

type SP = Promise<{ q?: string; tab?: string; view?: string; tag?: string }>;

async function Results({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const tab = (TABS.some((t) => t.key === sp.tab) ? sp.tab : "reading") as TabKey;
  const cards = await listCards({ q: sp.q, tab, tag: sp.tag });
  if (!cards.length) {
    const searching = Boolean(sp.q || sp.tag);
    return (
      <EmptyState
        title={searching ? "Niets gevonden" : "Hier is het nog leeg"}
        benefits={searching ? ["Probeer een kortere zoekterm", "Gebruik # om op een tag te zoeken", "Wis het filter om alles te zien"] : ["Plak een link en Joy zet hem op de juiste plek", "Bewaar ideeën, hooks en highlights", "Alles is doorzoekbaar met tags"]}
        primary={{ label: "Plak een link", href: "#paste-link" }}
      />
    );
  }
  return <CardList cards={cards} view={sp.view === "list" ? "list" : "grid"} />;
}

export default async function LibraryPage({ searchParams }: { searchParams: SP }) {
  const tags = await listTags();
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <TwoToneHeading lead="Jouw" tail="bibliotheek." />
        <PillButton href="/new"><Plus className="-ml-1 size-4" /> Nieuw</PillButton>
      </div>
      <PasteLink />
      <Suspense><Toolbar tags={tags} /></Suspense>
      <Importers />
      <Suspense fallback={<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-32 rounded-card" />)}</div>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
