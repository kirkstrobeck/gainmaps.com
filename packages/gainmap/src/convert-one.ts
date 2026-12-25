import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, extname } from "node:path";

import type { ConvertOptions, ConvertResult, OutputPlan } from "#src/convert-types.js";
import { decodeImage } from "#src/decode.js";
import { encodeRgbaToUltraHdrJpeg } from "#src/encode.js";
import { encodeRgbaToRaster } from "#src/encode-raster.js";
import { assertJpegOutputPath, isJpegTypeFamily, typeFromOutputPath } from "#src/output-path.js";

export async function convertPlan(
  plan: OutputPlan,
  options: ConvertOptions,
  stdinBytes: Uint8Array | undefined,
  writeStdout: (bytes: Uint8Array) => void,
  log: (message: string) => void,
): Promise<ConvertResult> {
  if (plan.output != null && !options.force && !options.dryRun && (await exists(plan.output))) {
    log("skip (exists, pass -f to overwrite) " + plan.input + " -> " + plan.output);
    return { input: plan.input, output: plan.output, skipped: true, bytesOut: 0, note: "exists" };
  }
  if (options.dryRun) {
    const dest = plan.stdout ? "-" : plan.output;
    log(plan.input + " -> " + dest);
    return { input: plan.input, output: plan.output, skipped: false, bytesOut: 0, note: "dry-run" };
  }
  const inputBytes = await inputBytesFor(plan.input, stdinBytes);
  const raster = await decodeImage(inputBytes, plan.input, options.maxSize);
  if (usesGainMapEncoder(plan)) {
    return writeGainMap(plan, options, raster, writeStdout, log);
  }
  return writeRaster(plan, options, raster, log);
}

function usesGainMapEncoder(plan: OutputPlan): boolean {
  if (plan.stdout) return true;
  if (plan.output == null) return true;
  const type = typeFromOutputPath(plan.output);
  if (type == null) return true;
  return isJpegTypeFamily(type);
}

async function writeGainMap(
  plan: OutputPlan,
  options: ConvertOptions,
  raster: { readonly pixels: Uint8Array; readonly width: number; readonly height: number },
  writeStdout: (bytes: Uint8Array) => void,
  log: (message: string) => void,
): Promise<ConvertResult> {
  const encoded = encodeRgbaToUltraHdrJpeg(raster.pixels, raster.width, raster.height, options);
  const outExt = plan.output != null ? extname(plan.output) : "";
  const extLabel = outExt ? outExt.slice(1).toUpperCase() : "";
  const note = extLabel ? encoded.note.replace(/^Gain map JPEG\b/, `Gain map ${extLabel}`) : encoded.note;
  if (plan.stdout) {
    writeStdout(encoded.output);
    return { input: plan.input, output: null, skipped: false, bytesOut: encoded.output.byteLength, note };
  }
  assertJpegOutputPath(plan.output!);
  await mkdir(dirname(plan.output!), { recursive: true });
  await writeFile(plan.output!, encoded.output);
  const inExt = extname(plan.input).toLowerCase();
  const wasConverted = inExt !== ".jpg" && inExt !== ".jpeg";
  if (wasConverted) {
    log(plan.input + " -> " + plan.output + " (gain maps require a JPEG container; output written as .jpg)");
  }
  if (!wasConverted) {
    log(plan.input + " -> " + plan.output);
  }
  return { input: plan.input, output: plan.output, skipped: false, bytesOut: encoded.output.byteLength, note };
}

async function writeRaster(
  plan: OutputPlan,
  options: ConvertOptions,
  raster: { readonly pixels: Uint8Array; readonly width: number; readonly height: number },
  log: (message: string) => void,
): Promise<ConvertResult> {
  const type = typeFromOutputPath(plan.output!)!;
  const encoded = await encodeRgbaToRaster(
    raster.pixels,
    raster.width,
    raster.height,
    type,
    options.quality,
  );
  await mkdir(dirname(plan.output!), { recursive: true });
  await writeFile(plan.output!, encoded.output);
  log(plan.input + " -> " + plan.output);
  return {
    input: plan.input,
    output: plan.output,
    skipped: false,
    bytesOut: encoded.output.byteLength,
    note: encoded.note,
  };
}

async function exists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

async function inputBytesFor(input: string, stdinBytes: Uint8Array | undefined): Promise<Uint8Array> {
  if (input !== "-") return new Uint8Array(await readFile(input));
  if (stdinBytes == null) throw new Error("stdin is empty");
  return stdinBytes;
}
