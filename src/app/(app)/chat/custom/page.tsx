import { TwoToneHeading } from "@/components/brand/two-tone-heading";
import { CustomAiList } from "@/components/chat/custom-ai-list";
import { listCustomAis } from "@/lib/joy";

export const dynamic = "force-dynamic";

export default async function Page() {
  const items = await listCustomAis();
  return (
    <div className="flex flex-col gap-6">
      <TwoToneHeading lead="Je eigen" tail="AI's." />
      <CustomAiList items={items} />
    </div>
  );
}
