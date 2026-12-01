"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Bookmark, BookmarkCheck, Heart, ListPlus, MessageCircle, Repeat2, Play, Eye, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { setInList, toggleSavePost } from "@/app/(app)/discover/actions";
import type { FeedPost } from "@/lib/discover";

const PLATFORM: Record<string, string> = { x: "X", linkedin: "in", instagram: "IG", tiktok: "TT", threads: "Th", youtube: "YT" };
const PLATFORM_NAME: Record<string, string> = { x: "X", linkedin: "LinkedIn", instagram: "Instagram", tiktok: "TikTok", threads: "Threads", youtube: "YouTube" };
const TONE: Record<string, string> = { blue: "bg-pastel-blue", mint: "bg-pastel-mint", yellow: "bg-pastel-yellow", pink: "bg-pastel-pink", peach: "bg-pastel-peach" };

const fmt = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(n >= 10_000 ? 0 : 1)}K` : String(n)).replace(".", ",");
const dur = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function age(d: Date | string) {
  const h = (Date.now() - new Date(d).getTime()) / 3_600_000;
  if (h < 24) return `${Math.max(1, Math.round(h))} u`;
  const days = Math.round(h / 24);
  return days < 30 ? `${days} d` : days < 365 ? `${Math.round(days / 30)} mnd` : `${Math.round(days / 365)} jr`;
}

export function PostCard({ post, lists = [], inList }: { post: FeedPost; lists?: { id: string; name: string }[]; inList?: string }) {
  const [menu, setMenu] = useState(false);
  const [saved, setSaved] = useOptimistic(post.saved, (_s, v: boolean) => v);
  const [error, setError] = useState<string | null>(null);
  const [, start] = useTransition();

  function toggle() {
    setError(null);
    start(async () => {
      setSaved(!saved);
      const res = await toggleSavePost(post.id);
      if (!res.ok) setError(res.error ?? "Opslaan mislukt.");
    });
  }

  return (
    <article className="lift mb-3 break-inside-avoid rounded-card bg-surface p-4">
      <header className="flex items-center gap-3">
        <span aria-hidden className={cn("grid size-10 shrink-0 place-items-center rounded-full text-[14px] font-medium", TONE[post.tone])}>
          {post.authorName.split(" ").map((w) => w[0]).join("")}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-medium">{post.authorName}</p>
          <p className="truncate font-mono text-[12px] text-text-muted">@{post.handle} · {age(post.postedAt)}</p>
        </div>
        <span title={PLATFORM_NAME[post.platform]} className="grid size-7 place-items-center rounded-full bg-black/5 font-mono text-[11px]">
          <span aria-hidden>{PLATFORM[post.platform]}</span>
          <span className="sr-only">{PLATFORM_NAME[post.platform]}</span>
        </span>
      </header>

      <p className="mt-3 text-[15px] leading-snug">{post.text}</p>

      {post.media !== "none" && (
        <div aria-hidden className={cn("relative mt-3 grid h-44 place-items-center rounded-2xl", TONE[post.tone])}>
          {post.media === "video" ? <Play className="size-9 fill-current text-foreground/70" strokeWidth={0} /> : <span className="font-mono text-[12px] text-text-muted">afbeelding</span>}
          {post.media === "video" && post.videoSeconds != null && (
            <span className="absolute bottom-2 right-2 rounded-full bg-ink/80 px-2 py-0.5 font-mono text-[11px] text-white">{dur(post.videoSeconds)}</span>
          )}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {post.outlier >= 5 && <span className="rounded-full bg-brand px-2.5 py-0.5 font-mono text-[12px] text-white">{post.outlier}×</span>}
        {post.topPercent != null && post.topPercent <= 10 && <span className="rounded-full bg-pastel-yellow px-2.5 py-0.5 text-[12px]">Top {post.topPercent}%</span>}
      </div>

      <footer className="mt-3 flex items-center gap-4 border-t border-border pt-3 text-[12px] text-text-muted">
        <span className="inline-flex items-center gap-1" title="Likes"><Heart className="size-3.5" />{fmt(post.likes)}</span>
        <span className="inline-flex items-center gap-1" title="Reacties"><MessageCircle className="size-3.5" />{fmt(post.comments)}</span>
        <span className="inline-flex items-center gap-1" title="Gedeeld"><Repeat2 className="size-3.5" />{fmt(post.shares)}</span>
        <span className="inline-flex items-center gap-1" title="Weergaven"><Eye className="size-3.5" />{fmt(post.views)}</span>
        {inList ? (
          <button aria-label="Verwijder uit deze lijst" onClick={() => start(async () => { await setInList(inList, post.id, false); })} className="ml-auto grid size-9 place-items-center rounded-full hover:bg-black/5"><X className="size-4" /></button>
        ) : lists.length > 0 && (
          <div className="relative ml-auto">
            <button aria-label="Voeg toe aan lijst" aria-expanded={menu} onClick={() => setMenu((m) => !m)} className="grid size-9 place-items-center rounded-full hover:bg-black/5"><ListPlus className="size-4" /></button>
            {menu && (
              <div role="menu" className="absolute bottom-10 right-0 z-10 w-48 rounded-2xl bg-surface p-1.5 shadow-lg ring-1 ring-border">
                {lists.map((l) => <button key={l.id} role="menuitem" onClick={() => { setMenu(false); start(async () => { const r = await setInList(l.id, post.id, true); setError(r.ok ? null : r.error); }); }} className="flex h-9 w-full items-center rounded-xl px-3 text-left text-[14px] hover:bg-black/5">{l.name}</button>)}
              </div>
            )}
          </div>
        )}
        <button
          onClick={toggle}
          aria-pressed={saved}
          aria-label={saved ? "Verwijder uit bibliotheek" : "Bewaar in bibliotheek"}
          className={cn(inList || lists.length > 0 ? "" : "ml-auto", "grid size-9 place-items-center rounded-full transition-colors", saved ? "bg-ink text-white" : "hover:bg-black/5")}
        >
          {saved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
        </button>
      </footer>
      {error && <p role="alert" className="mt-2 text-[12px] text-destructive">{error}</p>}
    </article>
  );
}
