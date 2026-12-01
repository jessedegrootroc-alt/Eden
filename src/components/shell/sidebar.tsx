"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronsLeft, ChevronsRight, ChevronsUpDown, Plus, Search, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { DotIcon } from "@/components/brand/dots";
import { cn } from "@/lib/utils";
import { MODE_HOME, NAV, TEMPLATES, modeFromPath, type Mode } from "@/lib/nav";
import { nl } from "@/copy/nl";
import { usePlan } from "@/lib/plan";
import { signOut } from "@/app/(auth)/actions";

const MODES: Mode[] = ["chat", "workspace", "store"];

export type SidebarBoard = { id: string; name: string };

export function SidebarContent({ collapsed = false, onToggle, boards = [], chats = [], account }: { collapsed?: boolean; onToggle?: () => void; boards?: SidebarBoard[]; chats?: SidebarBoard[]; account: { email: string; workspace: string } }) {
  const path = usePathname();
  const mode = modeFromPath(path);
  const [upgradeOpen, setUpgradeOpen] = useState(true);
  const { plan } = usePlan();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex h-full flex-col gap-4 p-3">
      <div className={cn("flex items-center gap-2 px-2 pt-1", collapsed && "justify-center px-0")}>
        <Link href="/home" aria-label="Webjoy home"><Logo className="text-[22px]" /></Link>
      </div>

      <div role="tablist" aria-label="Modus" className={cn("flex rounded-full bg-black/5 p-1", collapsed && "flex-col")}>
        {MODES.map((m) => (
          <Link
            key={m}
            role="tab"
            aria-selected={m === mode}
            href={MODE_HOME[m]}
            className={cn(
              "flex-1 rounded-full px-2 py-1.5 text-center text-[13px] transition-colors duration-200",
              m === mode ? "bg-surface font-medium shadow-sm" : "text-text-muted hover:text-foreground",
            )}
          >
            {collapsed ? nl.modes[m][0] : nl.modes[m]}
          </Link>
        ))}
      </div>

      <nav aria-label="Hoofdnavigatie" className="flex flex-1 flex-col gap-4 overflow-y-auto">
        {NAV[mode].map((group, gi) => (
          <div key={gi} className="flex flex-col gap-0.5">
            {group.title && !collapsed && <p className="eyebrow px-3 pb-1 pt-2">{group.title}</p>}
            {group.items.map((item) => {
              const active = path === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-9 items-center gap-3 rounded-full px-3 text-[14px] transition-colors duration-200",
                    active ? "bg-surface font-medium shadow-sm" : "hover:bg-black/5",
                    collapsed && "justify-center px-0",
                  )}
                >
                  <Icon className={cn("size-4 shrink-0", active && "text-brand")} strokeWidth={1.5} />
                  {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                  {!collapsed && item.badge && (
                    <span className="rounded-full bg-pastel-peach px-2 py-0.5 text-[11px]">{item.badge}</span>
                  )}
                  {!collapsed && item.href === "/new" && <Search className="size-4 text-text-muted" strokeWidth={1.5} />}
                </Link>
              );
            })}
          </div>
        ))}

        {mode === "chat" && !collapsed && chats.length > 0 && (
          <div className="flex flex-col gap-0.5">
            <p className="eyebrow px-3 pb-1 pt-2">Recente chats</p>
            {chats.map((c) => {
              const href = `/chat/${c.id}`;
              const active = path === href;
              return (
                <Link key={c.id} href={href} aria-current={active ? "page" : undefined} className={cn("flex h-9 items-center rounded-full px-3 text-[14px] transition-colors", active ? "bg-surface font-medium shadow-sm" : "hover:bg-black/5")}>
                  <span className="truncate">{c.name}</span>
                </Link>
              );
            })}
          </div>
        )}

        {mode === "workspace" && !collapsed && (
          <div className="flex flex-col gap-0.5">
            <p className="eyebrow px-3 pb-1 pt-2">Mijn ruimte</p>
            {boards.map((b) => {
              const href = `/boards/${b.id}`;
              const active = path === href;
              return (
                <Link key={b.id} href={href} aria-current={active ? "page" : undefined}
                  className={cn("flex h-9 items-center gap-3 rounded-full px-3 text-[14px] transition-colors", active ? "bg-surface font-medium shadow-sm" : "hover:bg-black/5")}>
                  <DotIcon pattern="grid" className={cn("size-4", active ? "text-brand" : "text-text-muted")} />
                  <span className="truncate">{b.name}</span>
                </Link>
              );
            })}
            <Link href="/boards/new" className="flex h-9 items-center gap-3 rounded-full px-3 text-[14px] hover:bg-black/5">
              <Plus className="size-4" strokeWidth={1.5} /> Nieuw board
            </Link>
            <p className="px-3 pb-1 pt-3 text-[12px] text-text-muted">Probeer er een</p>
            {TEMPLATES.map((t) => (
              <Link
                key={t}
                href={`/boards/new?template=${encodeURIComponent(t)}`}
                className="mx-1 my-0.5 flex h-9 items-center gap-3 rounded-full border border-dashed border-foreground/20 px-3 text-[14px] text-text-muted hover:border-foreground/40 hover:text-foreground"
              >
                <DotIcon pattern="grid" className="size-4 text-brand" /> {t}
              </Link>
            ))}
          </div>
        )}
      </nav>

      {!collapsed && upgradeOpen && plan === "free" && (
        <div className="relative rounded-card bg-surface p-4">
          <button
            aria-label="Sluit upgrade-kaart"
            onClick={() => setUpgradeOpen(false)}
            className="absolute right-3 top-3 rounded-full p-1 text-text-muted hover:bg-black/5"
          >
            <X className="size-3.5" />
          </button>
          <p className="eyebrow">Gratis · 3/10 opslagen</p>
          <p className="mt-2 text-[15px] font-medium leading-snug">Haal meer uit Webjoy</p>
          <p className="mt-1 text-[13px] text-text-muted">Ontgrendel Publiceren, Strategie en onbeperkt opslaan.</p>
          <Link href="/settings" className="mt-3 inline-flex h-9 items-center rounded-full bg-ink px-4 text-[13px] font-medium text-white">
            Upgrade
          </Link>
        </div>
      )}

      <div className={cn("flex items-center gap-2", collapsed && "flex-col")}>
        <div className={cn("relative flex-1", collapsed && "flex-none")}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="Account"
            className={cn("flex w-full items-center gap-2 rounded-full p-1.5 text-left hover:bg-black/5", collapsed && "w-auto")}
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-pastel-peach text-[13px] font-medium">{(account.workspace[0] ?? "W").toUpperCase()}</span>
            {!collapsed && (
              <>
                <span className="min-w-0 flex-1"><span className="block truncate text-[14px]">{account.workspace}</span><span className="block truncate text-[12px] text-text-muted">{account.email}</span></span>
                <ChevronsUpDown className="size-4 text-text-muted" strokeWidth={1.5} />
              </>
            )}
          </button>
          {menuOpen && (
            <div role="menu" className="absolute bottom-12 left-0 z-30 w-56 rounded-2xl bg-surface p-1.5 shadow-lg ring-1 ring-border">
              <Link role="menuitem" href="/settings" onClick={() => setMenuOpen(false)} className="flex h-9 items-center rounded-xl px-3 text-[14px] hover:bg-black/5">Instellingen</Link>
              <Link role="menuitem" href="/update-password" onClick={() => setMenuOpen(false)} className="flex h-9 items-center rounded-xl px-3 text-[14px] hover:bg-black/5">Wachtwoord wijzigen</Link>
              <form action={signOut}><button role="menuitem" className="flex h-9 w-full items-center rounded-xl px-3 text-left text-[14px] hover:bg-black/5">Uitloggen</button></form>
            </div>
          )}
        </div>
        {onToggle && (
          <button
            onClick={onToggle}
            aria-label={collapsed ? "Klap zijbalk uit" : "Klap zijbalk in"}
            className="rounded-full p-2 text-text-muted hover:bg-black/5"
          >
            {collapsed ? <ChevronsRight className="size-4" /> : <ChevronsLeft className="size-4" />}
          </button>
        )}
      </div>
    </div>
  );
}
