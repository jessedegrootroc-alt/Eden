// Create (or reset) a confirmed Supabase user.  Usage: npm run user:create -- email@example.com 'wachtwoord'
const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 8) { console.error("Gebruik: npm run user:create -- <email> <wachtwoord van minstens 8 tekens>"); process.exit(1); }
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error("NEXT_PUBLIC_SUPABASE_URL en SUPABASE_SERVICE_ROLE_KEY ontbreken in .env.local"); process.exit(1); }
const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
const created = await fetch(`${url}/auth/v1/admin/users`, { method: "POST", headers, body: JSON.stringify({ email, password, email_confirm: true }) });
if (created.ok) { console.log(`Account aangemaakt: ${email}`); process.exit(0); }
const err = await created.json().catch(() => ({}));
if (!/already|registered|exists/i.test(JSON.stringify(err))) { console.error("Mislukt:", err.msg ?? err.message ?? created.status); process.exit(1); }
// exists: update password
const list = await (await fetch(`${url}/auth/v1/admin/users?per_page=1000`, { headers })).json();
const u = list.users?.find((x) => x.email?.toLowerCase() === email.toLowerCase());
if (!u) { console.error("Gebruiker niet gevonden."); process.exit(1); }
const up = await fetch(`${url}/auth/v1/admin/users/${u.id}`, { method: "PUT", headers, body: JSON.stringify({ password, email_confirm: true }) });
console.log(up.ok ? `Wachtwoord bijgewerkt voor ${email}` : `Mislukt: ${up.status}`);
