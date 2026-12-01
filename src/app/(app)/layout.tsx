import { AppShell } from "@/components/shell/app-shell";
import { PlanProvider } from "@/lib/plan";
import { getWorkspace } from "@/lib/workspace";
import { listBoards } from "@/lib/boards";
import { listChats } from "@/lib/joy";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ws = await getWorkspace().catch(() => null);
  const [boards, chats] = ws ? await Promise.all([listBoards(), listChats()]) : [[], []];
  return (
    <PlanProvider plan={ws?.plan ?? "free"}>
      <AppShell boards={boards} chats={chats.map((c) => ({ id: c.id, name: c.title }))}>{children}</AppShell>
    </PlanProvider>
  );
}
