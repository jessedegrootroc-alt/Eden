import { Check, Clock, AlertCircle } from "lucide-react";
import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { getIntegrations } from "@/lib/integrations";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const BADGE = {
  connected: { label: "Gekoppeld", icon: Check, cls: "bg-pastel-mint" },
  needs_setup: { label: "Nog instellen", icon: AlertCircle, cls: "bg-pastel-yellow" },
  soon: { label: "Binnenkort", icon: Clock, cls: "bg-black/5" },
} as const;

export default function IntegrationsPage() {
  const items = getIntegrations();
  return (
    <div className="flex flex-col gap-6">
      <TwoToneHeading lead="Jouw" tail="integraties." />
      <p className="max-w-xl text-[15px] text-text-muted">Hier zie je waar Webjoy mee verbonden is. Sleutels zet je veilig in het bestand <code className="rounded bg-black/5 px-1.5 py-0.5 font-mono text-[13px]">.env.local</code>, nooit in de app zelf.</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map((i) => {
          const b = BADGE[i.status];
          const Icon = b.icon;
          return (
            <li key={i.id} aria-label={i.name} className={cn("flex flex-col gap-3 rounded-card bg-surface p-5", i.status === "soon" && "opacity-80")}>
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-[17px] font-medium">{i.name}</p><p className="text-[14px] text-text-muted">{i.description}</p></div>
                <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px]", b.cls)}><Icon className="size-3.5" />{b.label}</span>
              </div>
              <p className="text-[13px] text-text-muted">{i.detail}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
