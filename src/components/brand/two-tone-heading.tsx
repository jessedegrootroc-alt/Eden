import { cn } from "@/lib/utils";

export function TwoToneHeading({
  lead,
  tail,
  as: Tag = "h1",
  className,
}: {
  lead: string;
  tail?: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  return (
    <Tag className={cn("text-[32px] leading-[1.1]", className)}>
      {lead} {tail && <span className="text-text-muted/70">{tail}</span>}
    </Tag>
  );
}
