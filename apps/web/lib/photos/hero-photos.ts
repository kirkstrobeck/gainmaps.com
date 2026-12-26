/**
 * The photos the home page hero can show. Each is landscape (1.3 to 1.6) and at
 * least HERO_PHOTO_WIDTH wide, so the hero stays sharp on 2x screens, and has a
 * clearly visible gain map effect. Only these get hero width files.
 */
import { PHOTOS, type Photo } from "./catalog-data";
import { HERO_PHOTO_WIDTH, photoWidths, type EncodedWidth } from "./widths";

export const HERO_PHOTO_SLUGS: readonly string[] = [
  "zebras-in-a-golden-sunlit-grassy-field",
  "red-tent-on-grass-field-beside-ice-capped-mountain-nature-photo",
  "black-and-white-mountains-under-white-sky-during-daytime",
  "an-aerial-view-of-a-snow-covered-mountain",
  "photo-of-sea-wave-crashing-shore",
  "aerial-photo-body-of-water",
  "mountains-covered-with-snow",
  "snow-covered-mountain-during-daytime",
  "a-red-train-traveling-through-a-snow-covered-mountain",
  "a-mountain-covered-in-snow",
  "the-sun-is-shining-through-the-clouds-over-the-trees",
  "a-white-sand-dune-under-a-blue-sky",
  "gray-desert",
  "sand-dunes-stretch-into-the-distance-under-a-pale-sky",
  "two-icebergs-under-cloudy-sky-at-daytime",
  "body-of-water-during-daytime",
  "body-of-water",
  "a-sandy-beach-with-waves-coming-in-to-shore",
  "brown-and-white-mountain-under-white-clouds-during-daytime",
  "a-snowboarder-is-standing-on-the-top-of-a-mountain",
  "brown-desert",
  "white-and-brown-mountains-beside-body-of-water",
  "a-man-in-a-white-space-suit-holding-a-red-substance",
  "blue-hot-air-balloon-on-sky",
];

const SLUGS = new Set(HERO_PHOTO_SLUGS);

export const HERO_PHOTOS: readonly Photo[] = PHOTOS.filter((photo) => SLUGS.has(photo.slug));

/** Every width that has files on disk for this photo. */
export function encodedWidths(photo: Photo): readonly EncodedWidth[] {
  const widths = photoWidths(photo.width);
  if (!SLUGS.has(photo.slug) || photo.width < HERO_PHOTO_WIDTH) return widths;
  return [...widths, HERO_PHOTO_WIDTH];
}
