import {
  ArrowDownwardIcon as ArrowDownFilled,
  CheckIcon as CheckFilled,
  CloseIcon as CloseFilled,
  DescriptionIcon as FileFilled,
} from "@/components/icons";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { headroomFromBoost } from "@/lib/gain-map-encode";
import { type Job, formatBytes, formatEta } from "@/lib/hdr-job";
import { cn } from "@/lib/utils";

const STATE_ICONS = { done: CheckFilled, error: CloseFilled, queued: FileFilled, processing: FileFilled };

export function HdrQueueRow({
  job,
  selected,
  onSelectJob,
  onDownloadJob,
}: {
  job: Job;
  selected: boolean;
  onSelectJob: (job: Job) => void;
  onDownloadJob: (job: Job) => void;
}) {
  const StateIcon = STATE_ICONS[job.state];
  return (
    <article
      data-testid="job-row"
      className={cn(
        "relative grid gap-3 p-3 transition hover:bg-[var(--panel-strong)] focus-within:bg-[var(--panel-strong)]",
        selected && "bg-[var(--panel-strong)]",
      )}
    >
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-[var(--radius)] border border-[var(--border)] bg-[var(--background)]">
            <StateIcon aria-hidden size={18} />
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-medium">
              {/* The ::after stretches this button over the row; Download sits above it. */}
              <button
                type="button"
                aria-current={selected ? "true" : undefined}
                className="max-w-full cursor-pointer truncate text-left after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-[var(--accent)]"
                onClick={() => onSelectJob(job)}
              >
                {job.file.name}
              </button>
            </h3>
            <p className="mt-1 truncate text-xs text-[var(--muted)]">
              {job.phase} / {formatBytes(job.file.size)} / ETA {formatEta(job)}
            </p>
            {job.settings ? (
              <p className="mt-1 truncate text-xs text-[var(--muted)]">
                Gain {headroomFromBoost(job.settings.boost).toFixed(2)}
              </p>
            ) : null}
          </div>
        </div>
        <Progress value={job.progress} aria-label={`${job.file.name} progress`} className="mt-3" />
        {job.note ? <p className="mt-2 text-xs text-[var(--muted)]">{job.note}</p> : null}
        {job.error ? <p className="mt-2 text-xs text-[var(--danger)]">{job.error}</p> : null}
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-xs text-[var(--muted)]">
          {job.state === "done" ? formatBytes(job.bytesOut) : `${Math.round(job.progress)}%`}
        </span>
        <Button
          variant="secondary"
          className="relative z-10 h-8 px-3"
          aria-label={`Download ${job.resultName ?? job.file.name}`}
          disabled={job.state !== "done"}
          onClick={() => onDownloadJob(job)}
        >
          <ArrowDownFilled aria-hidden size={17} />
          Download
        </Button>
      </div>
    </article>
  );
}
