"use client";

import type { Dispatch, RefObject, SetStateAction } from "react";
import { useCallback } from "react";

import { ANALYTICS_EVENTS, summarizeFile, track } from "@/lib/analytics";
import { headroomFromBoost } from "@/lib/gain-map-encode";
import type { Job, JobSettings } from "@/lib/hdr-job";

export function useQueueActions(options: {
  jobsRef: RefObject<Job[]>;
  downloaded: RefObject<Set<string>>;
  currentSettings: JobSettings;
  selectedJobId: string | null;
  setJobs: Dispatch<SetStateAction<Job[]>>;
  setSelectedJobId: (id: string | null) => void;
}) {
  const { jobsRef, downloaded, currentSettings, selectedJobId, setJobs, setSelectedJobId } = options;
  const clearJobs = useCallback(() => {
    track(ANALYTICS_EVENTS.converterQueueCleared, {
      total_jobs: jobsRef.current.length,
      completed_jobs: jobsRef.current.filter((job) => job.state === "done").length,
      failed_jobs: jobsRef.current.filter((job) => job.state === "error").length,
    });
    for (const job of jobsRef.current) {
      URL.revokeObjectURL(job.sourceUrl);
      /* v8 ignore next */
      if (job.resultUrl) URL.revokeObjectURL(job.resultUrl);
    }
    downloaded.current.clear();
    setJobs([]);
    setSelectedJobId(null);
  }, [downloaded, jobsRef, setJobs, setSelectedJobId]);
  const redoSelected = useCallback(() => {
    const selected = jobsRef.current.find((job) => job.id === selectedJobId);
    /* v8 ignore next */
    if (!selected) return;
    track(ANALYTICS_EVENTS.converterRedoRequested, {
      ...summarizeFile(selected.file),
      boost: currentSettings.boost,
      headroom: headroomFromBoost(currentSettings.boost),
      previous_state: selected.state,
    });
    const nextSelectedId = `${selected.file.name}-${selected.file.size}-${selected.file.lastModified}-${crypto.randomUUID()}`;
    setJobs((current) => current.map((job) => {
      /* v8 ignore next */
      if (job.id !== selectedJobId) return job;
      if (job.resultUrl) URL.revokeObjectURL(job.resultUrl);
      downloaded.current.delete(job.id);
      return {
        id: nextSelectedId, file: job.file, sourceUrl: job.sourceUrl,
        state: "queued", progress: 0, phase: "Queued", settings: currentSettings,
      };
    }));
    setSelectedJobId(nextSelectedId);
  }, [currentSettings, downloaded, jobsRef, selectedJobId, setJobs, setSelectedJobId]);
  return { clearJobs, redoSelected };
}
