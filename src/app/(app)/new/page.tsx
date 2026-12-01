import { QuickCardForm } from "@/components/settings/quick-card-form";
import { TwoToneHeading } from "@/components/brand/two-tone-heading";

export default async function NewPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const initial = type === "doc" || type === "table" ? type : "note";
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <TwoToneHeading lead="Wat wil je" tail="bewaren?" />
      <QuickCardForm key={initial} initial={initial} />
    </div>
  );
}
