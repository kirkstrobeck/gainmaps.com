/**
 * The only list of photo widths. The build script encodes these, and every
 * srcset (server and client) names them.
 */
export const PHOTO_SRC_WIDTHS = [400, 800, 1280] as const;

export type PhotoWidth = (typeof PHOTO_SRC_WIDTHS)[number];

/** Widths that exist for a photo of the given intrinsic width: never upscaled. */
export function photoWidths(intrinsicWidth: number): readonly PhotoWidth[] {
  return PHOTO_SRC_WIDTHS.filter((width) => width <= intrinsicWidth);
}
