export const WORKER_PREPARE_TIMEOUT_MS = 60_000;
export const PREPARE_TIMEOUT_ERROR =
  "Preparing the image processor took longer than 60 seconds. Check your connection, reload the page and try again.";

/** Bounds everything before a job reaches the worker: rasterizing, download and install. */
export function limitPreparation<T>(work: Promise<T>) {
  const timer: { handle?: ReturnType<typeof setTimeout> } = {};
  const expired = new Promise<never>((_, reject) => {
    timer.handle = setTimeout(() => reject(new Error(PREPARE_TIMEOUT_ERROR)), WORKER_PREPARE_TIMEOUT_MS);
  });
  const cancel = () => clearTimeout(timer.handle);
  return { result: Promise.race([work, expired]).finally(cancel), cancel };
}
