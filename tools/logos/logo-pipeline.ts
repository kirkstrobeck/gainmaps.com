// Gainmaps by Kirk Strobeck – https://gainmaps.com

/**
 * Low-level shared primitives for the logo pipeline: fetch and rasterize.
 *
 * `tools/logos/build-logos.ts` (full-tree rebuild) and
 * `tools/logos/backfill-logo-assets.ts` (targeted per-slug backfill) both
 * need this path — resolution lives alongside it in ./logo-resolve.ts, and
 * SVG post-processing in ./logo-svg-normalize.ts.
 */
import sharp from "sharp";
import { MAX_RETRIES, RETRY_STATUSES, retryDelay, sleep } from "../shared/async.ts";
import { svgSourceProblem } from "./svg-source.ts";

export { chunk, errorMessage, mapChunked, retryDelay, sleep, MAX_RETRIES, RETRY_STATUSES } from "../shared/async.ts";

/** Wikimedia asks automated clients to identify themselves with a contact URL. */
export const USER_AGENT = "gainmaps-logos/1.0 (https://gainmaps.com)";
export const CANVAS = 1024;
/**
 * The mark fills the canvas. Breathing room is the tile's job in CSS, and the
 * display mask is the same SVG contain-fitted to the same square — an inset
 * baked in here would land the mask a few percent off the ink it must cover.
 */
export const LOGO_BOX = CANVAS;
export const BOOST = 1.0;
export const MAX_SVG_BYTES = 3 * 1024 * 1024;
export const FETCH_CONCURRENCY = 4;

export type DownloadedSvg = {
  readonly bytes: Buffer;
  readonly status: number;
  readonly contentType: string;
  readonly url: string;
};

/**
 * librsvg renders at 72 dpi against the SVG's intrinsic size, so a 24px icon
 * would come out 24px. Scale the density instead of upscaling the bitmap.
 */
export async function rasterizeUnchecked(svg: Buffer): Promise<Uint8Array> {
  const probe = await sharp(svg).metadata();
  const longest = Math.max(probe.width ?? LOGO_BOX, probe.height ?? LOGO_BOX);
  const density = Math.min(2400, Math.max(72, Math.round((72 * LOGO_BOX) / Math.max(longest, 1))));

  const logo = await sharp(svg, { density })
    .resize({ width: LOGO_BOX, height: LOGO_BOX, fit: "inside", withoutEnlargement: false })
    .png()
    .toBuffer();

  const { data } = await sharp({
    create: { width: CANVAS, height: CANVAS, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: logo, gravity: "centre" }])
    .raw()
    .toBuffer({ resolveWithObject: true });

  return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
}

export async function rasterize(svg: Buffer): Promise<Uint8Array> {
  const pixels = await rasterizeUnchecked(svg);
  const inkPixels = countInkPixels(pixels);
  if (inkPixels / (pixels.length / 4) < 0.002) {
    throw new Error(`rendered blank (${inkPixels} ink pixels at ${CANVAS}px)`);
  }
  return pixels;
}

function countInkPixels(pixels: Uint8Array): number {
  let inkPixels = 0;
  for (let offset = 3; offset < pixels.length; offset += 4) {
    if (pixels[offset]! > 8) inkPixels += 1;
  }
  return inkPixels;
}

/**
 * librsvg can silently render nothing; a logo that leaves no ink is a failure.
 * Ink is anything not transparent — a white wordmark on a transparent canvas is
 * a logo, not a blank, so colour tells us nothing here and alpha tells us all.
 */
export function inkCoverage(pixels: Uint8Array): number {
  return countInkPixels(pixels) / (pixels.length / 4);
}

export async function downloadSvgDetailed(url: string, attempt = 0): Promise<DownloadedSvg> {
  const response = await fetch(url, { headers: { "User-Agent": USER_AGENT, Accept: "image/svg+xml,*/*" } });
  if (RETRY_STATUSES.has(response.status) && attempt < MAX_RETRIES) {
    await sleep(retryDelay(response, attempt));
    return downloadSvgDetailed(url, attempt + 1);
  }
  const contentType = response.headers.get("content-type") ?? "unknown";
  const bytes = Buffer.from(await response.arrayBuffer());
  const detail = `content-type=${contentType}; bytes=${bytes.byteLength}; url=${response.url || url}`;
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}; ${detail}`);
  }
  if (bytes.byteLength > MAX_SVG_BYTES) throw new Error(`SVG too large; ${detail}`);
  const problem = svgSourceProblem(bytes);
  if (problem) throw new Error(`${problem}; ${detail}`);
  return { bytes, status: response.status, contentType, url: response.url || url };
}

export async function downloadSvg(url: string): Promise<Buffer> {
  return (await downloadSvgDetailed(url)).bytes;
}
