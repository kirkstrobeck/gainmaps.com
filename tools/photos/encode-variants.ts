// Gainmaps by Kirk Strobeck – https://gainmaps.com

/**
 * Encode Ultra HDR gain map JPEGs and their SDR siblings at the given widths
 * from a single RGBA buffer: gainmap-<w>.jpg and standard-<w>.jpg.
 *
 * Shells out to packages/gainmap/dist/cli.js so the encode and SDR extract paths
 * match what the published CLI delivers to end users.
 */
import { execFile } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { promisify } from "node:util";

import sharp from "sharp";

import type { PhotoWidth } from "../../apps/web/lib/photos/widths.ts";
import { toPlainSdr } from "./plain-sdr.ts";

/** Chosen to keep the committed catalog under 120 MB. */
const QUALITY: Record<PhotoWidth, number> = { 400: 75, 800: 80, 1280: 82 };

const here = dirname(fileURLToPath(import.meta.url));
const CLI = resolve(here, "../../packages/gainmap/dist/cli.js");
const run = promisify(execFile);

async function resizeRgba(
  pixels: Uint8Array,
  srcWidth: number,
  srcHeight: number,
  targetWidth: number,
): Promise<{ pixels: Uint8Array; width: number; height: number }> {
  const input = Buffer.from(pixels.buffer, pixels.byteOffset, pixels.byteLength);
  const { data, info } = await sharp(input, {
    raw: { width: srcWidth, height: srcHeight, channels: 4 },
  })
    .resize({ width: targetWidth, fit: "inside", withoutEnlargement: true })
    .raw()
    .toBuffer({ resolveWithObject: true });
  return {
    pixels: new Uint8Array(data.buffer, data.byteOffset, data.byteLength),
    width: info.width,
    height: info.height,
  };
}

async function encodeWidth(
  px: { pixels: Uint8Array; width: number; height: number },
  targetW: PhotoWidth,
  outDir: string,
  tmp: string,
  boost: number,
): Promise<void> {
  const tmpJpeg = join(tmp, `in-${targetW}.jpg`);
  const tmpOut = join(tmp, `gainmap-${targetW}.jpg`);
  const tmpSdr = join(tmp, `standard-${targetW}.jpg`);
  const buf = Buffer.from(px.pixels.buffer, px.pixels.byteOffset, px.pixels.byteLength);
  const jpeg = await sharp(buf, { raw: { width: px.width, height: px.height, channels: 4 } })
    .jpeg({ quality: 100 })
    .toBuffer();
  await writeFile(tmpJpeg, jpeg);

  await run(process.execPath, [
    CLI, tmpJpeg, "-o", tmpOut,
    "--boost", String(boost),
    "--quality", String(QUALITY[targetW]),
    "--matte", "white", "--force", "--no-update-check",
  ]);
  await run(process.execPath, [CLI, "extract-sdr", tmpOut, "-o", tmpSdr, "--force", "--no-update-check"]);

  await copyFile(tmpOut, join(outDir, `gainmap-${targetW}.jpg`));
  await writeFile(join(outDir, `standard-${targetW}.jpg`), toPlainSdr(await readFile(tmpSdr)));
}

/**
 * Write gain map and standard JPEGs at each requested width into outDir.
 *
 * @param pixels  Raw RGBA at srcWidth × srcHeight (from rasterize()).
 * @param widths  Output widths; none may exceed srcWidth.
 * @param boost   HDR boost level — use the same constant as the caller.
 */
export async function encodeVariants(
  pixels: Uint8Array,
  srcWidth: number,
  srcHeight: number,
  widths: readonly PhotoWidth[],
  outDir: string,
  boost: number = 1.0,
): Promise<void> {
  const tooWide = widths.filter((width) => width > srcWidth);
  if (tooWide.length > 0) throw new Error(`source is ${srcWidth}px wide, cannot make ${tooWide.join("/")}w`);

  await mkdir(outDir, { recursive: true });
  const tmp = await mkdtemp(join(tmpdir(), "gainmap-"));
  for (const width of widths) {
    await encodeWidth(await resizeRgba(pixels, srcWidth, srcHeight, width), width, outDir, tmp, boost);
  }
  await rm(tmp, { recursive: true, force: true });
}
