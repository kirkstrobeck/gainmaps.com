/**
 * The only list of photo widths. The build script encodes these, and every
 * srcset (server and client) names them. The home page hero adds one wider
 * file, HERO_PHOTO_WIDTH, for the photos listed in ./hero-photos.ts.
 */
export const PHOTO_SRC_WIDTHS = [400, 800, 1280] as const;

export type PhotoWidth = (typeof PHOTO_SRC_WIDTHS)[number];

/** Hero only. Kept out of PHOTO_SRC_WIDTHS, which the gallery counts and slices. */
export const HERO_PHOTO_WIDTH = 1920;

export type EncodedWidth = PhotoWidth | typeof HERO_PHOTO_WIDTH;

/** Widths that exist for a photo of the given intrinsic width: never upscaled. */
export function photoWidths(intrinsicWidth: number): readonly PhotoWidth[] {
  return PHOTO_SRC_WIDTHS.filter((width) => width <= intrinsicWidth);
}
