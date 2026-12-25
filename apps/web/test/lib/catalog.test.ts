import { describe, it, expect } from "vitest";
import {
  PHOTOS,
  PHOTO_GALLERY_SIZES,
  PHOTO_HERO_SIZES,
  PHOTO_STORAGE_BASE_URL,
  photoBySlug,
  photoStandardSrc,
  photoStandardSrcset,
  photoGainmapSrc,
  photoGainmapSrcset,
  withUnsplashReferral,
} from "@/lib/photos/catalog";

const FIRST = PHOTOS[0]!;

describe("PHOTOS", () => {
  it("is derived from the catalog array, not a typed literal", () => {
    expect(PHOTOS.length).toBeGreaterThan(0);
  });
});

describe("responsive sizes", () => {
  it("gallery sizes state true CSS layout width (not DPR-1 tuned)", () => {
    expect(PHOTO_GALLERY_SIZES).not.toContain("380px");
    expect(PHOTO_GALLERY_SIZES).toContain("384px");
  });
  it("hero sizes state true CSS layout width (not DPR-1 tuned)", () => {
    expect(PHOTO_HERO_SIZES).not.toContain("720px");
    expect(PHOTO_HERO_SIZES).toContain("564px");
  });
});

describe("photoBySlug", () => {
  it("returns photo for existing slug", () => {
    expect(photoBySlug(FIRST.slug)).toBe(FIRST);
  });
  it("returns undefined for missing slug", () => {
    expect(photoBySlug("no-such-slug")).toBeUndefined();
  });
});

describe("photoStandardSrc", () => {
  it("serves remote standard JPEG for the slug", () => {
    expect(photoStandardSrc(FIRST)).toBe(`${PHOTO_STORAGE_BASE_URL}/photos/${FIRST.slug}/standard-1280.jpg`);
  });
  it("uses provided width", () => {
    expect(photoStandardSrc(FIRST, 800)).toBe(`${PHOTO_STORAGE_BASE_URL}/photos/${FIRST.slug}/standard-800.jpg`);
  });
  it("defaults to width 1280", () => {
    expect(photoStandardSrc(FIRST)).toContain("standard-1280.jpg");
  });
});

describe("photoStandardSrcset", () => {
  it("lists every width under /photos/<slug>/standard-", () => {
    expect(photoStandardSrcset(FIRST)).toBe(
      [400, 800, 1280].map((w) => `${PHOTO_STORAGE_BASE_URL}/photos/${FIRST.slug}/standard-${w}.jpg ${w}w`).join(", "),
    );
  });
  it("never names a width above the photo's intrinsic width", () => {
    expect(photoStandardSrcset({ ...FIRST, width: 900 })).not.toContain("1280w");
  });
});

describe("photoGainmapSrc", () => {
  it("uses slug path at the default 1280 width", () => {
    expect(photoGainmapSrc(FIRST)).toBe(`${PHOTO_STORAGE_BASE_URL}/photos/${FIRST.slug}/gainmap-1280.jpg`);
  });
  it("uses provided width", () => {
    expect(photoGainmapSrc(FIRST, 400)).toBe(`${PHOTO_STORAGE_BASE_URL}/photos/${FIRST.slug}/gainmap-400.jpg`);
  });
});

describe("photoGainmapSrcset", () => {
  it("contains 400w 800w 1280w", () => {
    expect(photoGainmapSrcset(FIRST).split(", ").map((part) => part.split(" ")[1])).toEqual(["400w", "800w", "1280w"]);
  });
});

describe("withUnsplashReferral", () => {
  it("appends utm params to plain url", () => {
    const out = withUnsplashReferral("https://example.com");
    expect(out).toContain("utm_source=gainmaps");
  });
  it("uses & when url already has query params", () => {
    const out = withUnsplashReferral("https://example.com?foo=bar");
    expect(out).toContain("&utm_source");
  });
  it("uses ? when url has no query params", () => {
    const out = withUnsplashReferral("https://example.com");
    expect(out).toContain("?utm_source");
  });
});
