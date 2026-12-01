// Dev helper: flip the seeded workspace between free and pro.  Usage: npm run plan:pro | plan:free
import postgres from "postgres";
const plan = process.argv[2];
if (!["free", "pro"].includes(plan)) { console.error("Gebruik: free of pro"); process.exit(1); }
const sql = postgres(process.env.DATABASE_URL, { max: 1 });
const rows = await sql`update workspace set plan = ${plan} where id = (select id from workspace order by created_at limit 1) returning plan`;
console.log(rows.length ? `Plan is nu: ${rows[0].plan}` : "Geen workspace gevonden. Draai npm run db:seed.");
await sql.end();
