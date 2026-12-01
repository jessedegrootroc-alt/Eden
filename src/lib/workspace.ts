import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { createClient } from "@/lib/supabase/server";

export const getUser = cache(async () => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
});

/** The signed-in user's workspace. Created on first use. Redirects to /login when signed out. */
export const getWorkspace = cache(async () => {
  const user = await getUser();
  if (!user) redirect("/login");

  const [row] = await db.select({ ws: schema.workspace }).from(schema.member)
    .innerJoin(schema.workspace, eq(schema.workspace.id, schema.member.workspaceId)).where(eq(schema.member.userId, user.id)).limit(1);
  if (row) return row.ws;

  const ref = (await cookies()).get("wj_ref")?.value ?? null;
  const name = (user.user_metadata?.name as string | undefined)?.trim() || `Workspace van ${(user.email ?? "jou").split("@")[0]}`;
  return db.transaction(async (tx) => {
    const [ws] = await tx.insert(schema.workspace).values({ name: name.slice(0, 60), referredBy: ref }).returning();
    await tx.insert(schema.member).values({ workspaceId: ws.id, userId: user.id }).onConflictDoNothing();
    const [mine] = await tx.select({ ws: schema.workspace }).from(schema.member)
      .innerJoin(schema.workspace, eq(schema.workspace.id, schema.member.workspaceId)).where(eq(schema.member.userId, user.id)).limit(1);
    if (mine.ws.id !== ws.id) await tx.delete(schema.workspace).where(eq(schema.workspace.id, ws.id)); // lost a creation race
    return mine.ws;
  });
});

export async function getWorkspaceId(): Promise<string> {
  return (await getWorkspace()).id;
}
