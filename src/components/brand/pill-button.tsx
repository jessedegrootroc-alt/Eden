import Link from "next/link";
import { cn } from "@/lib/utils";
import { Smiley } from "./smiley";

type Props = {
  variant?: "ink" | "paper";
  smiley?: boolean;
  href?: string;
  className?: string;
  children: React.ReactNode;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className">;

export function PillButton({ variant = "ink", smiley, href, className, children, ...rest }: Props) {
  const cls = cn(
    "group inline-flex items-center gap-3 rounded-full text-[14px] font-medium transition-[transform,background-color] duration-200 ease-out hover:-translate-y-px active:translate-y-0",
    variant === "ink"
      ? "bg-ink text-white hover:bg-black"
      : "bg-surface text-foreground shadow-[0_0_0_1px_var(--border)] hover:bg-white",
    smiley ? "h-12 pl-1.5 pr-5" : "h-10 px-5",
    className,
  );
  const inner = (
    <>
      {smiley && <Smiley />}
      {children}
    </>
  );
  if (href) return <Link href={href} className={cls}>{inner}</Link>;
  return <button className={cls} {...rest}>{inner}</button>;
}
