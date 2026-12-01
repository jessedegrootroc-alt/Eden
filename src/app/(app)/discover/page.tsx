import { Suspense } from "react";
import Link from "next/link";
import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { EmptyState } from "@/components/brand/empty-state";
import { Filters } from "@/components/discover/filters";
import { PostCard } from "@/components/discover/post-card";
import { LockedView } from "@/components/discover/locked-view";
import { listPosts } from "@/lib/discover";
import { getPlan } from "@/lib/publish";
import { getListPosts, listCreators, listLists } from "@/lib/discover-extra";
import { CreatorsView, ListsView } from "@/components/discover/pro-views";
import { CHIPS, type ChipKey } from "@/lib/discover-consts";

type SP = Promise<{ q?: string; platform?: string; chip?: string; topic?: string; view?: string; list?: string }>;

async function Feed({ searchParams, lists }: { searchParams: SP; lists: { id: string; name: string }[] }) {
  const sp = await searchParams;
  const chip = CHIPS.find((c) => c.key === sp.chip)?.key as ChipKey | undefined;
  const posts = await listPosts({ q: sp.q, platform: sp.platform, chip, topic: sp.topic });
  if (!posts.length) {
    return <EmptyState title="Geen posts gevonden" benefits={["Probeer een andere zoekterm", "Haal een filter weg", "Kies een ander onderwerp"]} primary={{ label: "Wis filters", href: "/discover" }} />;
  }
  return <div className="columns-1 gap-3 sm:columns-2 lg:columns-3">{posts.map((p) => <PostCard key={p.id} post={p} lists={lists} />)}</div>;
}

async function ProView({ view, list }: { view: "creators" | "lists"; list?: string }) {
  if (view === "creators") return <CreatorsView creators={await listCreators()} />;
  const lists = await listLists();
  const active = lists.find((l) => l.id === list);
  if (active) {
    const posts = await getListPosts(active.id);
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3"><Link href="/discover?view=lists" className="text-[14px] underline underline-offset-4">Alle lijsten</Link><h2 className="text-[22px]">{active.name}</h2></div>
        {posts.length === 0 ? <p className="rounded-card bg-surface p-6 text-text-muted">Deze lijst is nog leeg. Voeg posts toe vanuit de feed met de lijst-knop op een post.</p>
          : <div className="columns-1 gap-3 sm:columns-2 lg:columns-3">{posts.map((p) => <PostCard key={p.id} post={p} lists={lists} inList={active.id} />)}</div>}
      </div>
    );
  }
  return <ListsView lists={lists} />;
}

export default async function DiscoverPage({ searchParams }: { searchParams: SP }) {
  const { view, list } = await searchParams;
  const isPro = (await getPlan()) === "pro";
  const lists = isPro ? await listLists() : [];
  return (
    <div className="flex flex-col gap-6">
      <TwoToneHeading lead="Ontdek wat" tail="viraal gaat." />
      <Suspense><Filters /></Suspense>
      {view === "creators" || view === "lists" ? (
        isPro ? <ProView view={view} list={list} /> : <LockedView view={view} />
      ) : (
        <Suspense fallback={<div className="columns-1 gap-3 sm:columns-2 lg:columns-3">{[220, 300, 260, 340, 240, 280].map((h, i) => <div key={i} style={{ height: h }} className="skeleton mb-3 break-inside-avoid rounded-card" />)}</div>}>
          <Feed searchParams={searchParams} lists={lists} />
        </Suspense>
      )}
    </div>
  );
}
