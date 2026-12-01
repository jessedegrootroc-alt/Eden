"use client";

import { Gate } from "@/components/brand/gate";

export function LockedView({ view }: { view: "creators" | "lists" }) {
  const c = view === "creators"
    ? { feature: "discover.creators" as const, title: "Volg de creators die jou inspireren", body: "Bekijk wat per creator écht werkt, en ontdek wie er nu doorbreekt in jouw niche." }
    : { feature: "discover.lists" as const, title: "Maak lijsten met je beste voorbeelden", body: "Verzamel posts per thema en gebruik ze als startpunt voor je volgende idee." };
  return (
    <Gate feature={c.feature} title={c.title} body={c.body}>
      <p className="rounded-card bg-surface p-8 text-text-muted">Dit onderdeel komt binnenkort.</p>
    </Gate>
  );
}
