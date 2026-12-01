import Link from "next/link";
import { cn } from "@/lib/utils";
import { DotIcon, type DotPattern } from "./dots";

const tones = {
  blue: "bg-pastel-blue",
  mint: "bg-pastel-mint",
  yellow: "bg-pastel-yellow",
  pink: "bg-pastel-pink",
  peach: "bg-pastel-peach",
  white: "bg-surface",
} as const;

export function PastelBlock({
  tone,
  title,
  pattern = "grid",
  href,
  className,
}: {
  tone: keyof typeof tones;
  title: string;
  pattern?: DotPattern;
  href: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "lift flex min-h-36 flex-col justify-between rounded-card p-5 text-[16px] font-medium",
        tones[tone],
        className,
      )}
    >
      <DotIcon pattern={pattern} className="size-6 text-brand" />
      {title}
    </Link>
  );
}
