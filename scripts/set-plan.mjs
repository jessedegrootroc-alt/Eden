// Dev helper: flip a workspace between free and pro.  Usage: npm run plan:pro -- [email]
import postgres from "postgres";
const plan = process.argv[2];
const email = (process.argv[3] || process.env.SEED_EMAIL || process.env.E2E_EMAIL || "").toLowerCase();
if (!["free", "pro"].includes(plan)) { console.error("Gebruik: free of pro"); process.exit(1); }
const sql = postgres(process.env.DATABASE_URL, { max: 1 });
const rows = await sql`update workspace set plan = ${plan} where id in (select m.workspace_id from member m join auth.users u on u.id = m.user_id where lower(u.email) = ${email}) returning plan`;
console.log(rows.length ? `Plan is nu: ${rows[0].plan}` : "Geen workspace gevonden. Draai npm run db:seed.");
await sql.end();
