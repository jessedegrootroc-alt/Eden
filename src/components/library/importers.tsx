"use client";

import { useActionState, useRef } from "react";
import { useFormStatus } from "react-dom";
import { BookOpen, Highlighter, Loader2 } from "lucide-react";
import { importHighlights, type ImportState } from "@/app/(app)/library/import-action";

function Button({ label, icon: Icon, onClick }: { label: string; icon: typeof BookOpen; onClick: () => void }) {
  const { pending } = useFormStatus();
  return (
    <button type="button" disabled={pending} onClick={onClick} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-surface px-3 hover:bg-white disabled:opacity-60">
      {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Icon className="size-3.5" strokeWidth={1.5} />} {label}
    </button>
  );
}

function ImportForm({ kind, label, accept, icon }: { kind: "kindle" | "readwise"; label: string; accept: string; icon: typeof BookOpen }) {
  const [state, action] = useActionState<ImportState, FormData>(importHighlights, null);
  const file = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  return (
    <form ref={form} action={action} className="contents">
      <input type="hidden" name="kind" value={kind} />
      <input ref={file} type="file" name="file" accept={accept} aria-label={`Bestand voor ${label}`} className="sr-only" tabIndex={-1} onChange={() => file.current?.files?.length && form.current?.requestSubmit()} />
      <Button label={label} icon={icon} onClick={() => file.current?.click()} />
      {state && !state.ok && <p role="alert" className="basis-full text-destructive">{state.error}</p>}
      {state?.ok && <p role="status" className="basis-full">{state.added} highlights toegevoegd{state.skipped ? `, ${state.skipped} stonden er al` : ""}. Bekijk ze onder Highlights.</p>}
    </form>
  );
}

export function Importers() {
  return (
    <div className="flex flex-wrap items-center gap-2 text-[13px] text-text-muted">
      <span>Importeren uit</span>
      <ImportForm kind="kindle" label="Kindle (My Clippings.txt)" accept=".txt,text/plain" icon={BookOpen} />
      <ImportForm kind="readwise" label="Readwise (CSV)" accept=".csv,text/csv" icon={Highlighter} />
    </div>
  );
}
