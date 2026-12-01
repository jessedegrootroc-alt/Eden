import { Check } from "lucide-react";
import { PillButton } from "./pill-button";
import { DotIcon } from "./dots";
import { Smiley } from "./smiley";

export function EmptyState({
  title, benefits, primary, secondary,
}: {
  title: string;
  benefits: string[];
  primary: { label: string; href?: string };
  secondary?: { label: string; href: string };
}) {
  return (
    <section className="grid overflow-hidden rounded-card bg-surface md:grid-cols-2">
      <div className="flex flex-col gap-4 p-7">
        <h2 className="text-[24px]">{title}</h2>
        <ul className="flex flex-col gap-2">
          {benefits.map((b) => (
            <li key={b} className="flex items-center gap-2 text-[14px] text-text-muted">
              <Check className="size-4 text-brand" /> {b}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          {primary.href ? <PillButton href={primary.href}>{primary.label}</PillButton> : <span className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-[14px] font-medium text-white">{primary.label}</span>}
          {secondary && <PillButton href={secondary.href} variant="paper">{secondary.label}</PillButton>}
        </div>
      </div>
      <div aria-hidden className="relative hidden min-h-44 bg-gradient-to-br from-pastel-mint via-pastel-blue to-pastel-pink md:block">
        <DotIcon pattern="diamond" className="absolute left-8 top-8 size-10 text-brand" />
        <Smiley tone="yellow" className="absolute bottom-8 right-10 size-14" />
      </div>
    </section>
  );
}
