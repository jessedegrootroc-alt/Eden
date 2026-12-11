import { notFound } from "next/navigation";
import { CreatorView } from "@/components/discover/creator-view";
import { getCreator, listLists } from "@/lib/discover-extra";

export const dynamic = "force-dynamic";

export default async function CreatorPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const data = await getCreator(decodeURIComponent(handle).replace(/^@/, ""));
  if (!data) notFound();
  const lists = await listLists();
  return <CreatorView profile={data.profile} posts={data.posts} lists={lists} />;
}
