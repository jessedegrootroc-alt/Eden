"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, List, Pencil, Check, Copy, ExternalLink, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { COPY_FIRST, PLATFORMS, composeUrl, limitFor, type PostRow } from "@/lib/publish-consts";
import { deletePost, markPosted, savePost } from "@/app/(app)/publish/actions";
import { EmptyState } from "@/components/brand/empty-state";

const code = (k: string) => PLATFORMS.find((p) => p.key === k)?.code ?? k;
const label = (k: string) => PLATFORMS.find((p) => p.key === k)?.label ?? k;
const fmt = (iso: string) => new Date(iso).toLocaleString("nl-NL", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function toLocalInput(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
function nextHour() { const d = new Date(); d.setHours(d.getHours() + 1, 0, 0, 0); return toLocalInput(d); }

function Badges({ platforms }: { platforms: string[] }) {
  return (
    <span className="flex flex-wrap gap-1" aria-label={`Platforms: ${platforms.map(label).join(", ")}`}>
      {platforms.map((p) => <span key={p} title={label(p)} className="grid size-6 place-items-center rounded-full bg-black/5 font-mono text-[10px]" aria-hidden>{code(p)}</span>)}
    </span>
  );
}

export function PublishApp({ posts }: { posts: PostRow[] }) {
  const router = useRouter();
  const [view, setView] = useState<"list" | "calendar">("list");
  const [body, setBody] = useState("");
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [when, setWhen] = useState(nextHour);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [pending, start] = useTransition();
  const composerRef = useRef<HTMLFormElement>(null);

  const { limit, by } = limitFor(platforms);
  const over = body.length - limit;

  function reset() { setBody(""); setPlatforms([]); setWhen(nextHour()); setEditingId(null); setError(null); }
  function flash(m: string) { setNote(m); setTimeout(() => setNote(null), 3000); }

  function submit(mode: "schedule" | "draft") {
    setError(null);
    start(async () => {
      const r = await savePost({ id: editingId, body, platforms, scheduledAt: when ? new Date(when).toISOString() : null, mode });
      if (!r.ok) { setError(r.error); return; }
      flash(mode === "schedule" ? "Ingepland. Zodra het moment is aangebroken, staat de post klaar om te posten." : "Concept bewaard.");
      reset(); router.refresh();
    });
  }
  function edit(p: PostRow) {
    setEditingId(p.id); setBody(p.body); setPlatforms(p.platforms); setWhen(p.scheduledAt ? toLocalInput(new Date(p.scheduledAt)) : nextHour()); setError(null);
    composerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function act(fn: () => Promise<{ ok: boolean; error?: string }>, ok: string) {
    start(async () => { const r = await fn(); if (r.ok) { flash(ok); router.refresh(); } else setError(r.error ?? "Mislukt."); });
  }

  const visible = posts.filter((p) => !filter || p.platforms.includes(filter));
  const due = visible.filter((p) => p.status === "due").sort((a, b) => a.scheduledAt!.localeCompare(b.scheduledAt!));
  const upcoming = visible.filter((p) => p.status === "scheduled").sort((a, b) => a.scheduledAt!.localeCompare(b.scheduledAt!));
  const drafts = visible.filter((p) => p.status === "draft");
  const published = visible.filter((p) => p.status === "published").sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));

  const days = useMemo(() => {
    const first = new Date(month);
    const offset = (first.getDay() + 6) % 7; // Monday first
    const start = new Date(first.getFullYear(), first.getMonth(), 1 - offset);
    return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  }, [month]);

  const Row = ({ p }: { p: PostRow }) => (
    <li className="flex flex-wrap items-start gap-3 rounded-2xl bg-surface p-4">
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-[15px]">{p.body}</p>
        {p.status !== "published" && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {p.platforms.map((k) => (
              <a key={k} href={composeUrl(k, p.body)} target="_blank" rel="noopener noreferrer"
                onClick={() => { if (COPY_FIRST.includes(k)) void navigator.clipboard?.writeText(p.body).then(() => flash("Tekst gekopieerd. Plak hem op " + label(k) + ".")); }}
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-ink px-3 text-[12px] text-white"><ExternalLink className="size-3" /> Open {label(k)}</a>
            ))}
            <button type="button" onClick={() => void navigator.clipboard?.writeText(p.body).then(() => flash("Tekst gekopieerd."), () => flash("Kopiëren lukt niet in deze browser."))} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-black/5 px-3 text-[12px] hover:bg-black/10"><Copy className="size-3" /> Kopieer tekst</button>
          </div>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-3 text-[12px] text-text-muted">
          <Badges platforms={p.platforms} />
          {p.status === "scheduled" && p.scheduledAt && <span>Gepland: {fmt(p.scheduledAt)}</span>}
          {p.status === "due" && p.scheduledAt && <span className="text-foreground">Klaar sinds {fmt(p.scheduledAt)}</span>}
          {p.status === "published" && p.publishedAt && <span>Gepost op {fmt(p.publishedAt)}</span>}
          {p.status === "draft" && <span>Concept</span>}
        </div>
      </div>
      <div className="flex items-center gap-1">
        {p.status !== "published" && (
          <>
            <button disabled={pending} onClick={() => act(() => markPosted(p.id), "Gemarkeerd als gepost.")} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-black/5 px-3 text-[13px] hover:bg-black/10"><Check className="size-3.5" /> Markeer als gepost</button>
            <button aria-label="Bewerk post" onClick={() => edit(p)} className="grid size-9 place-items-center rounded-full hover:bg-black/5"><Pencil className="size-4" strokeWidth={1.5} /></button>
          </>
        )}
        <button aria-label="Verwijder post" disabled={pending} onClick={() => { if (confirm("Deze post verwijderen?")) act(() => deletePost(p.id), "Post verwijderd."); }} className="grid size-9 place-items-center rounded-full hover:bg-black/5"><Trash2 className="size-4" strokeWidth={1.5} /></button>
      </div>
    </li>
  );
  const Section = ({ title, items }: { title: string; items: PostRow[] }) => items.length ? (
    <section aria-label={title} className="flex flex-col gap-2"><h2 className="eyebrow">{title} · {items.length}</h2><ul className="flex flex-col gap-2">{items.map((p) => <Row key={p.id} p={p} />)}</ul></section>
  ) : null;

  return (
    <div className="flex flex-col gap-8">
      <form ref={composerRef} onSubmit={(e) => { e.preventDefault(); submit("schedule"); }} aria-label="Nieuwe post" className="flex flex-col gap-4 rounded-card bg-surface p-5 md:p-6">
        <p className="eyebrow">{editingId ? "Post bewerken" : "Schrijf één keer, plan overal"}</p>
        <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={4} aria-label="Tekst van je post" placeholder="Waar gaat je post over?"
          className="w-full resize-none rounded-[16px] bg-surface-soft p-4 text-[16px] outline-none ring-1 ring-border focus:ring-2 focus:ring-brand" />
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Platforms">
          {PLATFORMS.map((p) => {
            const on = platforms.includes(p.key);
            return (
              <button type="button" key={p.key} aria-pressed={on} onClick={() => setPlatforms(on ? platforms.filter((x) => x !== p.key) : [...platforms, p.key])}
                className={cn("inline-flex h-9 items-center gap-2 rounded-full px-4 text-[14px] transition-colors", on ? "bg-ink text-white" : "bg-surface-soft ring-1 ring-border hover:bg-white")}>
                <span className="font-mono text-[11px] opacity-70" aria-hidden>{p.code}</span> {p.label}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-[13px] text-text-muted">Moment
            <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} className="h-10 rounded-xl bg-surface-soft px-3 text-[14px] text-foreground outline-none ring-1 ring-border focus:ring-2 focus:ring-brand" />
          </label>
          <span className={cn("ml-auto font-mono text-[12px]", over > 0 ? "text-destructive" : "text-text-muted")} role="status">
            {body.length} / {limit}{by ? ` (${by})` : ""}{over > 0 ? ` · ${over} te veel` : ""}
          </span>
        </div>
        {error && <p role="alert" className="text-[13px] text-destructive">{error}</p>}
        <div className="flex flex-wrap items-center gap-2">
          <button disabled={pending} className="h-11 rounded-full bg-ink px-6 text-[14px] font-medium text-white disabled:opacity-60">{editingId ? "Bewaar en plan in" : "Plan in"}</button>
          <button type="button" disabled={pending} onClick={() => submit("draft")} className="h-11 rounded-full bg-surface-soft px-5 text-[14px] ring-1 ring-border hover:bg-white disabled:opacity-60">Bewaar als concept</button>
          {editingId && <button type="button" onClick={reset} className="h-11 rounded-full px-4 text-[14px] hover:bg-black/5">Annuleer</button>}
          <span role="status" className="text-[13px] text-text-muted">{note}</span>
        </div>
        <p className="text-[12px] text-text-muted">Webjoy plant en herinnert je: je plaatst de post zelf met één klik op het platform. Automatisch posten vraagt een koppeling per platform.</p>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Weergave" className="flex rounded-full bg-black/5 p-1">
          {([["list", "Lijst", List], ["calendar", "Kalender", CalendarDays]] as const).map(([k, l, I]) => (
            <button key={k} role="tab" aria-selected={view === k} onClick={() => setView(k)} className={cn("inline-flex h-9 items-center gap-2 rounded-full px-4 text-[14px]", view === k && "bg-surface shadow-sm")}><I className="size-4" strokeWidth={1.5} /> {l}</button>
          ))}
        </div>
        <select aria-label="Filter op platform" value={filter} onChange={(e) => setFilter(e.target.value)} className="h-10 rounded-full bg-surface px-4 text-[14px] outline-none">
          <option value="">Alle platforms</option>
          {PLATFORMS.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
        </select>
      </div>

      {view === "list" ? (
        visible.length === 0 ? (
          <EmptyState title="Nog niets ingepland" benefits={["Schrijf één keer en kies je platforms", "Plan op het beste moment", "Zie alles in lijst of kalender"]} primary={{ label: "Schrijf je eerste post hierboven" }} />
        ) : (
          <div className="flex flex-col gap-6"><Section title="Klaar om te posten" items={due} /><Section title="Gepland" items={upcoming} /><Section title="Concepten" items={drafts} /><Section title="Gepost" items={published} /></div>
        )
      ) : (
        <section aria-label="Kalender" className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <button aria-label="Vorige maand" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="grid size-9 place-items-center rounded-full bg-surface hover:bg-white"><ChevronLeft className="size-4" /></button>
            <h2 className="min-w-40 text-center text-[18px] capitalize" aria-live="polite">{month.toLocaleDateString("nl-NL", { month: "long", year: "numeric" })}</h2>
            <button aria-label="Volgende maand" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="grid size-9 place-items-center rounded-full bg-surface hover:bg-white"><ChevronRight className="size-4" /></button>
          </div>
          <div className="overflow-x-auto"><div className="grid min-w-[640px] grid-cols-7 gap-1">
            {["ma", "di", "wo", "do", "vr", "za", "zo"].map((d) => <p key={d} className="eyebrow px-2 pb-1">{d}</p>)}
            {days.map((d) => {
              const inMonth = d.getMonth() === month.getMonth();
              const day = visible.filter((p) => { const t = p.scheduledAt ?? p.publishedAt; if (!t) return false; const x = new Date(t); return x.getFullYear() === d.getFullYear() && x.getMonth() === d.getMonth() && x.getDate() === d.getDate(); });
              const isToday = new Date().toDateString() === d.toDateString();
              return (
                <div key={d.toISOString()} className={cn("min-h-24 rounded-2xl p-2", inMonth ? "bg-surface" : "bg-surface/40", isToday && "ring-2 ring-brand")}>
                  <button onClick={() => { const x = new Date(d); x.setHours(9, 0, 0, 0); setWhen(toLocalInput(x)); composerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }} aria-label={`Plan op ${d.toLocaleDateString("nl-NL", { day: "numeric", month: "long" })}`} className={cn("text-[12px]", inMonth ? "" : "text-text-muted")}>{d.getDate()}</button>
                  <ul className="mt-1 flex flex-col gap-1">
                    {day.slice(0, 3).map((p) => (
                      <li key={p.id}><button onClick={() => p.status !== "published" && edit(p)} title={p.body} className={cn("flex w-full items-center gap-1 truncate rounded-lg px-1.5 py-0.5 text-left text-[11px]", p.status === "published" ? "bg-black/5 text-text-muted" : p.status === "draft" ? "bg-pastel-yellow" : p.status === "due" ? "bg-brand/30" : "bg-pastel-blue")}><span className="font-mono">{code(p.platforms[0])}</span><span className="truncate">{p.body}</span></button></li>
                    ))}
                    {day.length > 3 && <li className="px-1.5 text-[11px] text-text-muted">+{day.length - 3} meer</li>}
                  </ul>
                </div>
              );
            })}
          </div></div>
        </section>
      )}
    </div>
  );
}
