import { ChatView } from "@/components/chat/chat-view";
import { Checklist } from "@/components/chat/checklist";
import { IntroModal } from "@/components/chat/intro-modal";
import { listCustomAis, onboardingProgress } from "@/lib/joy";

export const dynamic = "force-dynamic";

export default async function NewChatPage({ searchParams }: { searchParams: Promise<{ q?: string; ai?: string }> }) {
  const { q, ai } = await searchParams;
  const [ais, progress] = await Promise.all([listCustomAis(), onboardingProgress()]);
  return (
    <div className="flex flex-col gap-6">
      <Checklist progress={progress} />
      <ChatView chatId={null} initialMessages={[]} customAis={ais.map((a) => ({ id: a.id, name: a.name }))} initialAiId={ais.some((a) => a.id === ai) ? ai! : null} autoSend={q?.slice(0, 2000)} />
      <IntroModal />
    </div>
  );
}
