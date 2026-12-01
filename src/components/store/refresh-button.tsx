"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { RefreshCw } from "lucide-react";

export function RefreshButton() {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button onClick={() => start(() => router.refresh())} disabled={pending} className="inline-flex h-10 items-center gap-2 rounded-full bg-surface px-4 text-[14px] hover:bg-white disabled:opacity-60">
      <RefreshCw className={pending ? "size-4 animate-spin" : "size-4"} strokeWidth={1.5} /> Ververs
    </button>
  );
}
