import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  WORKER_STALL_TIMEOUT_MS,
  WORKER_START_TIMEOUT_MS,
  watchWorkerJob,
} from "@/lib/worker-watchdog";

beforeEach(() => vi.useFakeTimers({ now: 10_000_000 }));
afterEach(() => vi.useRealTimers());

describe("watchWorkerJob", () => {
  it("fails a job the worker never picks up", () => {
    const onTimeout = vi.fn();
    const watch = watchWorkerJob(onTimeout);
    vi.advanceTimersByTime(WORKER_START_TIMEOUT_MS);
    expect(onTimeout).toHaveBeenCalledWith("start");
    watch.stop();
  });

  it("fails a job that goes silent after its first progress message", () => {
    const onTimeout = vi.fn();
    const watch = watchWorkerJob(onTimeout);
    watch.beat();
    vi.advanceTimersByTime(WORKER_STALL_TIMEOUT_MS - 1);
    expect(onTimeout).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onTimeout).toHaveBeenCalledWith("stall");
    watch.stop();
  });

  it("does not time out a job waiting behind another one's long encode", () => {
    const first = watchWorkerJob(vi.fn());
    const waiting = vi.fn();
    const second = watchWorkerJob(waiting);
    first.beat();
    vi.advanceTimersByTime(WORKER_START_TIMEOUT_MS * 3);
    expect(waiting).not.toHaveBeenCalled();
    first.stop();
    second.stop();
  });
});
