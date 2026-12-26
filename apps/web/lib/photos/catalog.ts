/**
 * URLs for the Unsplash photographs on /photos. Files are committed under
 * public/photos/{slug}/: standard-*.jpg is the SDR base (`gainmap extract-sdr`)
 * and gainmap-*.jpg is Ultra HDR. Widths come from ./widths.ts.
 *
 * Rebuild: npx tsx tools/photos/build-photos.ts
 */
import { PHOTOS, type Photo } from "./catalog-data";
import { photoWidths, type EncodedWidth, type PhotoWidth } from "./widths";

export { PHOTOS, type Photo };
export { PHOTO_SRC_WIDTHS } from "./widths";

/** Empty (unset) means same origin: files are served from /photos. */
export const PHOTO_STORAGE_BASE_URL = (process.env.NEXT_PUBLIC_PHOTO_STORAGE_BASE_URL || "").replace(/\/+$/, "");

export const PHOTO_GALLERY_SIZES =
  "(min-width: 1280px) 384px, (min-width: 1024px) calc((100vw - 8rem) / 3), (min-width: 640px) 45vw, calc(100vw - 2rem)";

export const PHOTO_HERO_SIZES = "(min-width: 1024px) calc(100vw - 564px), calc(100vw - 2rem)";

export function photoBySlug(slug: string): Photo | undefined {
  return PHOTOS.find((photo) => photo.slug === slug);
}

export function photoUrl(photo: Photo, variant: "standard" | "gainmap", width: EncodedWidth): string {
  return `${PHOTO_STORAGE_BASE_URL}/photos/${photo.slug}/${variant}-${width}.jpg`;
}

function photoSrcset(photo: Photo, variant: "standard" | "gainmap"): string {
  return photoWidths(photo.width).map((w) => `${photoUrl(photo, variant, w)} ${w}w`).join(", ");
}

export function photoStandardSrc(photo: Photo, width: PhotoWidth = 1280): string {
  return photoUrl(photo, "standard", width);
}

export function photoStandardSrcset(photo: Photo): string {
  return photoSrcset(photo, "standard");
}

export function photoGainmapSrc(photo: Photo, width: PhotoWidth = 1280): string {
  return photoUrl(photo, "gainmap", width);
}

export function photoGainmapSrcset(photo: Photo): string {
  return photoSrcset(photo, "gainmap");
}

/** Absolute form of a photo URL, for API clients that have no page to resolve against. */
export function photoAbsoluteUrl(url: string): string {
  return new URL(url, "https://www.gainmaps.com").href;
}

export function withUnsplashReferral(url: string): string {
  const join = url.includes("?") ? "&" : "?";
  return `${url}${join}utm_source=gainmaps&utm_medium=referral`;
}
