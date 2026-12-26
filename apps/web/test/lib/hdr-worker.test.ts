import { describe, it, expect, vi, afterEach } from "vitest";

vi.mock("@/lib/svg-raster", () => ({
  isSvgFile: (file: File) => file.name.endsWith(".svg"),
  rasterizeSvgToPng: async (file: File) => new File(["png"], file.name.replace(".svg", ".png"), { type: "image/png" }),
}));

import {
  concurrencyLimit,
  ensureProcessorRegistration,
  resolveActiveWorker,
  prepareProcessFile,
} from "@/lib/hdr-worker";

describe("concurrencyLimit", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("clamps low core counts to 2", () => {
    vi.stubGlobal("navigator", { hardwareConcurrency: 1 });
    expect(concurrencyLimit()).toBe(2);
  });

  it("clamps high core counts to 4", () => {
    vi.stubGlobal("navigator", { hardwareConcurrency: 16 });
    expect(concurrencyLimit()).toBe(4);
  });

  it("defaults when hardwareConcurrency is missing", () => {
    vi.stubGlobal("navigator", {});
    expect(concurrencyLimit()).toBe(2);
  });
});

describe("ensureProcessorRegistration", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("throws when service workers are unavailable", async () => {
    vi.stubGlobal("navigator", {});
    await expect(ensureProcessorRegistration()).rejects.toThrow(/does not support service workers/);
  });

  it("registers and waits for ready", async () => {
    const registration = { update: vi.fn(), active: { state: "activated", postMessage: vi.fn() } };
    vi.stubGlobal("navigator", {
      serviceWorker: {
        register: vi.fn().mockResolvedValue(registration),
        ready: Promise.resolve(registration),
        controller: registration.active,
      },
    });
    await expect(ensureProcessorRegistration()).resolves.toBe(registration);
  });
});

describe("resolveActiveWorker", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("throws when no worker is active", async () => {
    const registration = { update: vi.fn(), active: null, installing: null, addEventListener: vi.fn() };
    vi.stubGlobal("navigator", {
      serviceWorker: {
        register: vi.fn().mockResolvedValue(registration),
        ready: Promise.resolve(registration),
        controller: null,
      },
    });
    await expect(resolveActiveWorker()).rejects.toThrow(/not active/);
  });

  it("throws when the worker is redundant", async () => {
    const registration = { update: vi.fn(), active: { state: "redundant" } };
    vi.stubGlobal("navigator", {
      serviceWorker: {
        register: vi.fn().mockResolvedValue(registration),
        ready: Promise.resolve(registration),
        controller: null,
      },
    });
    await expect(resolveActiveWorker()).rejects.toThrow(/not active/);
  });
});

describe("prepareProcessFile", () => {
  it("returns the original file for rasters", async () => {
    const file = new File(["x"], "a.png", { type: "image/png" });
    expect(await prepareProcessFile(file)).toBe(file);
  });

  it("rasterizes SVGs", async () => {
    const file = new File(["<svg/>"], "a.svg", { type: "image/svg+xml" });
    const out = await prepareProcessFile(file);
    expect(out.name).toBe("a.png");
  });
});
