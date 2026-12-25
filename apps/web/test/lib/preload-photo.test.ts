import { afterEach, describe, expect, it, vi } from "vitest";

import { PHOTOS } from "@/lib/photos/catalog";
import { preloadPhoto } from "@/lib/preload-photo";

describe("preloadPhoto", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reports failure from onerror even though decode() also rejects", async () => {
    vi.stubGlobal("Image", class {
      complete = false;
      naturalWidth = 0;
      onerror: (() => void) | null = null;
      decode = () => Promise.reject(new Error("broken"));
      set src(_value: string) {
        queueMicrotask(() => this.onerror?.());
      }
    });
    await expect(preloadPhoto(PHOTOS[0]!, "100vw")).resolves.toBe(false);
  });

  it("works from onload when decode() is unavailable", async () => {
    vi.stubGlobal("Image", class {
      complete = false;
      naturalWidth = 400;
      onload: (() => void) | null = null;
      set src(_value: string) {
        queueMicrotask(() => this.onload?.());
      }
    });
    await expect(preloadPhoto(PHOTOS[0]!, "100vw")).resolves.toBe(true);
  });
});
