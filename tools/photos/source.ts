// Gainmaps by Kirk Strobeck – https://gainmaps.com

/** Fetch an Unsplash original and decode it to RGBA for the encoder. */
import sharp from "sharp";

import type { Photo } from "../../apps/web/lib/photos/catalog.ts";
import { MAX_RETRIES, RETRY_STATUSES, retryDelay, sleep } from "../shared/async.ts";

const USER_AGENT = "gainmaps-photos/1.0 (https://gainmaps.com)";

export type Raster = { readonly pixels: Uint8Array; readonly width: number; readonly height: number };

export async function downloadUnsplash(photo: Photo, maxWidth: number, attempt = 0): Promise<Buffer> {
  const url = `https://images.unsplash.com/${photo.unsplashPhotoId}?fm=jpg&fit=max&w=${maxWidth}&q=90`;
  const response = await fetch(url, { headers: { "User-Agent": USER_AGENT, Accept: "image/jpeg" } });
  if (RETRY_STATUSES.has(response.status) && attempt < MAX_RETRIES) {
    await sleep(retryDelay(response, attempt));
    return downloadUnsplash(photo, maxWidth, attempt + 1);
  }
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

export async function rasterize(jpeg: Buffer, maxWidth: number): Promise<Raster> {
  const { data, info } = await sharp(jpeg)
    .rotate()
    .resize({ width: maxWidth, withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  if (info.channels !== 4) throw new Error(`expected RGBA, got ${info.channels} channels`);
  return {
    pixels: new Uint8Array(data.buffer, data.byteOffset, data.byteLength),
    width: info.width,
    height: info.height,
  };
}
