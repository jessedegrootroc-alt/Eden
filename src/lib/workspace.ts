import { asc } from "drizzle-orm";
import { db, schema } from "@/db";

/** Dev stand-in until real Supabase Auth lands: the oldest (seeded) workspace. */
export async function getWorkspace() {
  const [ws] = await db.select().from(schema.workspace).orderBy(asc(schema.workspace.createdAt)).limit(1);
  if (!ws) throw new Error("Geen workspace gevonden. Draai `npm run db:seed`.");
  return ws;
}

export async function getWorkspaceId(): Promise<string> {
  return (await getWorkspace()).id;
}
