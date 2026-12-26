import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useProcessorRegistration } from "@/components/use-processor-registration";
import { WORKER_PREPARE_TIMEOUT_MS } from "@/lib/preparation-limit";

const ensure = vi.fn();
vi.mock("@/lib/hdr-worker", () => ({ ensureProcessorRegistration: () => ensure() }));

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("useProcessorRegistration", () => {
  it("becomes ready after a slow 30s registration", async () => {
    ensure.mockReturnValue(new Promise((resolve) => setTimeout(resolve, 30_000)));
    const setState = vi.fn();
    renderHook(() => useProcessorRegistration(true, setState));
    await act(() => vi.advanceTimersByTimeAsync(30_000));
    expect(setState).toHaveBeenCalledWith("ready");
    expect(setState).not.toHaveBeenCalledWith("error");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("reports an error when the worker is not ready within the limit", async () => {
    ensure.mockReturnValue(new Promise(() => {}));
    const setState = vi.fn();
    renderHook(() => useProcessorRegistration(true, setState));
    await act(() => vi.advanceTimersByTimeAsync(WORKER_PREPARE_TIMEOUT_MS - 1));
    expect(setState).not.toHaveBeenCalled();
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(setState).toHaveBeenCalledWith("error");
  });

  it("clears its timer on unmount", () => {
    ensure.mockReturnValue(new Promise(() => {}));
    const { unmount } = renderHook(() => useProcessorRegistration(true, vi.fn()));
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
