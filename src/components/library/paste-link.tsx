"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Link2, Loader2, Check } from "lucide-react";
import { addLink, type AddLinkResult } from "@/app/(app)/library/actions";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-5 text-[14px] font-medium text-white disabled:opacity-60">
      {pending && <Loader2 className="size-4 animate-spin" />} Bewaar
    </button>
  );
}

export function PasteLink() {
  const [state, action] = useActionState<AddLinkResult | null, FormData>(addLink, null);
  return (
    <div className="flex flex-col gap-2">
      <form id="paste-link" action={action} className="flex items-center gap-2 rounded-full bg-surface p-1.5 pl-4">
        <Link2 className="size-4 text-text-muted" strokeWidth={1.5} />
        <input name="url" aria-label="Link om op te slaan" placeholder="Plak een link" className="h-9 flex-1 bg-transparent text-[14px] outline-none placeholder:text-text-muted" />
        <Submit />
      </form>
      {state && !state.ok && <p role="alert" className="px-4 text-[13px] text-destructive">{state.error}</p>}
      {state?.ok && (
        <p role="status" className="flex items-center gap-2 px-4 text-[13px] text-text-muted">
          <Check className="size-4 text-brand" /> Opgeslagen: {state.title} · {state.tags.join(", ")}
        </p>
      )}
    </div>
  );
}
