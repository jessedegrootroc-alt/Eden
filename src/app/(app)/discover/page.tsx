import { Suspense } from "react";
import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { EmptyState } from "@/components/brand/empty-state";
import { Filters } from "@/components/discover/filters";
import { PostCard } from "@/components/discover/post-card";
import { LockedView } from "@/components/discover/locked-view";
import { listPosts } from "@/lib/discover";
import { CHIPS, type ChipKey } from "@/lib/discover-consts";

type SP = Promise<{ q?: string; platform?: string; chip?: string; topic?: string; view?: string }>;

async function Feed({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const chip = CHIPS.find((c) => c.key === sp.chip)?.key as ChipKey | undefined;
  const posts = await listPosts({ q: sp.q, platform: sp.platform, chip, topic: sp.topic });
  if (!posts.length) {
    return <EmptyState title="Geen posts gevonden" benefits={["Probeer een andere zoekterm", "Haal een filter weg", "Kies een ander onderwerp"]} primary={{ label: "Wis filters", href: "/discover" }} />;
  }
  return <div className="columns-1 gap-3 sm:columns-2 lg:columns-3">{posts.map((p) => <PostCard key={p.id} post={p} />)}</div>;
}

export default async function DiscoverPage({ searchParams }: { searchParams: SP }) {
  const { view } = await searchParams;
  return (
    <div className="flex flex-col gap-6">
      <TwoToneHeading lead="Ontdek wat" tail="viraal gaat." />
      <Suspense><Filters /></Suspense>
      {view === "creators" || view === "lists" ? (
        <LockedView view={view} />
      ) : (
        <Suspense fallback={<div className="columns-1 gap-3 sm:columns-2 lg:columns-3">{[220, 300, 260, 340, 240, 280].map((h, i) => <div key={i} style={{ height: h }} className="skeleton mb-3 break-inside-avoid rounded-card" />)}</div>}>
          <Feed searchParams={searchParams} />
        </Suspense>
      )}
    </div>
  );
}
