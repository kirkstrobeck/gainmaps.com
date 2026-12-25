"use client";

import type { Dispatch, SetStateAction } from "react";
import { useEffect } from "react";

import { ANALYTICS_EVENTS, errorBucket, track } from "@/lib/analytics";
import { ensureProcessorRegistration } from "@/lib/hdr-worker";
import { WORKER_START_TIMEOUT_MS } from "@/lib/worker-watchdog";

export type WorkerState = "checking" | "ready" | "error";

export function useProcessorRegistration(
  hasJobs: boolean,
  setWorkerState: Dispatch<SetStateAction<WorkerState>>,
) {
  useEffect(() => {
    if (!hasJobs) return;
    const gate = { open: true };
    // `serviceWorker.ready` never settles when an install fails, so bound it.
    const deadline = { handle: undefined as ReturnType<typeof setTimeout> | undefined };
    const expired = new Promise<never>((_, reject) => {
      deadline.handle = setTimeout(
        () => reject(new Error("Service worker did not become ready in time.")),
        WORKER_START_TIMEOUT_MS,
      );
    });
    Promise.race([ensureProcessorRegistration(), expired])
      .then(() => {
        /* v8 ignore next */
        if (gate.open) {
          setWorkerState("ready");
          track(ANALYTICS_EVENTS.converterWorkerReady, { worker_type: "service_worker" });
        }
      })
      .catch((error: unknown) => {
        /* v8 ignore next */
        if (gate.open) {
          setWorkerState("error");
          track(ANALYTICS_EVENTS.converterWorkerError, {
            worker_type: "service_worker",
            error_bucket: errorBucket(error),
          });
        }
      })
      .finally(() => clearTimeout(deadline.handle));
    return () => {
      gate.open = false;
      clearTimeout(deadline.handle);
      // A cleared queue retries registration from scratch next time.
      setWorkerState("checking");
    };
  }, [hasJobs, setWorkerState]);
}
