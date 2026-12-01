import { cn } from "@/lib/utils";

type Tone = "peach" | "blue" | "mint" | "yellow" | "pink";
const bg: Record<Tone, string> = {
  peach: "bg-pastel-peach text-[#F2866B]",
  blue: "bg-pastel-blue text-[#5B6BC0]",
  mint: "bg-pastel-mint text-[#3E9C85]",
  yellow: "bg-pastel-yellow text-[#C99A2E]",
  pink: "bg-pastel-pink text-[#E060B8]",
};

/** Round pastel face. The eyes/smile "wink" when an ancestor has class `group`. */
export function Smiley({
  tone = "peach",
  className,
}: {
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn("inline-grid size-9 shrink-0 place-items-center rounded-full", bg[tone], className)}
    >
      <svg viewBox="0 0 24 24" className="size-[55%]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path className="origin-[7px_9px] group-hover:animate-[wink_600ms_ease-in-out]" d="M5.5 9.5c.6-1 2.4-1 3 0" />
        <path d="M16 9.5c.6-1 2.4-1 3 0" />
        <path d="M6 14c1.2 3.2 5.6 4.4 8.8 2.6 1.2-.7 2.2-1.7 2.7-2.6" />
      </svg>
    </span>
  );
}
