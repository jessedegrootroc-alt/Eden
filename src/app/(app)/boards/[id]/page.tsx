import { notFound } from "next/navigation";
import { z } from "zod";
import { BoardView } from "@/components/boards/board-view";
import { getBoard } from "@/lib/boards";

export const dynamic = "force-dynamic";

export default async function BoardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const data = await getBoard(id);
  if (!data) notFound();
  return <BoardView key={id} data={data} />;
}
