import {
  Plus, Library, Compass, Target, Send, Users, MessageCircle, Brain, Bell, Repeat, Bot,
  Home, Globe, Package, Mail, Megaphone, CalendarDays, Plug, Settings, Gift, Sparkles,
  type LucideIcon,
} from "lucide-react";

export type Mode = "chat" | "workspace" | "store";
export type NavItem = { label: string; href: string; icon: LucideIcon; badge?: string; locked?: boolean };
export type NavGroup = { title?: string; items: NavItem[] };

export const MODE_HOME: Record<Mode, string> = { chat: "/chat", workspace: "/home", store: "/store" };

export function modeFromPath(path: string): Mode {
  if (path === "/chat" || path.startsWith("/chat/")) return "chat";
  if (
    path === "/store" || path.startsWith("/store/") ||
    ["/integrations", "/settings", "/refer"].some((p) => path === p)
  ) return "store";
  return "workspace";
}

export const NAV: Record<Mode, NavGroup[]> = {
  workspace: [
    { items: [
      { label: "Nieuw", href: "/new", icon: Plus },
      { label: "Bibliotheek", href: "/library", icon: Library },
      { label: "Ontdek", href: "/discover", icon: Compass },
      { label: "Strategie", href: "/strategy", icon: Target, badge: "Beta" },
      { label: "Publiceren", href: "/publish", icon: Send },
    ] },
    { title: "Jouw toegang", items: [{ label: "Community", href: "/community", icon: Users }] },
  ],
  chat: [
    { items: [
      { label: "Nieuwe chat", href: "/chat", icon: Sparkles },
      { label: "Geheugen", href: "/chat/memory", icon: Brain },
      { label: "Updates", href: "/chat/updates", icon: Bell },
      { label: "Routines", href: "/chat/routines", icon: Repeat },
      { label: "Eigen AI's", href: "/chat/custom", icon: Bot },
    ] },
  ],
  store: [
    { items: [
      { label: "Nieuw", href: "/store/new", icon: Plus },
      { label: "Chat", href: "/chat", icon: MessageCircle },
    ] },
    { title: "Ontdek · Store", items: [
      { label: "Home", href: "/store", icon: Home },
      { label: "Site", href: "/store/site", icon: Globe },
      { label: "Producten", href: "/store/products", icon: Package },
      { label: "Publiek", href: "/store/audience", icon: Users },
      { label: "E-mail", href: "/store/email", icon: Mail },
      { label: "Auto-DM", href: "/store/auto-dm", icon: MessageCircle },
      { label: "Marketing", href: "/store/marketing", icon: Megaphone },
      { label: "Agenda", href: "/store/calendar", icon: CalendarDays },
    ] },
    { items: [
      { label: "Integraties", href: "/integrations", icon: Plug },
      { label: "Instellingen", href: "/settings", icon: Settings },
      { label: "Verdien met Webjoy", href: "/refer", icon: Gift },
    ] },
  ],
};

export const TEMPLATES = ["Content-ideeën", "Hooks", "Projecten"];

/** Flat label lookup for placeholder pages. */
export function titleForPath(path: string): string | undefined {
  for (const g of Object.values(NAV).flat()) for (const i of g.items) if (i.href === path) return i.label;
}
