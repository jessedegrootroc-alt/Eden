import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { Wizard } from "@/components/strategy/wizard";
import { Pillars } from "@/components/strategy/pillars";
import { getStrategy } from "@/lib/strategy";

export const dynamic = "force-dynamic";

export default async function StrategyPage() {
  const strategy = await getStrategy();
  return (
    <div className="flex flex-col gap-6">
      {strategy ? (
        <>
          <div className="flex items-center gap-3">
            <TwoToneHeading lead="Jouw" tail="contentstrategie." />
            <span className="rounded-full bg-pastel-peach px-2.5 py-0.5 text-[12px]">Beta</span>
          </div>
          <Pillars strategy={strategy} />
        </>
      ) : (
        <Wizard />
      )}
    </div>
  );
}
