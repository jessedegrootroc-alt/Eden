import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-gradient-to-br from-[#F6EEEA] via-paper to-[#E4E3EC]">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-4 py-6">
        <Link href="/" aria-label="Webjoy"><Logo className="text-[22px]" /></Link>
      </header>
      <main className="mx-auto max-w-3xl px-4 pb-20">{children}</main>
    </div>
  );
}
