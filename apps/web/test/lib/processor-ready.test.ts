import { afterEach, describe, expect, it, vi } from "vitest";
import { runServiceWorkerJob } from "@/lib/run-worker-job";
import { awaitProcessorReady, INSTALL_FAILED_ERROR } from "@/lib/processor-ready";
import { job } from "../helpers/hdr-job-fixture";

function fakeRegistration() {
  const worker = Object.assign(new EventTarget(), { state: "installing" });
  const registration = Object.assign(new EventTarget(), {
    active: null as object | null,
    installing: null as typeof worker | null,
    update: vi.fn(),
  });
  const become = (state: string) => {
    worker.state = state;
    worker.dispatchEvent(new Event("statechange"));
  };
  return { worker, registration, become, typed: registration as unknown as ServiceWorkerRegistration };
}

function stubReady(ready: Promise<unknown>, registration: object = {}) {
  vi.stubGlobal("navigator", {
    serviceWorker: { ready, register: vi.fn().mockResolvedValue(registration), controller: null },
  });
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("awaitProcessorReady", () => {
  it("fails a job at once when the install becomes redundant", async () => {
    vi.useFakeTimers();
    const { worker, registration, become } = fakeRegistration();
    registration.installing = worker;
    stubReady(new Promise(() => {}), registration);
    const onUpdate = vi.fn();
    const pending = runServiceWorkerJob(job(), { boost: 0.5 }, onUpdate);
    await vi.advanceTimersByTimeAsync(0);
    become("redundant");
    await pending;
    expect(onUpdate.mock.lastCall![0].error).toBe(INSTALL_FAILED_ERROR);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("notices an install that starts later", async () => {
    const { worker, registration, become, typed } = fakeRegistration();
    stubReady(new Promise(() => {}));
    const pending = awaitProcessorReady(typed);
    registration.installing = worker;
    registration.dispatchEvent(new Event("updatefound"));
    become("installed");
    become("redundant");
    await expect(pending).rejects.toThrow(INSTALL_FAILED_ERROR);
  });

  it("ignores a redundant update while another worker is active", async () => {
    const { worker, registration, become, typed } = fakeRegistration();
    registration.installing = worker;
    const gate = { open: () => {} };
    stubReady(new Promise<void>((resolve) => (gate.open = resolve)));
    const pending = awaitProcessorReady(typed);
    registration.active = {};
    become("redundant");
    gate.open();
    await expect(pending).resolves.toBeUndefined();
  });
});
