import { PillButton } from "@/components/brand/pill-button";

export default function BoardNotFound() {
  return (
    <div className="flex flex-col items-start gap-3 rounded-card bg-surface p-8">
      <p className="text-[20px] font-medium">Dit board bestaat niet (meer)</p>
      <p className="text-text-muted">Misschien is het verwijderd, of is de link niet helemaal goed.</p>
      <PillButton href="/boards/new" variant="paper">Maak een nieuw board</PillButton>
    </div>
  );
}
