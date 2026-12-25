export const WORKER_START_TIMEOUT_MS = 12_000;
export const WORKER_STALL_TIMEOUT_MS = 120_000;

// One service worker serves every job on one thread: while it encodes one image
// the others are silent, so liveness is shared rather than per job.
const running = new Set<symbol>();
const activity = { at: 0 };

export function watchWorkerJob(onTimeout: (reason: "start" | "stall") => void) {
  const id = Symbol("worker-job");
  const watchedAt = Date.now();
  const timer: { handle?: ReturnType<typeof setTimeout> } = {};

  function check() {
    const started = running.has(id);
    const limit = running.size > 0 ? WORKER_STALL_TIMEOUT_MS : WORKER_START_TIMEOUT_MS;
    const idle = Date.now() - Math.max(watchedAt, activity.at);
    if (idle < limit) {
      timer.handle = setTimeout(check, limit - idle);
      return;
    }
    onTimeout(started ? "stall" : "start");
  }

  timer.handle = setTimeout(check, WORKER_START_TIMEOUT_MS);
  return {
    beat() {
      running.add(id);
      activity.at = Date.now();
    },
    stop() {
      running.delete(id);
      clearTimeout(timer.handle);
    },
  };
}
