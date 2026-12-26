import { describe, it, expect, vi, afterEach } from "vitest";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  PHOTOS,
  PHOTO_SRC_WIDTHS,
  photoGainmapSrc,
  photoGainmapSrcset,
  photoStandardSrc,
  photoStandardSrcset,
} from "@/lib/photos/catalog";
import { heroGainmapSrcset, heroStandardSrcset } from "@/lib/photos/hero-srcset";

// These check the real committed files, never a mock.
const PUBLIC_ROOT = join(process.cwd(), "public");
const BUDGET_BYTES = 120_000_000;

function urlsFrom(srcset: string): readonly string[] {
  return srcset.split(", ").map((entry) => entry.split(" ")[0]!);
}

/** Every URL the site can request for one photo: all srcsets and fixed-width src values. */
function requestableUrls(photo: (typeof PHOTOS)[number]): readonly string[] {
  return [
    ...urlsFrom(photoStandardSrcset(photo)),
    ...urlsFrom(photoGainmapSrcset(photo)),
    ...urlsFrom(heroStandardSrcset(photo)),
    ...urlsFrom(heroGainmapSrcset(photo)),
    ...PHOTO_SRC_WIDTHS.flatMap((w) => [photoStandardSrc(photo, w), photoGainmapSrc(photo, w)]),
  ];
}

describe("photo file parity", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("has a file on disk for every URL the site can request", () => {
    const missing = PHOTOS.flatMap(requestableUrls).filter((url) => !existsSync(join(PUBLIC_ROOT, url)));
    expect(missing).toEqual([]);
  });

  it("has no photo directory without a catalog entry", () => {
    expect(readdirSync(join(PUBLIC_ROOT, "photos")).sort()).toEqual(PHOTOS.map((p) => p.slug).sort());
  });

  it("keeps the committed photos within the size budget", () => {
    const root = join(PUBLIC_ROOT, "photos");
    const total = readdirSync(root, { recursive: true, encoding: "utf8" })
      .filter((name) => name.endsWith(".jpg"))
      .reduce((sum, name) => sum + statSync(join(root, name)).size, 0);
    expect(total).toBeLessThanOrEqual(BUDGET_BYTES);
  });

  it("treats an empty storage base override as unset", async () => {
    vi.stubEnv("NEXT_PUBLIC_PHOTO_STORAGE_BASE_URL", "");
    vi.resetModules();
    const fresh = await import("@/lib/photos/catalog");
    expect(fresh.PHOTO_STORAGE_BASE_URL).toBe("");
    expect(fresh.photoStandardSrc(fresh.PHOTOS[0]!)).toBe(`/photos/${fresh.PHOTOS[0]!.slug}/standard-1280.jpg`);
  });

  it("honours a storage base override without its trailing slash", async () => {
    vi.stubEnv("NEXT_PUBLIC_PHOTO_STORAGE_BASE_URL", "https://images.example/base/");
    vi.resetModules();
    const fresh = await import("@/lib/photos/catalog");
    expect(fresh.photoGainmapSrc(fresh.PHOTOS[0]!)).toMatch(/^https:\/\/images\.example\/base\/photos\//);
    expect(fresh.photoAbsoluteUrl(fresh.photoGainmapSrc(fresh.PHOTOS[0]!))).toMatch(/^https:\/\/images\.example\//);
  });
});
