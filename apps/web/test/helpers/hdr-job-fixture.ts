import type { Job } from "@/lib/hdr-job";

export function job(overrides: Partial<Job> = {}): Job {
  return {
    id: "j1",
    file: new File(["x"], "a.png", { type: "image/png" }),
    sourceUrl: "blob:src",
    state: "queued",
    progress: 0,
    phase: "Queued",
    ...overrides,
  };
}
