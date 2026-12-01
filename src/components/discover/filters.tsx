"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Lock, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePlan } from "@/lib/plan";
import { CHIPS, PLATFORMS, TOPICS } from "@/lib/discover-consts";

const PLATFORM_NAME: Record<string, string> = { x: "X", linkedin: "LinkedIn", instagram: "Instagram", tiktok: "TikTok", threads: "Threads", youtube: "YouTube" };

export function Filters() {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const [, start] = useTransition();
  const { can } = usePlan();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const view = sp.get("view") ?? "discover";
  const chip = sp.get("chip");
  const topic = sp.get("topic");

  function set(next: Record<string, string | null>) {
    const p = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(next)) { if (v) p.set(k, v); else p.delete(k); }
    start(() => router.replace(`${path}?${p.toString()}`, { scroll: false }));
  }

  useEffect(() => {
    if (q === (sp.get("q") ?? "")) return;
    const t = setTimeout(() => set({ q: q || null }), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const tabs = [
    { key: "discover", label: "Ontdek", locked: false },
    { key: "creators", label: "Creators", locked: !can("discover.creators") },
    { key: "lists", label: "Lijsten", locked: !can("discover.lists") },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" aria-label="Weergave" className="flex gap-1">
        {tabs.map((t) => (
          <button key={t.key} role="tab" aria-selected={view === t.key} onClick={() => set({ view: t.key === "discover" ? null : t.key })}
            className={cn("inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[14px]", view === t.key ? "bg-ink text-white" : "text-text-muted hover:bg-black/5 hover:text-foreground")}>
            {t.label} {t.locked && <Lock className="size-3.5" aria-label="Vergrendeld" />}
          </button>
        ))}
      </div>

      {view === "discover" && (
        <>
          <div className="flex flex-wrap items-center gap-2 rounded-[28px] bg-surface p-1.5 pl-4 md:flex-nowrap md:rounded-full">
            <Search className="size-4 text-text-muted" strokeWidth={1.5} />
            <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Zoek posts en creators" placeholder="Zoek posts, creators of onderwerpen"
              className="h-9 min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-text-muted" />
            <select aria-label="Platform" value={sp.get("platform") ?? ""} onChange={(e) => set({ platform: e.target.value || null })}
              className="h-9 rounded-full bg-black/5 px-3 text-[13px] outline-none">
              <option value="">Alle platforms</option>
              {PLATFORMS.map((p) => <option key={p} value={p}>{PLATFORM_NAME[p]}</option>)}
            </select>
          </div>

          <div className="flex flex-wrap gap-2" aria-label="Type posts">
            {CHIPS.map((c) => (
              <button key={c.key} aria-pressed={chip === c.key} onClick={() => set({ chip: chip === c.key ? null : c.key })}
                className={cn("h-9 rounded-full px-4 text-[14px]", chip === c.key ? "bg-ink text-white" : "bg-surface hover:bg-white")}>
                {c.label}
              </button>
            ))}
          </div>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" aria-label="Onderwerpen">
            {TOPICS.map((t) => (
              <button key={t} aria-pressed={topic === t} onClick={() => set({ topic: topic === t ? null : t })}
                className={cn("h-8 shrink-0 rounded-full px-3 text-[13px]", topic === t ? "bg-brand text-white" : "bg-black/5 hover:bg-black/10")}>
                {t}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
