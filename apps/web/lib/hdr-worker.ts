import { isSvgFile, rasterizeSvgToPng } from "@/lib/svg-raster";
import { ANALYTICS_EVENTS, errorBucket, summarizeFile, track } from "@/lib/analytics";
import { headroomFromBoost } from "@/lib/gain-map-encode";
import { type Job, type JobSettings } from "@/lib/hdr-job";
import { awaitProcessorReady } from "@/lib/processor-ready";

export function concurrencyLimit(): number {
  const cores = navigator.hardwareConcurrency || 4;
  return Math.min(Math.max(Math.floor(cores / 2), 2), 4);
}

export async function ensureProcessorRegistration(): Promise<ServiceWorkerRegistration> {
  if (!("serviceWorker" in navigator)) {
    throw new Error("This browser does not support service workers.");
  }
  const registration = await navigator.serviceWorker.register("/hdr-service-worker.js", {
    scope: "/",
    updateViaCache: "none",
  });
  void registration.update();
  await awaitProcessorReady(registration);
  return registration;
}

export async function resolveActiveWorker(): Promise<ServiceWorker> {
  const registration = await ensureProcessorRegistration();
  const worker = registration.active ?? navigator.serviceWorker.controller;
  if (!worker || worker.state === "redundant") {
    throw new Error("Service worker is not active yet.");
  }
  return worker;
}

export async function prepareProcessFile(file: File): Promise<File> {
  if (!isSvgFile(file)) return file;
  return rasterizeSvgToPng(file);
}

export function failJob(
  job: Job,
  options: JobSettings,
  startedAt: number,
  error: string,
  onUpdate: (job: Job) => void,
): void {
  track(ANALYTICS_EVENTS.converterWorkerJobFailed, {
    ...summarizeFile(job.file),
    boost: options.boost,
    headroom: headroomFromBoost(options.boost),
    elapsed_ms: Date.now() - startedAt,
    error_bucket: errorBucket(error),
    failure_source: "fail_job",
  });
  onUpdate({
    ...job,
    state: "error",
    settings: options,
    startedAt,
    elapsedMs: Date.now() - startedAt,
    phase: "Failed",
    progress: 100,
    error,
  });
}
