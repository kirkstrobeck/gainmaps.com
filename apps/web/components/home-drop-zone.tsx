"use client";

import { UploadFileIcon as FileUploadFilled } from "@/components/icons";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { RejectedFilesNotice } from "@/components/rejected-files-notice";
import { UltraIcon } from "@/components/ultra-icon";
import { ACCEPT_ATTRIBUTE, FORMAT_LABEL, splitAcceptedFiles, takePickedFiles } from "@/lib/accepted-files";
import { enqueueFiles } from "@/lib/file-queue";
import { ANALYTICS_EVENTS, summarizeFiles, track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

interface HomeDropZoneProps {
  label?: string;
}

export function HomeDropZone({ label }: HomeDropZoneProps = {}) {
  const router = useRouter();
  const [dragActive, setDragActive] = useState(false);
  const [rejected, setRejected] = useState<string[]>([]);

  const handleFiles = useCallback(
    (files: FileList | File[], source = "home_drop_zone") => {
      const allFiles = Array.from(files);
      const { accepted: valid, rejected: refused } = splitAcceptedFiles(allFiles);
      setRejected(refused.map((file) => file.name));
      // A cancelled picker or an empty drop has nothing to report.
      if (!allFiles.length) return;
      if (!valid.length) {
        track(ANALYTICS_EVENTS.converterFilesRejected, {
          ...summarizeFiles(allFiles),
          source,
        });
        return;
      }
      track(ANALYTICS_EVENTS.converterHomeFilesSelected, {
        ...summarizeFiles(valid),
        rejected_count: allFiles.length - valid.length,
        source,
        destination: "/convert",
      });
      // The converter gets every file so it can name the ones it refused.
      enqueueFiles(allFiles);
      router.push("/convert");
    },
    [router],
  );

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      setDragActive(false);
      handleFiles(event.dataTransfer.files, "home_drop_zone_drop");
    },
    [handleFiles],
  );

  return (
    <section
      className={cn(
        "home-drop-zone grid w-full place-items-center gap-5 rounded-[calc(var(--radius)*1.5)] border bg-[color-mix(in_srgb,var(--accent)_5%,var(--panel))] p-10 transition-[transform,box-shadow,border-color,background-color] duration-200",
        dragActive
          ? "scale-[1.015] border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_13%,var(--panel))] shadow-[0_0_0_5px_color-mix(in_srgb,var(--accent)_22%,transparent)]"
          : "border-[color-mix(in_srgb,var(--accent)_30%,var(--border))]",
      )}
      onDragOver={(event) => {
        event.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
    >
      {label && (
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
          {label}
        </p>
      )}
      <UltraIcon size={48}>
        <FileUploadFilled />
      </UltraIcon>

      <div className="grid gap-1.5 text-center">
        <p className="text-base font-semibold text-[var(--foreground)]">
          {dragActive ? "Release to convert" : "Drop an image"}
        </p>
        <p className="text-[11px] tracking-[0.06em] text-[var(--muted)]">
          {FORMAT_LABEL}
        </p>
      </div>

      <RejectedFilesNotice names={rejected} />

      <label className="cursor-pointer rounded-[var(--radius)] bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] transition-opacity hover:opacity-90 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--accent)] has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-[var(--background)]">
        Choose files
        <input
          className="sr-only"
          type="file"
          accept={ACCEPT_ATTRIBUTE}
          multiple
          onChange={(event) => handleFiles(takePickedFiles(event.currentTarget), "home_drop_zone_picker")}
        />
      </label>
    </section>
  );
}
