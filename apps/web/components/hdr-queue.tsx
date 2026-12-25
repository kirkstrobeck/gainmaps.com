"use client";

import {
  RefreshIcon as Refresh1Filled,
  UploadFileIcon as FileUploadFilled,
} from "@/components/icons";
import { HdrQueueRow } from "@/components/hdr-queue-row";
import { RejectedFilesNotice } from "@/components/rejected-files-notice";
import { Button } from "@/components/ui/button";
import { UltraWord } from "@/components/ultra-word";
import { ACCEPT_ATTRIBUTE, FORMAT_NAMES, takePickedFiles } from "@/lib/accepted-files";
import { TEXT_ULTRA_INTENSITY } from "@/lib/text-ultra";
import { type Job, queueSummary } from "@/lib/hdr-job";
import { cn } from "@/lib/utils";

interface HdrQueueProps {
  jobs: Job[];
  selectedJob: Job | null;
  onSelectJob: (job: Job) => void;
  onDownloadJob: (job: Job) => void;
  clearJobs: () => void;
  dragActive: boolean;
  addFiles: (files: FileList | File[], source?: string) => void;
  rejected?: string[];
}

export function HdrQueue({
  jobs,
  selectedJob,
  onSelectJob,
  onDownloadJob,
  clearJobs,
  dragActive,
  addFiles,
  rejected = [],
}: HdrQueueProps) {
  return (
    <div className="ultra-surface order-2 flex min-h-0 max-h-[40dvh] flex-col overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--panel)] shadow-sm lg:order-none lg:max-h-none">
      <div className="grid shrink-0 gap-3 border-b border-[var(--border)] p-3 sm:p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-lg font-semibold tracking-normal text-[var(--foreground)]">
              <UltraWord text="Queue" typeClassName="text-lg font-semibold tracking-normal" intensity={TEXT_ULTRA_INTENSITY} />
            </h1>
            <p className="mt-1 truncate text-sm text-[var(--muted)]">Select a row to inspect or re-encode.</p>
          </div>
          <Button variant="secondary" className="h-9 px-3" onClick={clearJobs} aria-label="Clear queue">
            <Refresh1Filled aria-hidden size={18} />
          </Button>
        </div>
        <label
          className={cn(
            "grid cursor-pointer place-items-center gap-2 rounded-[var(--radius)] border border-dashed border-[color-mix(in_srgb,var(--foreground)_24%,var(--border))] bg-[var(--background)] px-3 py-4 text-center transition",
            dragActive && "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_10%,var(--background))]",
          )}
        >
          <FileUploadFilled aria-hidden size={22} />
          <span className="text-sm font-medium">Drop more images here</span>
          <span className="text-xs text-[var(--muted)]">{FORMAT_NAMES.join(", ")}</span>
          <input
            className="sr-only"
            type="file"
            accept={ACCEPT_ATTRIBUTE}
            multiple
            onChange={(event) => addFiles(takePickedFiles(event.currentTarget), "converter_queue_picker")}
          />
        </label>
        <RejectedFilesNotice names={rejected} />
        <p role="status" className="sr-only">{queueSummary(jobs)}</p>
      </div>
      <div className="min-h-0 flex-1 divide-y divide-[var(--border)] overflow-auto">
        {jobs.map((job) => (
          <HdrQueueRow
            key={job.id}
            job={job}
            selected={selectedJob?.id === job.id}
            onSelectJob={onSelectJob}
            onDownloadJob={onDownloadJob}
          />
        ))}
      </div>
    </div>
  );
}
