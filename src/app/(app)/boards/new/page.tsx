import { NewBoardForm } from "@/components/boards/new-board-form";
import { TwoToneHeading } from "@/components/brand/two-tone-heading";

export default async function NewBoardPage({ searchParams }: { searchParams: Promise<{ template?: string }> }) {
  const { template } = await searchParams;
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <TwoToneHeading lead="Een nieuw" tail="board." />
      <NewBoardForm initialTemplate={template} />
    </div>
  );
}
