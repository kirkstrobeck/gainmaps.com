/**
 * Srcsets for the home page hero. The preload links, the hero images and the
 * rotation preload must all use these: any difference downloads a photo twice.
 */
import { photoUrl, type Photo } from "./catalog";
import { encodedWidths } from "./hero-photos";

function heroSrcset(photo: Photo, variant: "standard" | "gainmap"): string {
  return encodedWidths(photo).map((w) => `${photoUrl(photo, variant, w)} ${w}w`).join(", ");
}

export function heroStandardSrcset(photo: Photo): string {
  return heroSrcset(photo, "standard");
}

export function heroGainmapSrcset(photo: Photo): string {
  return heroSrcset(photo, "gainmap");
}
