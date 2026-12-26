import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const raster = vi.fn();
vi.mock("@/lib/svg-raster", () => ({ isSvgFile: () => true, rasterizeSvgToPng: () => raster() }));

import { PREPARE_TIMEOUT_ERROR, WORKER_PREPARE_TIMEOUT_MS } from "@/lib/preparation-limit";
import { runServiceWorkerJob } from "@/lib/run-worker-job";
import { WORKER_START_TIMEOUT_MS } from "@/lib/worker-watchdog";
import { job } from "../helpers/hdr-job-fixture";

const postMessage = vi.fn();

function prepareTakes(ms: number) {
  raster.mockReturnValue(new Promise((resolve) => setTimeout(() => resolve(job().file), ms)));
}

beforeEach(() => {
  vi.useFakeTimers({ now: 20_000_000 });
  postMessage.mockClear();
  const registration = { update: vi.fn(), active: { state: "activated", postMessage } };
  vi.stubGlobal("navigator", {
    serviceWorker: {
      register: vi.fn().mockResolvedValue(registration),
      ready: Promise.resolve(registration),
      controller: null,
    },
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("runServiceWorkerJob limits", () => {
  it("survives 30s of preparation, then fails 12s after a silent post", async () => {
    prepareTakes(30_000);
    const onUpdate = vi.fn();
    const pending = runServiceWorkerJob(job(), { boost: 0.5 }, onUpdate);
    await vi.advanceTimersByTimeAsync(30_000);
    expect(postMessage).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(WORKER_START_TIMEOUT_MS - 1);
    expect(onUpdate.mock.lastCall![0].state).toBe("processing");
    await vi.advanceTimersByTimeAsync(1);
    await pending;
    expect(onUpdate.mock.lastCall![0].error).toContain("Worker did not start");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("fails at the preparation limit and never posts afterwards", async () => {
    prepareTakes(WORKER_PREPARE_TIMEOUT_MS + 5_000);
    const onUpdate = vi.fn();
    const pending = runServiceWorkerJob(job(), { boost: 0.5 }, onUpdate);
    await vi.advanceTimersByTimeAsync(WORKER_PREPARE_TIMEOUT_MS);
    await pending;
    expect(onUpdate.mock.lastCall![0].error).toBe(PREPARE_TIMEOUT_ERROR);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(postMessage).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});
