import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { RoutinesList } from "@/components/chat/routines-list";
import { listRoutines } from "@/lib/joy";

export const dynamic = "force-dynamic";

export default async function Page() {
  const items = await listRoutines();
  return (
    <div className="flex flex-col gap-6">
      <TwoToneHeading lead="Je" tail="routines." />
      <RoutinesList items={items} />
    </div>
  );
}
