import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

import { middleware } from "@/middleware";
import { PHOTOS, photoGainmapSrcset, photoStandardSrcset } from "@/lib/photos/catalog";
import { HERO_PHOTOS, HERO_PHOTO_SLUGS } from "@/lib/photos/hero-photos";
import { heroGainmapSrcset, heroStandardSrcset } from "@/lib/photos/hero-srcset";

const slugs = new Set(HERO_PHOTO_SLUGS);

describe("hero photos", () => {
  it("lists at least 12 distinct catalog slugs", () => {
    expect(slugs.size).toBe(HERO_PHOTO_SLUGS.length);
    expect(slugs.size).toBeGreaterThanOrEqual(12);
    expect(HERO_PHOTOS.map((p) => p.slug).sort()).toEqual([...slugs].sort());
  });

  it("are all landscape and wide enough to cover the hero at 2x", () => {
    const unfit = HERO_PHOTOS.filter((p) => p.width < 1920 || p.width / p.height < 1.3 || p.width / p.height > 1.6);
    expect(unfit).toEqual([]);
  });

  it("offers 1920 for hero photos only", () => {
    PHOTOS.forEach((photo) => {
      const hero = slugs.has(photo.slug);
      expect(heroStandardSrcset(photo).includes("-1920.jpg 1920w")).toBe(hero);
      expect(heroGainmapSrcset(photo).includes("-1920.jpg 1920w")).toBe(hero);
      expect(photoStandardSrcset(photo) + photoGainmapSrcset(photo)).not.toContain("1920");
    });
  });

  it("are the only photos middleware picks, never repeating the last", () => {
    const random = vi.spyOn(Math, "random");
    HERO_PHOTO_SLUGS.forEach((last, index) => {
      random.mockReturnValue(index / HERO_PHOTO_SLUGS.length);
      const request = new NextRequest("http://localhost/", { headers: { cookie: `last-photo=${last}` } });
      const picked = middleware(request).cookies.get("last-photo")!.value;
      expect(slugs.has(picked)).toBe(true);
      expect(picked).not.toBe(last);
    });
    random.mockRestore();
  });
});
