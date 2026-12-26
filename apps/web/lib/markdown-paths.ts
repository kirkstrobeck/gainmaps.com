/** Pages with a markdown version. Import-free so `next.config.ts` can load it. */
export const MARKDOWN_PATHS = new Set<string>(["/", "/developers", "/docs", "/photos", "/logos", "/about", "/contact", "/privacy"]);

/**
 * `Vary` for the HTML version of those pages. Set in `next.config.ts` because Next's
 * app renderer overwrites what middleware puts there, so the router's own tokens
 * have to be repeated alongside `Accept`.
 */
export const HTML_VARY = "rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch, Accept";
