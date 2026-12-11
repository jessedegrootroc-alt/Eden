"use client";

import { useEffect, useRef } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { FOLLOWER_RANGES, OUTLIERS, PERCENTILES, PERIODS, PLATFORMS, PLATFORM_NAME, SORTS } from "@/lib/discover-consts";

type Setter = (next: Record<string, string | null>) => void;

function Group({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="eyebrow">{title}</h3>
      {children}
      {hint && <p className="text-[12px] leading-snug text-text-muted">{hint}</p>}
    </section>
  );
}

function Pill({ on, children, ...rest }: { on: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" aria-pressed={on} {...rest}
      className={cn("h-8 rounded-full px-3 text-[13px] transition-colors", on ? "bg-ink text-white" : "bg-black/5 hover:bg-black/10")}>
      {children}
    </button>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-1 items-center gap-2 text-[12px] text-text-muted">
      {label}
      <input type="number" min={0} inputMode="numeric" value={value} onChange={(e) => onChange(e.target.value)}
        className="h-8 w-full min-w-0 rounded-lg bg-black/5 px-2 text-[13px] text-foreground outline-none focus:ring-2 focus:ring-brand" />
    </label>
  );
}

export function FilterPanel({ sp, set, onClose }: { sp: URLSearchParams; set: Setter; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const platforms = (sp.get("platforms") ?? "").split(",").filter(Boolean);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onClose(); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); };
  }, [onClose]);

  function togglePlatform(k: string) {
    const next = platforms.includes(k) ? platforms.filter((x) => x !== k) : [...platforms, k];
    set({ platforms: next.length ? next.join(",") : null });
  }
  function followerRange(min: number, max: number | null) {
    const active = sp.get("fmin") === String(min) && (sp.get("fmax") ?? "") === (max ? String(max) : "");
    return { active, apply: () => set(active ? { fmin: null, fmax: null } : { fmin: String(min), fmax: max ? String(max) : null }) };
  }
  const one = (key: string, value: string) => () => set({ [key]: sp.get(key) === value ? null : value });

  return (
    <div ref={ref} role="dialog" aria-label="Filters"
      className="absolute right-0 top-full z-30 mt-2 max-h-[70vh] w-[min(46rem,calc(100vw-2rem))] overflow-auto rounded-card bg-surface p-5 shadow-xl ring-1 ring-border">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-[15px] font-medium">Filters</p>
        <button type="button" aria-label="Sluit filters" onClick={onClose} className="grid size-8 place-items-center rounded-full hover:bg-black/5"><X className="size-4" /></button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Group title="Platforms" hint={`${platforms.length || PLATFORMS.length} van ${PLATFORMS.length} geselecteerd`}>
          <ul className="flex flex-col gap-1">
            {PLATFORMS.map((k) => (
              <li key={k}>
                <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1.5 py-1 text-[14px] hover:bg-black/5">
                  <input type="checkbox" checked={platforms.includes(k)} onChange={() => togglePlatform(k)} className="size-4 accent-black" />
                  {PLATFORM_NAME[k]}
                </label>
              </li>
            ))}
          </ul>
          {platforms.length > 0 && <button type="button" onClick={() => set({ platforms: null })} className="self-start text-[12px] underline underline-offset-4">Alles tonen</button>}
        </Group>

        <Group title="Volgers" hint="Of vul zelf een grens in om grote accounts te verbergen.">
          <div className="flex flex-wrap gap-1.5">
            {FOLLOWER_RANGES.map((r) => {
              const { active, apply } = followerRange(r.min, r.max);
              return <Pill key={r.key} on={active} onClick={apply}>{r.label}</Pill>;
            })}
          </div>
          <div className="mt-1 flex gap-2">
            <NumberField label="Min" value={sp.get("fmin") ?? ""} onChange={(v) => set({ fmin: v || null })} />
            <NumberField label="Max" value={sp.get("fmax") ?? ""} onChange={(v) => set({ fmax: v || null })} />
          </div>
        </Group>

        <Group title="Sorteer op">
          <div className="flex flex-wrap gap-1.5">
            {SORTS.map((s) => <Pill key={s.key} on={sp.get("sort") === s.key} onClick={one("sort", s.key)}>{s.label}</Pill>)}
          </div>
        </Group>

        <Group title="Minimale uitbijterscore" hint="Hoeveel keer boven het eigen gemiddelde van die creator een post moet scoren.">
          <div className="flex flex-wrap gap-1.5">
            {OUTLIERS.map((n) => <Pill key={n} on={sp.get("outlier") === String(n)} onClick={one("outlier", String(n))}>{n}× of meer</Pill>)}
          </div>
        </Group>

        <Group title="Creator-percentiel" hint="Toont ook posts uit de eigen top van een creator, ook onder de uitbijtergrens.">
          <div className="flex flex-wrap gap-1.5">
            {PERCENTILES.map((n) => <Pill key={n} on={sp.get("pct") === String(n)} onClick={one("pct", String(n))}>Top {n}%</Pill>)}
          </div>
        </Group>

        <Group title="Geplaatst binnen">
          <div className="flex flex-wrap gap-1.5">
            {PERIODS.map((p) => <Pill key={p.key} on={sp.get("period") === p.key} onClick={one("period", p.key)}>{p.label}</Pill>)}
          </div>
        </Group>

        <Group title="Minimale cijfers" hint="Elk getal geldt alleen voor platforms die het meten.">
          <div className="flex flex-col gap-2">
            <NumberField label="Likes" value={sp.get("likes") ?? ""} onChange={(v) => set({ likes: v || null })} />
            <NumberField label="Views" value={sp.get("views") ?? ""} onChange={(v) => set({ views: v || null })} />
            <NumberField label="Shares" value={sp.get("shares") ?? ""} onChange={(v) => set({ shares: v || null })} />
          </div>
        </Group>

        <Group title="Vorm">
          <Pill on={sp.get("novideo") === "1"} onClick={one("novideo", "1")}>Verberg video&apos;s</Pill>
        </Group>
      </div>
    </div>
  );
}

/** The keys this panel owns, so the toggle can count them and the reset can clear them. */
export const PANEL_KEYS = ["platforms", "fmin", "fmax", "sort", "outlier", "pct", "period", "likes", "views", "shares", "novideo"];

export function FilterToggle({ count, open, onClick }: { count: number; open: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-expanded={open}
      className={cn("inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px]", count > 0 || open ? "bg-ink text-white" : "bg-black/5 hover:bg-black/10")}>
      <SlidersHorizontal className="size-3.5" />
      Filters{count > 0 ? ` · ${count}` : ""}
    </button>
  );
}
