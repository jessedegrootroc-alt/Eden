import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-gradient-to-br from-[#F6EEEA] via-paper to-[#E4E3EC] px-4 py-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <Link href="/login" aria-label="Webjoy" className="self-center"><Logo className="text-[28px]" /></Link>
        <div className="rounded-card bg-surface p-7 shadow-[0_20px_60px_-30px_rgba(50,50,50,.35)]">{children}</div>
      </div>
    </div>
  );
}
