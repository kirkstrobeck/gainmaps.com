// Gainmaps by Kirk Strobeck – https://gainmaps.com

/**
 * Check every catalog file: width matches its name, gainmap-*.jpg carries a
 * gain map and standard-*.jpg is a plain SDR JPEG.
 */
import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

import { PHOTOS } from "../../apps/web/lib/photos/catalog-data.ts";
import { encodedWidths } from "../../apps/web/lib/photos/hero-photos.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../apps/web/public/photos");

async function problems(slug: string, variant: "standard" | "gainmap", width: number): Promise<string[]> {
  const name = `${slug}/${variant}-${width}.jpg`;
  const bytes = await readFile(join(root, name)).catch(() => undefined);
  if (!bytes) return [`${name}: missing`];
  const meta = await sharp(bytes).metadata();
  const hasGainMap = bytes.includes("hdrgm:") || bytes.includes("urn:iso:std:iso:ts:21496");
  const secondImage = bytes.indexOf(Buffer.from([0xff, 0xd8, 0xff]), 3) !== -1;
  return [
    meta.width === width ? "" : `${name}: is ${meta.width}px wide`,
    variant === "gainmap" && !(hasGainMap && secondImage) ? `${name}: no gain map` : "",
    variant === "standard" && (hasGainMap || secondImage) ? `${name}: not plain SDR` : "",
  ].filter(Boolean);
}

const limit = Number(process.argv[2] ?? PHOTOS.length);
const checks = PHOTOS.slice(0, limit).flatMap((photo) =>
  encodedWidths(photo).flatMap((w) => [problems(photo.slug, "standard", w), problems(photo.slug, "gainmap", w)]),
);
const found = (await Promise.all(checks)).flat();
found.forEach((line) => console.log(line));
console.log(`checked ${checks.length} files, ${found.length} problems`);
if (found.length > 0) process.exitCode = 1;
