"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { TEMPLATES } from "@/lib/board-consts";
import { createBoard } from "@/app/(app)/boards/actions";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="inline-flex h-11 items-center gap-2 self-start rounded-full bg-ink px-6 text-[14px] font-medium text-white disabled:opacity-60">
      {pending && <Loader2 className="size-4 animate-spin" />} Maak board
    </button>
  );
}

export function NewBoardForm({ initialTemplate }: { initialTemplate?: string }) {
  const start = initialTemplate && TEMPLATES[initialTemplate] ? initialTemplate : "Leeg board";
  const [tpl, setTpl] = useState(start);
  const [state, action] = useActionState(createBoard, null);

  return (
    <form action={action} className="flex flex-col gap-6 rounded-card bg-surface p-7">
      <input type="hidden" name="template" value={tpl} />
      <label className="flex flex-col gap-2 text-[14px]">
        Naam
        <input name="name" key={tpl} defaultValue={tpl === "Leeg board" ? "" : tpl} maxLength={80} required placeholder="Bijvoorbeeld: Content Q1"
          className="h-12 rounded-[16px] bg-surface-soft px-4 text-[16px] outline-none ring-1 ring-border focus:ring-2 focus:ring-brand" />
      </label>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[14px]">Begin met een sjabloon</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {Object.entries(TEMPLATES).map(([k, v]) => (
            <button type="button" key={k} aria-pressed={tpl === k} onClick={() => setTpl(k)}
              className={cn("rounded-2xl p-4 text-left transition-colors", tpl === k ? "bg-ink text-white" : "bg-surface-soft ring-1 ring-border hover:bg-white")}>
              <span className="block text-[15px] font-medium">{k}</span>
              <span className={cn("block text-[13px]", tpl === k ? "text-white/70" : "text-text-muted")}>{v.columns.join(" · ")}</span>
            </button>
          ))}
        </div>
      </fieldset>
      {state?.error && <p role="alert" className="text-[13px] text-destructive">{state.error}</p>}
      <Submit />
    </form>
  );
}
