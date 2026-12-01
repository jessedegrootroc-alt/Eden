import { test, expect } from "@playwright/test";
import postgres from "postgres";

process.loadEnvFile(".env.local");

test("cron-endpoint vereist geheim en draait achterstallige routines", async ({ request }) => {
  const denied = await request.get("/api/cron/routines");
  expect(denied.status()).toBe(401);

  const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
  try {
    const [ws] = await sql`select m.workspace_id as id from member m join auth.users u on u.id = m.user_id where lower(u.email) = ${process.env.E2E_EMAIL!.toLowerCase()}`;
    const [r] = await sql`insert into routine (workspace_id, name, prompt, frequency, time_of_day, created_at) values (${ws.id}, 'E2E-cron', 'Geef een idee over hooks voor deze week', 'daily', '00:00', now() - interval '3 days') returning id`;
    const res = await request.get("/api/cron/routines", { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } });
    expect(res.ok()).toBeTruthy();
    expect((await res.json()).ran).toBeGreaterThanOrEqual(1);
    const [after] = await sql`select last_run_at, last_chat_id from routine where id = ${r.id}`;
    expect(after.last_run_at).not.toBeNull();
    expect(after.last_chat_id).not.toBeNull();
    // not due again right away
    const again = await request.get("/api/cron/routines", { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } });
    expect((await again.json()).ran).toBe(0);
    await sql`delete from chat where id = ${after.last_chat_id}`;
    await sql`delete from routine where id = ${r.id}`;
  } finally { await sql.end(); }
});
