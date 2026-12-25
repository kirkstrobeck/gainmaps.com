import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useProcessorRegistration } from "@/components/use-processor-registration";
import { WORKER_START_TIMEOUT_MS } from "@/lib/worker-watchdog";

vi.mock("@/lib/hdr-worker", () => ({ ensureProcessorRegistration: () => new Promise(() => {}) }));

afterEach(() => vi.useRealTimers());

describe("useProcessorRegistration", () => {
  it("reports an error when the worker never becomes ready", async () => {
    vi.useFakeTimers();
    const setState = vi.fn();
    renderHook(() => useProcessorRegistration(true, setState));
    await act(() => vi.advanceTimersByTimeAsync(WORKER_START_TIMEOUT_MS));
    expect(setState).toHaveBeenCalledWith("error");
  });
});
