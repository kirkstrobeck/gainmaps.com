import { describe, it, expect, vi, afterEach } from "vitest";
import { failJob } from "@/lib/hdr-worker";
import { runServiceWorkerJob } from "@/lib/run-worker-job";
import { job } from "../helpers/hdr-job-fixture";

describe("failJob", () => {
  it("reports a failed update", () => {
    const onUpdate = vi.fn();
    failJob(job(), { boost: 0.5 }, Date.now() - 10, "boom", onUpdate);
    expect(onUpdate.mock.calls[0]![0].state).toBe("error");
    expect(onUpdate.mock.calls[0]![0].error).toBe("boom");
  });
});

describe("runServiceWorkerJob non-Error catch", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("covers String(error) branch when rejection is not an Error", async () => {
    const readyReject = Promise.reject("a plain string error");
    readyReject.catch(() => {}); // suppress unhandled rejection
    vi.stubGlobal("navigator", {
      serviceWorker: {
        register: vi.fn().mockRejectedValue("a plain string error"),
        ready: readyReject,
        controller: null,
      },
    });
    const onUpdate = vi.fn();
    await runServiceWorkerJob(job(), { boost: 0.5 }, onUpdate);
    const calls = onUpdate.mock.calls;
    const call = calls[calls.length - 1]![0];
    expect(call.state).toBe("error");
    expect(call.error).toBe("a plain string error");
  });
});

describe("runServiceWorkerJob Error catch", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("covers error.message branch when rejection is an Error instance", async () => {
    const registerError = new Error("service worker failed");
    const readyPromise = Promise.reject(registerError);
    readyPromise.catch(() => {}); // suppress unhandled rejection
    vi.stubGlobal("navigator", {
      serviceWorker: {
        register: vi.fn().mockRejectedValue(registerError),
        ready: readyPromise,
        controller: null,
      },
    });
    const onUpdate = vi.fn();
    await runServiceWorkerJob(job(), { boost: 0.5 }, onUpdate);
    const calls = onUpdate.mock.calls;
    const call = calls[calls.length - 1]![0];
    expect(call.state).toBe("error");
    expect(call.error).toBe("service worker failed");
  });
});

describe("runServiceWorkerJob start", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("posts PROCESS_IMAGE once the worker is ready", async () => {
    const postMessage = vi.fn();
    const registration = { update: vi.fn(), active: { state: "activated", postMessage } };
    vi.stubGlobal("navigator", {
      serviceWorker: {
        register: vi.fn().mockResolvedValue(registration),
        ready: Promise.resolve(registration),
        controller: registration.active,
      },
    });
    vi.stubGlobal(
      "MessageChannel",
      class {
        port1 = { onmessage: null, close: vi.fn() };
        port2 = { close: vi.fn() };
      },
    );
    const onUpdate = vi.fn();
    const pending = runServiceWorkerJob(job(), { boost: 0.5 }, onUpdate);
    await vi.waitFor(() => expect(postMessage).toHaveBeenCalled());
    expect(onUpdate.mock.calls[0]![0].state).toBe("processing");
    await Promise.race([pending, Promise.resolve()]);
  });
});
