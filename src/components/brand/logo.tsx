import { cn } from "@/lib/utils";

/**
 * Text wordmark placeholder. Replace with <Image src="/brand/webjoy-logo.svg" />
 * as soon as the real SVG is in public/brand/.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <span
      aria-label="Webjoy"
      className={cn("relative inline-block font-black leading-none tracking-tight", className)}
    >
      <span aria-hidden>
        W<span className="text-brand">e</span>bjoy
      </span>
      <svg
        aria-hidden
        viewBox="0 0 24 8"
        className="absolute left-[46%] top-[92%] h-[0.28em] w-[0.9em] -translate-x-1/2 text-[#4BAAE8]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      >
        <path d="M2 2c2 4 6 5 10 5s8-1 10-5" />
      </svg>
    </span>
  );
}
