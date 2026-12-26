export const INSTALL_FAILED_ERROR = "The image processor failed to install.";

/** `serviceWorker.ready` never settles when an install fails, so watch for that too. */
export async function awaitProcessorReady(registration: ServiceWorkerRegistration): Promise<void> {
  const ready = navigator.serviceWorker.ready;
  if (registration.active) {
    await ready;
    return;
  }
  const listeners = new AbortController();
  const { signal } = listeners;
  const failed = new Promise<never>((_, reject) => {
    function watchInstall() {
      const worker = registration.installing;
      worker?.addEventListener("statechange", () => {
        if (worker.state !== "redundant" || registration.active) return;
        reject(new Error(INSTALL_FAILED_ERROR));
      }, { signal });
    }
    registration.addEventListener("updatefound", watchInstall, { signal });
    watchInstall();
  });
  try {
    await Promise.race([ready, failed]);
  } finally {
    listeners.abort();
  }
}
