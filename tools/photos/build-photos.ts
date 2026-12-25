#!/usr/bin/env npx tsx
// Gainmaps by Kirk Strobeck – https://gainmaps.com

/**
 * Build Ultra HDR gain map JPEGs and matching SDR siblings for /photos.
 *
 * For every entry in the photo catalog: skip it if every expected file exists,
 * else download the Unsplash original, decode it, and write gainmap-<w>.jpg and
 * standard-<w>.jpg into apps/web/public/photos/<slug>/ for each width in
 * apps/web/lib/photos/widths.ts. Build packages/gainmap first.
 *
 *   npx tsx tools/photos/build-photos.ts [--force] [--limit=12]
 */
import { stat } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { PHOTOS, type Photo } from "../../apps/web/lib/photos/catalog.ts";
import { photoWidths, type PhotoWidth } from "../../apps/web/lib/photos/widths.ts";
import { errorMessage, mapChunked } from "../shared/async.ts";
import { encodeVariants } from "./encode-variants.ts";
import { downloadUnsplash, rasterize } from "./source.ts";

const here = dirname(fileURLToPath(import.meta.url));
const publicRoot = join(resolve(here, "../.."), "apps/web/public/photos");
const BOOST = 1.0;
const CONCURRENCY = 2;

type Outcome = { readonly slug: string; readonly status: "ok" | "skip" | "fail"; readonly note: string };

async function exists(path: string): Promise<boolean> {
  const info = await stat(path).catch(() => undefined);
  return Boolean(info && info.isFile() && info.size > 1024);
}

async function allVariantsExist(directory: string, widths: readonly PhotoWidth[]): Promise<boolean> {
  const names = widths.flatMap((w) => [`gainmap-${w}.jpg`, `standard-${w}.jpg`]);
  const checks = await Promise.all(names.map((name) => exists(join(directory, name))));
  return checks.every(Boolean);
}

async function encodePhoto(photo: Photo, widths: readonly PhotoWidth[]): Promise<string> {
  const maxWidth = Math.max(...widths);
  const raster = await rasterize(await downloadUnsplash(photo, maxWidth), maxWidth);
  await encodeVariants(raster.pixels, raster.width, raster.height, widths, join(publicRoot, photo.slug), BOOST);
  return `${raster.width}×${raster.height} → ${widths.join("/")}w`;
}

async function buildOne(photo: Photo, force: boolean): Promise<Outcome> {
  const widths = photoWidths(photo.width);
  if (!force && (await allVariantsExist(join(publicRoot, photo.slug), widths))) {
    return { slug: photo.slug, status: "skip", note: "already on disk" };
  }
  const outcome = await encodePhoto(photo, widths).then(
    (note): Outcome => ({ slug: photo.slug, status: "ok", note }),
    (error: unknown): Outcome => ({ slug: photo.slug, status: "fail", note: errorMessage(error) }),
  );
  console.log(`  ${outcome.status.padEnd(6)} ${outcome.slug}  ${outcome.note}`);
  return outcome;
}

function parseLimit(argv: readonly string[]): number {
  const value = Number(argv.find((arg) => arg.startsWith("--limit="))?.slice("--limit=".length));
  if (!Number.isFinite(value) || value < 1) return PHOTOS.length;
  return Math.min(Math.floor(value), PHOTOS.length);
}

const force = process.argv.includes("--force");
const selected = PHOTOS.slice(0, parseLimit(process.argv));
console.log(`photos: ${selected.length}/${PHOTOS.length}  boost=${BOOST}  force=${force}`);
const built = await mapChunked(selected, CONCURRENCY, (photo) => buildOne(photo, force));
const count = (status: Outcome["status"]) => built.filter((outcome) => outcome.status === status).length;
console.log(`\ngenerated ${count("ok")}, skipped ${count("skip")}, failed ${count("fail")}`);
if (count("fail") > 0) process.exitCode = 1;
