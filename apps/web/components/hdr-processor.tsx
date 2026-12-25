"use client";

import type { DragEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { HdrEmpty } from "@/components/hdr-empty";
import { HdrProcessorBusy } from "@/components/hdr-processor-busy";
import { useAddFiles } from "@/components/use-add-files";
import { useAutoDownload, useJobCleanup } from "@/components/use-hdr-job-effects";
import { type WorkerState, useProcessorRegistration } from "@/components/use-processor-registration";
import { useQueueActions } from "@/components/use-queue-actions";
import { useWorkerFailure } from "@/components/use-worker-failure";
import { type Job, settingsChanged, download } from "@/lib/hdr-job";
import { DEFAULT_BOOST, headroomFromBoost } from "@/lib/gain-map-encode";
import { createJobUpdateCoalescer } from "@/lib/coalesce-job-updates";
import { dequeueFiles } from "@/lib/file-queue";
import { runHdrQueue } from "@/lib/run-hdr-queue";
import { ANALYTICS_EVENTS, summarizeFile, track } from "@/lib/analytics";

export function HdrProcessor() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [boost, setBoost] = useState(DEFAULT_BOOST);
  const [autoDownload, setAutoDownload] = useState(false);
  const [workerState, setWorkerState] = useState<WorkerState>("checking");
  const [dragActive, setDragActive] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const hasJobs = jobs.length > 0;
  const queueRunning = useRef(false);
  const inflightIds = useRef(new Set<string>());
  const downloaded = useRef(new Set<string>());
  const jobsRef = useRef(jobs);
  const coalescer = useMemo(() => createJobUpdateCoalescer({
    getJobs: () => jobsRef.current,
    setJobs: (next) => {
      const copy = [...next];
      jobsRef.current = copy;
      setJobs(copy);
    },
  }), []);
  const updateJob = coalescer.update;
  const currentSettings = useMemo(() => ({ boost }), [boost]);
  useProcessorRegistration(hasJobs, setWorkerState);
  useWorkerFailure(workerState, jobs, setJobs);
  const processQueue = useCallback(async () => {
    await runHdrQueue({
      queueRunning, inflightIds, jobsRef,
      workerReady: workerState === "ready",
      currentSettings, updateJob,
    });
  }, [currentSettings, updateJob, workerState]);
  const downloadJob = useCallback((job: Job, source: string) => {
    track(ANALYTICS_EVENTS.converterDownloadStarted, {
      ...summarizeFile(job.file),
      download_source: source,
      bytes_out: job.bytesOut,
      elapsed_ms: job.elapsedMs,
      auto_download_enabled: autoDownload,
    });
    download(job);
  }, [autoDownload]);
  useAutoDownload(jobs, jobsRef, autoDownload, downloaded, downloadJob);
  useJobCleanup(coalescer.cancel, jobsRef);
  useEffect(() => { if (workerState === "ready") void processQueue(); }, [jobs, processQueue, workerState]);
  const { addFiles, rejected, clearRejected } = useAddFiles({
    currentSettings, workerState, setJobs, setSelectedJobId,
  });
  useEffect(() => {
    const files = dequeueFiles();
    if (files.length > 0) addFiles(files, "home_handoff");
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const queue = useQueueActions({
    jobsRef, downloaded, currentSettings, selectedJobId, setJobs, setSelectedJobId,
  });
  const clearJobs = useCallback(() => {
    clearRejected();
    queue.clearJobs();
  }, [clearRejected, queue]);
  const totals = useMemo(() => ({
    done: jobs.filter((job) => job.state === "done").length,
    running: jobs.filter((job) => job.state === "processing").length,
    failed: jobs.filter((job) => job.state === "error").length,
    total: jobs.length,
  }), [jobs]);
  const selectedJob = useMemo(
    () => jobs.find((job) => job.id === selectedJobId) ?? jobs[0] ?? null,
    [jobs, selectedJobId],
  );
  const selectedNeedsRegeneration = settingsChanged(selectedJob?.settings, currentSettings);
  useEffect(() => {
    /* v8 ignore next */
    if (!jobs.length && selectedJobId) setSelectedJobId(null);
    /* v8 ignore next */
    if (jobs.length && !selectedJob) setSelectedJobId(jobs[0]!.id);
  }, [jobs, selectedJob, selectedJobId]);
  const setBoostTracked = useCallback((value: number) => {
    setBoost(value);
    track(ANALYTICS_EVENTS.converterGainChanged, {
      boost: value,
      headroom: headroomFromBoost(value),
    });
  }, []);
  const setAutoDownloadTracked = useCallback((value: boolean) => {
    setAutoDownload(value);
    track(ANALYTICS_EVENTS.converterAutoDownloadChanged, { enabled: value });
  }, []);
  const selectJob = useCallback((job: Job) => {
    setSelectedJobId(job.id);
    if (!job.settings) return;
    setBoost(job.settings.boost);
  }, []);
  const dropHandlers = {
    onDragOver: (event: DragEvent<HTMLElement>) => { event.preventDefault(); setDragActive(true); },
    onDragLeave: () => setDragActive(false),
    onDrop: (event: DragEvent<HTMLElement>) => { event.preventDefault(); setDragActive(false); addFiles(event.dataTransfer.files, jobsRef.current.length > 0 ? "converter_busy_drop" : "converter_empty_drop"); },
  };
  if (jobs.length === 0) {
    return <HdrEmpty addFiles={addFiles} rejected={rejected} dragActive={dragActive} dropHandlers={dropHandlers} />;
  }
  return (
    <HdrProcessorBusy
      dropHandlers={dropHandlers} dragActive={dragActive}
      boost={boost} setBoost={setBoostTracked}
      autoDownload={autoDownload} setAutoDownload={setAutoDownloadTracked}
      workerState={workerState} totals={totals}
      selectedJob={selectedJob} selectedNeedsRegeneration={selectedNeedsRegeneration}
      redoSelected={queue.redoSelected} selectJob={selectJob}
      clearJobs={clearJobs} addFiles={addFiles} rejected={rejected} downloadJob={downloadJob} jobs={jobs}
    />
  );
}
