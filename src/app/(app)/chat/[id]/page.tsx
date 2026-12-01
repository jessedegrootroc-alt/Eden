import { notFound } from "next/navigation";
import { z } from "zod";
import { ChatView } from "@/components/chat/chat-view";
import { getChat, listCustomAis } from "@/lib/joy";

export const dynamic = "force-dynamic";

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [data, ais] = await Promise.all([getChat(id), listCustomAis()]);
  if (!data) notFound();
  return <ChatView key={id} chatId={id} initialMessages={data.messages} customAis={ais.map((a) => ({ id: a.id, name: a.name }))} initialAiId={data.chat.customAiId} />;
}
