"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Plus, Trash2, UserCheck, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { createList, deleteList, toggleFollow } from "@/app/(app)/discover/actions";
import { EmptyState } from "@/components/brand/empty-state";

type Creator = { handle: string; name: string; followers: number; posts: number; best: number; platforms: string[]; following: boolean };
const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10_000 ? 0 : 1).replace(".", ",")}K` : String(n));
const TONES = ["bg-pastel-blue", "bg-pastel-mint", "bg-pastel-yellow", "bg-pastel-pink", "bg-pastel-peach"];

export function CreatorsView({ creators }: { creators: Creator[] }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-3">
      {error && <p role="alert" className="text-[13px] text-destructive">{error}</p>}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {creators.map((c, i) => (
          <li key={c.handle} className="flex flex-col gap-3 rounded-card bg-surface p-5">
            <div className="flex items-center gap-3">
              <span aria-hidden className={cn("grid size-11 place-items-center rounded-full text-[14px] font-medium", TONES[i % TONES.length])}>{c.name.split(" ").map((w) => w[0]).join("")}</span>
              <Link href={`/discover/creator/${encodeURIComponent(c.handle)}`} className="min-w-0 flex-1 hover:underline underline-offset-4">
                <p className="truncate font-medium">{c.name}</p>
                <p className="truncate font-mono text-[12px] text-text-muted">@{c.handle}</p>
              </Link>
            </div>
            <p className="text-[13px] text-text-muted">{fmt(c.followers)} volgers · {c.posts} {c.posts === 1 ? "post" : "posts"} · beste {c.best}×</p>
            <div className="flex items-center gap-2">
              <button disabled={pending} aria-pressed={c.following} onClick={() => start(async () => { const r = await toggleFollow(c.handle); setError(r.ok ? null : r.error); })}
                className={cn("inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px]", c.following ? "bg-ink text-white" : "bg-black/5 hover:bg-black/10")}>
                {c.following ? <UserCheck className="size-4" /> : <UserPlus className="size-4" />} {c.following ? "Je volgt" : "Volg"}
              </button>
              <Link href={`/discover/creator/${encodeURIComponent(c.handle)}`} className="text-[13px] underline underline-offset-4">Beste posts</Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ListsView({ lists }: { lists: { id: string; name: string; count: number }[] }) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await createList(name); if (r.ok) { setName(""); setError(null); } else setError(r.error); }); }} className="flex items-center gap-2 rounded-full bg-surface p-1.5 pl-5">
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} aria-label="Naam van de nieuwe lijst" placeholder="Nieuwe lijst, bijvoorbeeld: Beste hooks" className="h-10 flex-1 bg-transparent text-[14px] outline-none placeholder:text-text-muted" />
        <button disabled={pending} className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-5 text-[14px] font-medium text-white disabled:opacity-60"><Plus className="size-4" /> Maak lijst</button>
      </form>
      {error && <p role="alert" className="px-4 text-[13px] text-destructive">{error}</p>}
      {lists.length === 0 ? (
        <EmptyState title="Nog geen lijsten" benefits={["Verzamel posts per thema", "Voeg posts toe vanuit de feed", "Gebruik ze als startpunt voor je volgende idee"]} primary={{ label: "Maak hierboven je eerste lijst" }} />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {lists.map((l) => (
            <li key={l.id} className="flex items-center gap-3 rounded-card bg-surface p-5">
              <Link href={`/discover?view=lists&list=${l.id}`} className="min-w-0 flex-1"><p className="truncate text-[16px] font-medium">{l.name}</p><p className="text-[13px] text-text-muted">{l.count} {l.count === 1 ? "post" : "posts"}</p></Link>
              <button aria-label={`Verwijder ${l.name}`} onClick={() => { if (confirm(`Lijst "${l.name}" verwijderen?`)) start(async () => { await deleteList(l.id); }); }} className="grid size-9 place-items-center rounded-full hover:bg-black/5"><Trash2 className="size-4" strokeWidth={1.5} /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
