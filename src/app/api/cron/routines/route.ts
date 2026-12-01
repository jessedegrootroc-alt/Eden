import { runDueRoutines } from "@/lib/routines";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return Response.json({ error: "CRON_SECRET is niet ingesteld." }, { status: 503 });
  if (req.headers.get("authorization") !== `Bearer ${secret}`) return Response.json({ error: "Niet toegestaan." }, { status: 401 });
  return Response.json({ ran: await runDueRoutines() });
}
