import postgres from "postgres";
import { readFileSync } from "node:fs";
const sql = postgres(process.env.DATABASE_URL, { max: 1 });
await sql.unsafe(readFileSync("src/db/rls.sql", "utf8"));
console.log("rls applied");
await sql.end();
