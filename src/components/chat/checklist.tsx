import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function Checklist({ progress }: { progress: { chats: number; memories: number; routines: number; customs: number } }) {
  const items = [
    { label: "Stel Joy je eerste vraag", done: progress.chats > 0, href: "/chat" },
    { label: "Laat Joy iets onthouden", done: progress.memories > 0, href: "/chat/memory" },
    { label: "Plan een routine", done: progress.routines > 0, href: "/chat/routines" },
    { label: "Maak een eigen AI", done: progress.customs > 0, href: "/chat/custom" },
  ];
  const done = items.filter((i) => i.done).length;
  if (done === items.length) return null;
  return (
    <section aria-label="Aan de slag met Joy" className="rounded-card bg-surface p-5">
      <p className="eyebrow mb-3">Aan de slag · {done} van {items.length}</p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {items.map((i) => (
          <li key={i.label}>
            <Link href={i.href} className={cn("flex items-center gap-3 rounded-2xl p-2.5 text-[14px] hover:bg-black/5", i.done && "text-text-muted")}>
              <span className={cn("grid size-6 place-items-center rounded-full border", i.done ? "border-transparent bg-brand text-white" : "border-foreground/20")}>{i.done && <Check className="size-3.5" />}</span>
              <span className={cn(i.done && "line-through")}>{i.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
