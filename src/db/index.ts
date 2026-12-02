import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { sql?: ReturnType<typeof postgres> };

const sql =
  globalForDb.sql ??
  postgres(process.env.DATABASE_URL!, {
    prepare: false, // also needed if you ever switch to the transaction pooler
    max: process.env.VERCEL ? 2 : 5, // session pooler has a small shared pool; keep each instance light
    // Serverless freezes idle processes: drop idle sockets fast so a thawed function never reuses a dead one
    idle_timeout: 5, max_lifetime: 120, connect_timeout: 10,
  });
if (process.env.NODE_ENV !== "production") globalForDb.sql = sql;

export const db = drizzle(sql, { schema });
export { schema };
