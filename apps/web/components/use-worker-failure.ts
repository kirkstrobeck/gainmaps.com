"use client";

import type { Dispatch, SetStateAction } from "react";
import { useEffect } from "react";

import type { WorkerState } from "@/components/use-processor-registration";
import type { Job } from "@/lib/hdr-job";

export const WORKER_UNAVAILABLE_ERROR =
  "The image processor could not start in this browser. Reload the page and try again.";

/** Without a worker nothing will ever pick queued jobs up, so fail them visibly. */
export function useWorkerFailure(
  workerState: WorkerState,
  jobs: Job[],
  setJobs: Dispatch<SetStateAction<Job[]>>,
) {
  useEffect(() => {
    if (workerState !== "error") return;
    if (!jobs.some((job) => job.state === "queued")) return;
    setJobs((current) => current.map((job) => {
      if (job.state !== "queued") return job;
      return { ...job, state: "error", phase: "Failed", progress: 100, error: WORKER_UNAVAILABLE_ERROR };
    }));
  }, [jobs, setJobs, workerState]);
}
