import { FileText, Globe, Image as ImageIcon, Table2, StickyNote, Quote } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LibraryCard } from "@/lib/library";

const icon = { link: Globe, note: StickyNote, doc: FileText, table: Table2, image: ImageIcon, pdf: FileText } as const;
const tint = ["bg-pastel-blue", "bg-pastel-mint", "bg-pastel-yellow", "bg-pastel-pink", "bg-pastel-peach"];

function host(url: string | null) {
  try { return url ? new URL(url).hostname.replace(/^www\./, "") : null; } catch { return null; }
}

export function CardList({ cards, view }: { cards: LibraryCard[]; view: "grid" | "list" }) {
  return (
    <ul className={cn(view === "grid" ? "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3" : "flex flex-col gap-2")}>
      {cards.map((c, i) => {
        const Icon = c.isHighlight ? Quote : icon[c.type];
        const text = (c.body as { excerpt?: string; text?: string }).excerpt || (c.body as { text?: string }).text;
        const h = host(c.url);
        const inner = (
          <>
            {view === "grid" && c.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={c.imageUrl} alt="" loading="lazy" className="mb-3 h-32 w-full rounded-2xl object-cover" />
            )}
            <div className="flex items-start gap-3">
              <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", tint[i % tint.length])}>
                <Icon className="size-4" strokeWidth={1.5} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-[15px] font-medium leading-snug">{c.title}</p>
                {h && <p className="mt-0.5 truncate font-mono text-[12px] text-text-muted">{h}</p>}
                {view === "grid" && text && <p className="mt-2 line-clamp-2 text-[13px] text-text-muted">{text}</p>}
                {c.tags.length > 0 && (
                  <p className="mt-2 flex flex-wrap gap-1.5">
                    {c.tags.map((t) => <span key={t} className="rounded-full bg-black/5 px-2 py-0.5 text-[12px]">#{t}</span>)}
                  </p>
                )}
              </div>
            </div>
          </>
        );
        const cls = "lift block rounded-card bg-surface p-4";
        return (
          <li key={c.id}>
            {c.url ? <a href={c.url} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a> : <div className={cls}>{inner}</div>}
          </li>
        );
      })}
    </ul>
  );
}
