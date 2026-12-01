"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Logo } from "@/components/brand/logo";
import { SidebarContent, type SidebarBoard } from "./sidebar";
import { cn } from "@/lib/utils";

export function AppShell({ children, boards = [], chats = [], account }: { children: React.ReactNode; boards?: SidebarBoard[]; chats?: SidebarBoard[]; account: { email: string; workspace: string } }) {
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const path = usePathname();

  useEffect(() => setOpen(false), [path]);

  return (
    <div className="flex min-h-dvh bg-paper">
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 bg-[var(--bg-sidebar)] transition-[width] duration-200 ease-out md:block",
          collapsed ? "w-[72px]" : "w-[240px]",
        )}
      >
        <SidebarContent collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} boards={boards} chats={chats} account={account} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-3 px-4 md:hidden">
          <button aria-label="Open menu" onClick={() => setOpen(true)} className="rounded-full p-2 hover:bg-black/5">
            <Menu className="size-5" strokeWidth={1.5} />
          </button>
          <Logo className="text-[20px]" />
        </header>
        <main className="mx-auto w-full max-w-[1100px] flex-1 px-4 pb-24 pt-6 md:px-10 md:pt-10">{children}</main>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-[280px] bg-[var(--bg-sidebar)] p-0">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SidebarContent boards={boards} chats={chats} account={account} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
