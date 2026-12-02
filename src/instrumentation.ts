export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startRoutineScheduler } = await import("./instrumentation-node");
    startRoutineScheduler();
  }
}
