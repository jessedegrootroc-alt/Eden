import {
  Plus, Library, Compass, Target, Send, MessageCircle, Brain, Bell, Repeat, Bot,
  Home, Package, Users, Plug, Settings, Gift, Sparkles,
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
      { label: "Nieuw product", href: "/store/products", icon: Plus },
      { label: "Chat", href: "/chat", icon: MessageCircle },
    ] },
    { title: "Jouw winkel", items: [
      { label: "Home", href: "/store", icon: Home },
      { label: "Producten", href: "/store/products", icon: Package },
      { label: "Publiek", href: "/store/audience", icon: Users },
    ] },
    { items: [
      { label: "Integraties", href: "/integrations", icon: Plug },
      { label: "Instellingen", href: "/settings", icon: Settings },
      { label: "Verdien met Webjoy", href: "/refer", icon: Gift },
    ] },
  ],
};

export const TEMPLATES = ["Content-ideeën", "Hooks", "Projecten"];
