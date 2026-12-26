import { ANALYTICS_EVENTS, summarizeFile, track } from "@/lib/analytics";
import { headroomFromBoost } from "@/lib/gain-map-encode";
import { type Job, type JobSettings } from "@/lib/hdr-job";
import { failJob, prepareProcessFile, resolveActiveWorker } from "@/lib/hdr-worker";
import { limitPreparation } from "@/lib/preparation-limit";
import { isSvgFile } from "@/lib/svg-raster";
import { watchWorkerJob } from "@/lib/worker-watchdog";
import { doneJob, failedJob, type WorkerMessage } from "@/lib/worker-results";

const TIMEOUT_ERRORS = {
  start: "Worker did not start. Hard-refresh the page to reload the processor.",
  stall: "The processor stopped responding. Reload the page and try again.",
};

export function runServiceWorkerJob(
  job: Job,
  options: JobSettings,
  onUpdate: (job: Job) => void,
): Promise<void> {
  return new Promise<void>((resolve) => {
    const channel = new MessageChannel();
    const startedAt = Date.now();
    const gate = { open: true };
    const watch: { job?: ReturnType<typeof watchWorkerJob> } = {};

    function finish() {
      /* v8 ignore next */
      if (!gate.open) return;
      gate.open = false;
      watch.job?.stop();
      channel.port1.close();
      resolve();
    }

    track(ANALYTICS_EVENTS.converterWorkerJobStarted, {
      ...summarizeFile(job.file),
      boost: options.boost,
      headroom: headroomFromBoost(options.boost),
      input_was_svg: isSvgFile(job.file),
    });

    onUpdate({
      ...job,
      state: "processing",
      settings: options,
      startedAt,
      phase: isSvgFile(job.file) ? "Rasterizing SVG" : "Starting",
      progress: 1,
      error: undefined,
      note: undefined,
    });

    channel.port1.onmessage = (event: MessageEvent<WorkerMessage>) => {
      const message = event.data;
      if (!gate.open) return;
      watch.job!.beat();
      if (message.type === "progress") {
        onUpdate({
          ...job,
          state: "processing",
          settings: options,
          startedAt,
          elapsedMs: message.elapsedMs,
          phase: message.phase!,
          progress: message.progress!,
        });
      }
      if (message.type === "done") {
        onUpdate(doneJob(job, options, startedAt, message));
        finish();
      }
      if (message.type === "error") {
        onUpdate(failedJob(job, options, startedAt, message));
        finish();
      }
    };

    async function prepare() {
      const file = await prepareProcessFile(job.file);
      return { file, worker: await resolveActiveWorker() };
    }

    // A timed-out preparation rejects here, so it can never post afterwards.
    void limitPreparation(prepare())
      .result.then(({ file, worker }) => {
        worker.postMessage(
          { type: "PROCESS_IMAGE", id: job.id, file, options },
          [channel.port2],
        );
        // The worker's start limit counts from the post, not from preparation.
        watch.job = watchWorkerJob((reason) => {
          failJob(job, options, startedAt, TIMEOUT_ERRORS[reason], onUpdate);
          finish();
        });
      })
      .catch((error: unknown) => {
        failJob(
          job,
          options,
          startedAt,
          error instanceof Error ? error.message : String(error),
          onUpdate,
        );
        finish();
      });
  });
}
