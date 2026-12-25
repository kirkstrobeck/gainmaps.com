import assert from "node:assert/strict";
import { mkdtemp, readFile, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it, vi } from "vitest";
import sharp from "sharp";

import { run } from "#src/cli.js";
import { encodeRgbaToUltraHdrJpeg } from "#src/encode.js";
import { stripGainMapMetadata } from "#src/strip-gain-map.js";
import { capture, logs } from "./support.js";

afterEach(() => {
  vi.restoreAllMocks();
});

async function gainMapFile(dir: string): Promise<string> {
  const path = join(dir, "in.jpg");
  const pixels = new Uint8Array(8 * 8 * 4).fill(200);
  await writeFile(path, encodeRgbaToUltraHdrJpeg(pixels, 8, 8).output);
  return path;
}

const fresh = () => mkdtemp(join(tmpdir(), "gainmap-sdr-"));

describe("extract-sdr output", () => {
  it("no longer announces a gain map and keeps the same pixels", async () => {
    capture();
    const dir = await fresh();
    const input = await gainMapFile(dir);
    const out = join(dir, "sdr.jpg");
    assert.equal(await run(["extract-sdr", input, "-o", out]), 0);
    const sdr = await readFile(out);
    const text = sdr.toString("latin1");
    ["hdrgm", "MPF", "urn:iso:std:iso:ts:21496"].forEach((mark) => assert.ok(!text.includes(mark), mark));
    const raw = async (bytes: Buffer) => sharp(bytes).raw().toBuffer();
    assert.deepEqual(await raw(sdr), await raw(await readFile(input)));
  });

  it("drops the ISO 21496-1 block and keeps other segments", () => {
    const segment = (marker: number, body: string) => [0xff, marker, 0, body.length + 2, ...Buffer.from(body, "latin1")];
    const kept = segment(0xe2, "ICC_PROFILE");
    const jpeg = Uint8Array.from([
      0xff, 0xd8,
      ...segment(0xe2, "urn:iso:std:iso:ts:21496:-1"),
      ...segment(0xe1, "Exif"),
      ...kept,
      0xff, 0xd9,
    ]);
    const expected = [0xff, 0xd8, ...segment(0xe1, "Exif"), ...kept, 0xff, 0xd9];
    assert.deepEqual([...stripGainMapMetadata(jpeg)], expected);
  });

  it("honours --dry-run and --quiet", async () => {
    capture();
    const dir = await fresh();
    const input = await gainMapFile(dir);
    const out = join(dir, "sdr.jpg");
    assert.equal(await run(["extract-sdr", input, "-o", out, "-n"]), 0);
    assert.ok(logs.stderr.includes("-> " + out));
    await assert.rejects(stat(out));
    assert.equal(await run(["extract-sdr", input, "--stdout", "-n"]), 0);
    assert.equal(logs.stdout, "");
    logs.stderr = "";
    assert.equal(await run(["extract-sdr", input, "--stdout", "-n", "--quiet"]), 0);
    assert.equal(await run(["extract-sdr", input, "-o", out, "--quiet"]), 0);
    assert.equal(await run(["extract-sdr", input, "-o", out, "--quiet"]), 0);
    assert.equal(logs.stderr, "");
  });
});
