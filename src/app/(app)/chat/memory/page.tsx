import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { MemoryList } from "@/components/chat/memory-list";
import { listMemory } from "@/lib/joy";

export const dynamic = "force-dynamic";

export default async function Page() {
  const items = await listMemory();
  return (
    <div className="flex flex-col gap-6">
      <TwoToneHeading lead="Wat Joy" tail="onthoudt." />
      <MemoryList items={items} />
    </div>
  );
}
