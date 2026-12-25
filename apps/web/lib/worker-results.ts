import { ANALYTICS_EVENTS, errorBucket, summarizeFile, track } from "@/lib/analytics";
import { headroomFromBoost } from "@/lib/gain-map-encode";
import { type Job, type JobSettings } from "@/lib/hdr-job";

export type WorkerMessage = {
  type: "progress" | "done" | "error";
  elapsedMs: number;
  progress?: number;
  phase?: string;
  blob?: Blob;
  name?: string;
  bytesIn?: number;
  bytesOut?: number;
  note?: string;
  error?: string;
};

export function doneJob(job: Job, options: JobSettings, startedAt: number, message: WorkerMessage): Job {
  const result = message.blob!;
  track(ANALYTICS_EVENTS.converterWorkerJobCompleted, {
    ...summarizeFile(job.file),
    boost: options.boost,
    headroom: headroomFromBoost(options.boost),
    elapsed_ms: message.elapsedMs,
    bytes_in: message.bytesIn,
    bytes_out: message.bytesOut,
    has_note: Boolean(message.note),
  });
  return {
    ...job,
    state: "done",
    settings: options,
    startedAt,
    elapsedMs: message.elapsedMs,
    phase: message.phase!,
    progress: 100,
    result,
    resultUrl: URL.createObjectURL(result),
    resultName: message.name,
    bytesIn: message.bytesIn,
    bytesOut: message.bytesOut,
    note: message.note,
  };
}

export function failedJob(job: Job, options: JobSettings, startedAt: number, message: WorkerMessage): Job {
  track(ANALYTICS_EVENTS.converterWorkerJobFailed, {
    ...summarizeFile(job.file),
    boost: options.boost,
    headroom: headroomFromBoost(options.boost),
    elapsed_ms: message.elapsedMs,
    error_bucket: errorBucket(message.error!),
  });
  return {
    ...job,
    state: "error",
    settings: options,
    startedAt,
    elapsedMs: message.elapsedMs,
    phase: "Failed",
    progress: 100,
    error: message.error,
  };
}
