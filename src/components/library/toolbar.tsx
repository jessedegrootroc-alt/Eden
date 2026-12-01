"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { LayoutGrid, List, Search, SlidersHorizontal, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { TABS } from "@/lib/library-tabs";

export function Toolbar({ tags }: { tags: string[] }) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const [, start] = useTransition();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [showTags, setShowTags] = useState(Boolean(sp.get("tag")));
  const tab = sp.get("tab") ?? "reading";
  const view = sp.get("view") ?? "grid";
  const tag = sp.get("tag");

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

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 rounded-full bg-surface p-1.5 pl-4">
        <Search className="size-4 text-text-muted" strokeWidth={1.5} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Zoek in je bibliotheek"
          placeholder="Zoek notities, PDF's en meer, of typ # voor tags"
          className="h-9 flex-1 bg-transparent text-[14px] outline-none placeholder:text-text-muted"
        />
        <button aria-label="Slim zoeken met Joy (binnenkort)" title="Slim zoeken komt eraan" className="grid size-9 place-items-center rounded-full text-text-muted hover:bg-black/5">
          <Sparkles className="size-4" strokeWidth={1.5} />
        </button>
        <button
          aria-pressed={showTags}
          onClick={() => setShowTags((s) => !s)}
          className={cn("inline-flex h-9 items-center gap-2 rounded-full px-3 text-[13px] hover:bg-black/5", (showTags || tag) && "bg-black/5")}
        >
          <SlidersHorizontal className="size-4" strokeWidth={1.5} /> Filter
        </button>
      </div>

      {showTags && (
        <div className="flex flex-wrap gap-2" aria-label="Filter op tag">
          {tags.map((t) => (
            <button key={t} aria-pressed={tag === t} onClick={() => set({ tag: tag === t ? null : t })}
              className={cn("h-8 rounded-full px-3 text-[13px]", tag === t ? "bg-ink text-white" : "bg-surface hover:bg-white")}>
              #{t}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <div role="tablist" aria-label="Type" className="-mx-1 flex gap-1 overflow-x-auto px-1">
          {TABS.map((t) => (
            <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => set({ tab: t.key })}
              className={cn("h-9 shrink-0 rounded-full px-4 text-[14px] transition-colors", tab === t.key ? "bg-ink text-white" : "text-text-muted hover:bg-black/5 hover:text-foreground")}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex shrink-0 rounded-full bg-black/5 p-1">
          {([["grid", LayoutGrid, "Rasterweergave"], ["list", List, "Lijstweergave"]] as const).map(([k, Icon, label]) => (
            <button key={k} aria-label={label} aria-pressed={view === k} onClick={() => set({ view: k })}
              className={cn("grid size-8 place-items-center rounded-full", view === k && "bg-surface shadow-sm")}>
              <Icon className="size-4" strokeWidth={1.5} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
