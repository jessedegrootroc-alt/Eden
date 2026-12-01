"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db, schema } from "@/db";
import { getWorkspaceId } from "@/lib/workspace";

export type NewState = { error?: string } | null;
const TABS = { note: "cards", doc: "docs", table: "tables" } as const;
const schemaIn = z.object({ type: z.enum(["note", "doc", "table"]), title: z.string().trim().min(1, "Geef je kaart een titel.").max(200), text: z.string().max(20000) });

export async function createQuickCard(_prev: NewState, fd: FormData): Promise<NewState> {
  const r = schemaIn.safeParse({ type: fd.get("type"), title: fd.get("title"), text: String(fd.get("text") ?? "") });
  if (!r.success) return { error: r.error.issues[0].message };
  const ws = await getWorkspaceId();
  await db.insert(schema.card).values({ workspaceId: ws, type: r.data.type, title: r.data.title, body: { text: r.data.text } });
  redirect(`/library?tab=${TABS[r.data.type]}`);
}
