import { PillButton } from "@/components/brand/pill-button";

export default function ProductNotFound() {
  return (
    <div className="flex flex-col items-start gap-3 rounded-card bg-surface p-8">
      <h1 className="text-[24px]">Dit product bestaat niet (meer)</h1>
      <p className="text-text-muted">De link klopt misschien niet, of het product is niet meer beschikbaar.</p>
      <PillButton href="/" variant="paper">Naar Webjoy</PillButton>
    </div>
  );
}
