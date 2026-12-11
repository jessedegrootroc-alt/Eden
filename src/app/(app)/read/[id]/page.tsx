import { notFound } from "next/navigation";
import { z } from "zod";
import { Reader } from "@/components/library/reader";
import { getReadable, listHighlightsFor } from "@/lib/reader";
import { listBoards } from "@/lib/boards";

export const dynamic = "force-dynamic";

export default async function ReadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const data = await getReadable(id);
  if (!data) notFound();
  const [highlights, boards] = await Promise.all([listHighlightsFor(id), listBoards()]);
  return <Reader data={data} initialHighlights={highlights} boards={boards} />;
}
