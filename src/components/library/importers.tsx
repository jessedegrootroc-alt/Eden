import { BookOpen, Bookmark, Highlighter } from "lucide-react";

const importers = [
  { label: "Kindle", icon: BookOpen },
  { label: "X-bladwijzers", icon: Bookmark },
  { label: "Readwise", icon: Highlighter },
];

export function Importers() {
  return (
    <div className="flex flex-wrap items-center gap-2 text-[13px] text-text-muted">
      <span>Importeren uit</span>
      {importers.map(({ label, icon: Icon }) => (
        <button key={label} disabled title="Binnenkort beschikbaar" className="inline-flex h-8 items-center gap-1.5 rounded-full border border-dashed border-foreground/20 px-3 opacity-80">
          <Icon className="size-3.5" strokeWidth={1.5} /> {label}
          <span className="rounded-full bg-pastel-peach px-1.5 text-[11px] text-foreground">binnenkort</span>
        </button>
      ))}
    </div>
  );
}
