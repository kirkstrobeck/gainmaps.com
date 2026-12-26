// Module mocks shared by the HdrProcessor suites. Import before the component.
import { vi } from "vitest";
import type { Job } from "@/lib/hdr-job";

export const ensure = vi.fn();
export const runJob = vi.fn();
export const dequeue = vi.fn(() => [] as File[]);
export const trackSpy = vi.fn();

vi.mock("@/lib/analytics", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/analytics")>();
  return { ...actual, track: (...args: unknown[]) => trackSpy(...args) };
});

vi.mock("@/lib/hdr-worker", () => ({
  concurrencyLimit: () => 2,
  ensureProcessorRegistration: () => ensure(),
}));

vi.mock("@/lib/run-worker-job", () => ({
  runServiceWorkerJob: (...args: unknown[]) => runJob(...args),
}));

vi.mock("@/lib/file-queue", () => ({
  dequeueFiles: () => dequeue(),
}));

vi.mock("@/components/hdr-empty", () => ({
  HdrEmpty: ({
    addFiles,
    dropHandlers,
  }: {
    addFiles: (files: File[]) => void;
    dropHandlers: { onDragOver: (e: { preventDefault: () => void }) => void; onDragLeave: () => void; onDrop: (e: { preventDefault: () => void; dataTransfer: { files: File[] } }) => void };
  }) => (
    <div>
      <button
        type="button"
        onClick={() => addFiles([new File(["x"], "a.png", { type: "image/png" })])}
      >
        add
      </button>
      <button
        type="button"
        onClick={() => addFiles([new File(["x"], "skip.txt", { type: "text/plain" })])}
      >
        skip
      </button>
      <div
        data-testid="empty-drop"
        onDragOver={(e) => dropHandlers.onDragOver(e)}
        onDragLeave={() => dropHandlers.onDragLeave()}
        onDrop={(e) => dropHandlers.onDrop({ preventDefault: () => undefined, dataTransfer: { files: [new File(["x"], "b.jpg", { type: "image/jpeg" })] } } as never)}
      />
    </div>
  ),
}));

vi.mock("@/components/hdr-controls-bar", () => ({
  HdrControlsBar: (props: {
    setBoost: (n: number) => void;
    setAutoDownload: (v: boolean) => void;
    redoSelected: () => void;
    onDownload: () => void;
    selectedJob: Job | null;
  }) => (
    <div>
      <button type="button" onClick={() => props.setBoost(0.9)}>boost</button>
      <button type="button" onClick={() => props.setAutoDownload(true)}>auto</button>
      <button type="button" onClick={() => props.redoSelected()}>redo</button>
      <button type="button" onClick={() => props.onDownload()}>dl</button>
      <span>{props.selectedJob?.file.name}</span>
    </div>
  ),
}));

vi.mock("@/components/hdr-queue", () => ({
  HdrQueue: (props: { onSelectJob: (job: Job) => void; clearJobs: () => void; jobs: Job[]; dragActive?: boolean }) => (
    <div>
      <button type="button" onClick={() => props.jobs[0] && props.onSelectJob(props.jobs[0])}>select</button>
      <button type="button" onClick={() => props.jobs[0] && props.onSelectJob({ ...props.jobs[0], settings: undefined })}>select-no-settings</button>
      <button type="button" onClick={() => props.clearJobs()}>clear</button>
      {props.dragActive && <span>drag-active</span>}
    </div>
  ),
}));

vi.mock("@/components/hdr-detail", () => ({
  HdrDetail: () => <div data-testid="detail" />,
}));

export function resetProcessorMocks() {
  ensure.mockReset();
  runJob.mockReset();
  dequeue.mockReset();
  dequeue.mockReturnValue([]);
  ensure.mockResolvedValue({});
  runJob.mockImplementation(async (job: Job, _opts: unknown, onUpdate: (j: Job) => void) => {
    onUpdate({ ...job, state: "done", resultUrl: "blob:out", progress: 100 });
  });
  URL.createObjectURL = vi.fn(() => "blob:mock");
  URL.revokeObjectURL = vi.fn();
}
