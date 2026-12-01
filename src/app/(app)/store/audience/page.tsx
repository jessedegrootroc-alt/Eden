import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { EmptyState } from "@/components/brand/empty-state";
import { listAudience } from "@/lib/store";
import { eur } from "@/lib/store-consts";

export const dynamic = "force-dynamic";

export default async function AudiencePage() {
  const rows = await listAudience();
  return (
    <div className="flex flex-col gap-6">
      <TwoToneHeading lead="Jouw" tail="publiek." />
      {rows.length === 0 ? (
        <EmptyState title="Nog geen klanten" benefits={["Iedereen die iets koopt of downloadt staat hier", "Zie wat iemand besteld heeft", "Gebruik het later voor e-mail"]} primary={{ label: "Maak een product", href: "/store/products" }} />
      ) : (
        <div className="overflow-x-auto rounded-card bg-surface">
          <table className="w-full min-w-[520px] text-left text-[14px]">
            <thead><tr className="eyebrow"><th className="p-4 font-normal">E-mail</th><th className="p-4 font-normal">Naam</th><th className="p-4 font-normal">Bestellingen</th><th className="p-4 text-right font-normal">Besteed</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id} className="border-t border-border"><td className="p-4">{r.email}</td><td className="p-4 text-text-muted">{r.name ?? "-"}</td><td className="p-4">{r.orders}</td><td className="p-4 text-right font-mono">{eur(r.spent)}</td></tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
