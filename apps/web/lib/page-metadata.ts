import type { Metadata } from "next";

import { PHOTOS, photoGainmapSrc } from "@/lib/photos/catalog";

type Image = { url: string; width: number; height: number };

export const DEFAULT_OG_IMAGE: Image = { url: photoGainmapSrc(PHOTOS[0]!), width: 1280, height: 640 };

/**
 * A page's `openGraph` replaces the layout's instead of merging with it, so
 * every page builds a complete one here.
 */
export function pageOpenGraph(url: string, image: Image = DEFAULT_OG_IMAGE): Metadata["openGraph"] {
  return { type: "website", siteName: "Gainmaps", url, images: [image] };
}
