"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { createQuickCard } from "@/app/(app)/new/actions";

const TYPES = [{ k: "note", l: "Idee", ph: "Wat is je idee?" }, { k: "doc", l: "Document", ph: "Titel van je document" }, { k: "table", l: "Tabel", ph: "Naam van je tabel" }] as const;

function Submit() {
  const { pending } = useFormStatus();
  return <button disabled={pending} className="inline-flex h-11 items-center gap-2 self-start rounded-full bg-ink px-6 text-[14px] font-medium text-white disabled:opacity-60">{pending && <Loader2 className="size-4 animate-spin" />} Bewaar</button>;
}

export function QuickCardForm({ initial }: { initial: "note" | "doc" | "table" }) {
  const [type, setType] = useState(initial);
  const [state, action] = useActionState(createQuickCard, null);
  const t = TYPES.find((x) => x.k === type)!;
  return (
    <form action={action} className="flex flex-col gap-4 rounded-card bg-surface p-6">
      <input type="hidden" name="type" value={type} />
      <div role="radiogroup" aria-label="Type" className="flex gap-2">
        {TYPES.map((x) => <button type="button" role="radio" aria-checked={type === x.k} key={x.k} onClick={() => setType(x.k)} className={cn("h-10 rounded-full px-5 text-[14px]", type === x.k ? "bg-ink text-white" : "bg-surface-soft ring-1 ring-border hover:bg-white")}>{x.l}</button>)}
      </div>
      <input name="title" aria-label="Titel" maxLength={200} placeholder={t.ph} autoFocus className="h-12 rounded-[16px] bg-surface-soft px-4 text-[16px] outline-none ring-1 ring-border focus:ring-2 focus:ring-brand" />
      <textarea name="text" aria-label="Tekst" rows={5} maxLength={20000} placeholder="Meer details (optioneel)" className="resize-none rounded-[16px] bg-surface-soft p-4 text-[15px] outline-none ring-1 ring-border focus:ring-2 focus:ring-brand" />
      {state?.error && <p role="alert" className="text-[13px] text-destructive">{state.error}</p>}
      <Submit />
    </form>
  );
}
