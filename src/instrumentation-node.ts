/** Node-only startup code: checks for due routines every minute while a long-running server is up. */
import { runDueRoutines } from "./lib/routines";

export function startRoutineScheduler() {
  if (process.env.ROUTINES_SCHEDULER === "off") return;
  const g = globalThis as unknown as { __routineTimer?: NodeJS.Timeout };
  if (g.__routineTimer) return;
  g.__routineTimer = setInterval(() => { runDueRoutines().catch(() => {}); }, 60_000);
  g.__routineTimer.unref?.();
}
