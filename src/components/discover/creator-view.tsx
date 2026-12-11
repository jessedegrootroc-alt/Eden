"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, UserCheck, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { PLATFORM_NAME } from "@/lib/discover-consts";
import { toggleFollow } from "@/app/(app)/discover/actions";
import { PostCard } from "@/components/discover/post-card";
import type { FeedPost } from "@/lib/discover";
import type { CreatorBreakdown, CreatorProfile } from "@/lib/discover-extra";

const fmt = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `${Math.round(n / 1000)}K` : String(n));

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-[20px] leading-tight">{value}</span>
      <span className="text-[12px] text-text-muted">{label}</span>
    </div>
  );
}

function BestGrid({ title, hint, rows, nameOf }: { title: string; hint: string; rows: CreatorBreakdown[]; nameOf: (k: string) => string }) {
  if (!rows.length) return null;
  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <h2 className="eyebrow">{title}</h2>
      <p className="-mt-1 text-[13px] text-text-muted">{hint}</p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((r) => (
          <li key={r.key} className="flex flex-col gap-2 rounded-card bg-surface p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[15px] font-medium">{nameOf(r.key)}</span>
              <span className="rounded-full bg-pastel-yellow px-2 py-0.5 font-mono text-[12px]">{r.best}×</span>
            </div>
            <p className="line-clamp-3 text-[13px] leading-snug text-text-muted">{r.bestText}</p>
            <span className="mt-auto pt-1 text-[12px] text-text-muted">{r.posts} {r.posts === 1 ? "post" : "posts"}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CreatorView({ profile, posts, lists }: { profile: CreatorProfile; posts: FeedPost[]; lists: { id: string; name: string }[] }) {
  const [following, setFollowing] = useState(profile.following);
  const [platform, setPlatform] = useState<string | null>(null);
  const [topic, setTopic] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const topics = useMemo(() => profile.byTopic.map((t) => t.key), [profile.byTopic]);
  const shown = posts.filter((p) => (!platform || p.platform === platform) && (!topic || p.topics.includes(topic)));

  return (
    <div className="flex flex-col gap-8">
      <Link href="/discover?view=creators" className="inline-flex items-center gap-1.5 self-start text-[14px] text-text-muted hover:text-foreground">
        <ArrowLeft className="size-4" /> Alle creators
      </Link>

      <header className="flex flex-wrap items-start gap-5 rounded-card bg-surface p-6">
        <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full bg-pastel-mint text-[20px]">{profile.name.charAt(0)}</span>
        <div className="min-w-0 flex-1">
          <h1 className="text-[26px] leading-tight tracking-tight">{profile.name}</h1>
          <p className="text-[14px] text-text-muted">@{profile.handle} · {profile.platforms.map((p) => PLATFORM_NAME[p] ?? p).join(", ")}</p>
          <div className="mt-4 flex flex-wrap gap-8">
            <Stat label="volgers" value={fmt(profile.followers)} />
            <Stat label="posts hier" value={String(profile.posts)} />
            <Stat label="beste score" value={`${profile.best}×`} />
            <Stat label="mediaan" value={`${profile.medianOutlier}×`} />
          </div>
        </div>
        <button disabled={pending} aria-pressed={following}
          onClick={() => start(async () => { const r = await toggleFollow(profile.handle); if (r.ok) { setFollowing((v) => !v); setError(null); } else setError(r.error); })}
          className={cn("inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[14px]", following ? "bg-ink text-white" : "bg-black/5 hover:bg-black/10")}>
          {following ? <UserCheck className="size-4" /> : <UserPlus className="size-4" />} {following ? "Je volgt" : "Volg"}
        </button>
        {error && <p role="alert" className="basis-full text-[13px] text-destructive">{error}</p>}
      </header>

      <BestGrid title="Beste per platform" hint="Waar het werk van deze creator het hardst aankwam." rows={profile.byPlatform} nameOf={(k) => PLATFORM_NAME[k] ?? k} />
      <BestGrid title="Beste per onderwerp" hint="Welke onderwerpen het best scoren op dit account." rows={profile.byTopic} nameOf={(k) => k} />

      <section aria-label="Alle posts" className="flex flex-col gap-3">
        <h2 className="eyebrow">Alle posts · {shown.length}</h2>
        <div className="flex flex-wrap gap-1.5">
          {profile.platforms.map((p) => (
            <button key={p} aria-pressed={platform === p} onClick={() => setPlatform(platform === p ? null : p)}
              className={cn("h-8 rounded-full px-3 text-[13px]", platform === p ? "bg-ink text-white" : "bg-black/5 hover:bg-black/10")}>{PLATFORM_NAME[p] ?? p}</button>
          ))}
          {topics.map((t) => (
            <button key={t} aria-pressed={topic === t} onClick={() => setTopic(topic === t ? null : t)}
              className={cn("h-8 rounded-full px-3 text-[13px]", topic === t ? "bg-brand text-white" : "bg-black/5 hover:bg-black/10")}>{t}</button>
          ))}
        </div>
        {shown.length === 0 ? (
          <p className="rounded-card bg-surface p-6 text-[14px] text-text-muted">Geen posts met deze combinatie. Haal een filter weg.</p>
        ) : (
          <div className="columns-1 gap-3 sm:columns-2 lg:columns-3">{shown.map((p) => <PostCard key={p.id} post={p} lists={lists} />)}</div>
        )}
      </section>
    </div>
  );
}
