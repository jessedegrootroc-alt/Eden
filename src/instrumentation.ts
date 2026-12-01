/** Checks for due routines every minute while the server runs. On serverless hosts use /api/cron/routines instead. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.ROUTINES_SCHEDULER === "off") return;
  const g = globalThis as unknown as { __routineTimer?: NodeJS.Timeout };
  if (g.__routineTimer) return;
  const { runDueRoutines } = await import("./lib/routines");
  g.__routineTimer = setInterval(() => { runDueRoutines().catch(() => {}); }, 60_000);
  g.__routineTimer.unref?.();
}
