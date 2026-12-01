import { AppShell } from "@/components/shell/app-shell";
import { PlanProvider } from "@/lib/plan";
import { getUser, getWorkspace } from "@/lib/workspace";
import { listBoards } from "@/lib/boards";
import { listChats } from "@/lib/joy";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [ws, user] = await Promise.all([getWorkspace(), getUser()]);
  const [boards, chats] = await Promise.all([listBoards(), listChats()]);
  return (
    <PlanProvider plan={ws.plan}>
      <AppShell account={{ email: user?.email ?? "", workspace: ws.name }} boards={boards} chats={chats.map((c) => ({ id: c.id, name: c.title }))}>{children}</AppShell>
    </PlanProvider>
  );
}
