"use client";

import type { Dispatch, SetStateAction } from "react";
import { useCallback, useState } from "react";

import type { WorkerState } from "@/components/use-processor-registration";
import { splitAcceptedFiles } from "@/lib/accepted-files";
import { ANALYTICS_EVENTS, summarizeFiles, track } from "@/lib/analytics";
import { headroomFromBoost } from "@/lib/gain-map-encode";
import type { Job, JobSettings } from "@/lib/hdr-job";

export function useAddFiles(options: {
  currentSettings: JobSettings;
  workerState: WorkerState;
  setJobs: Dispatch<SetStateAction<Job[]>>;
  setSelectedJobId: (id: string) => void;
}) {
  const { currentSettings, workerState, setJobs, setSelectedJobId } = options;
  const [rejected, setRejected] = useState<string[]>([]);
  const addFiles = useCallback((files: FileList | File[], source = "converter_unknown") => {
    const split = splitAcceptedFiles(files);
    const { accepted } = split;
    if (!accepted.length && !split.rejected.length) return;
    setRejected(split.rejected.map((file) => file.name));
    if (accepted.length > 0) {
      track(ANALYTICS_EVENTS.converterFilesAdded, {
        ...summarizeFiles(accepted),
        rejected_count: split.rejected.length,
        source,
        boost: currentSettings.boost,
        headroom: headroomFromBoost(currentSettings.boost),
        worker_state: workerState,
      });
    }
    if (split.rejected.length > 0) {
      track(ANALYTICS_EVENTS.converterFilesRejected, {
        ...summarizeFiles(split.rejected),
        source,
        worker_state: workerState,
      });
    }
    const next = accepted.map<Job>((file) => ({
      id: `${file.name}-${file.size}-${file.lastModified}-${crypto.randomUUID()}`,
      file, sourceUrl: URL.createObjectURL(file),
      state: "queued", progress: 0, phase: "Queued", settings: currentSettings,
    }));
    if (next[0]) setSelectedJobId(next[0].id);
    setJobs((current) => [...next, ...current]);
  }, [currentSettings, setJobs, setSelectedJobId, workerState]);
  const clearRejected = useCallback(() => setRejected([]), []);
  return { addFiles, rejected, clearRejected };
}
