import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it, vi } from "vitest";

import { run } from "#src/cli.js";
import { capture, jpeg, logs } from "./support.js";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("cli output paths", () => {
  it("writes a default sibling copy with -gain and leaves the source alone", async () => {
    capture();
    const dir = await mkdtemp(join(tmpdir(), "gainmap-sib-"));
    const input = await jpeg(dir, "photo.jpg");
    const before = await readFile(input);
    assert.equal(await run([input]), 0);
    const dest = join(dir, "photo-gain.jpg");
    assert.equal((await readFile(dest))[0], 0xff);
    assert.deepEqual(await readFile(input), before);
  });

  it("writes recursive sibling copies beside nested sources", async () => {
    capture();
    const dir = await mkdtemp(join(tmpdir(), "gainmap-rsib-"));
    const nested = join(dir, "nested");
    await mkdir(nested);
    await jpeg(dir, "a.jpg");
    const nestedSrc = await jpeg(nested, "b.jpg");
    const srcBytes = await readFile(nestedSrc);
    assert.equal(await run(["-R", dir]), 0);
    assert.equal((await readFile(join(dir, "a-gain.jpg")))[0], 0xff);
    assert.equal((await readFile(join(nested, "b-gain.jpg")))[0], 0xff);
    assert.deepEqual(await readFile(nestedSrc), srcBytes);
  });

  it("writes -o as an exact file for one image", async () => {
    capture();
    const dir = await mkdtemp(join(tmpdir(), "gainmap-ofile-"));
    const input = await jpeg(dir, "photo.jpg");
    const dest = join(dir, "hdr.jpg");
    assert.equal(await run([input, "-o", dest]), 0);
    assert.equal((await readFile(dest))[0], 0xff);
    assert.equal(await run([input, "-o", dest, "-f"]), 0);
  });

  it("rejects recursive -o that is a jpeg path or an existing file", async () => {
    capture();
    const dir = await mkdtemp(join(tmpdir(), "gainmap-odir-"));
    await jpeg(dir, "a.jpg");
    assert.equal(await run(["-R", dir, "-o", join(dir, "hdr.jpg")]), 2);
    assert.ok(logs.stderr.includes("must be"));
    const existing = join(dir, "not-a-dir.bin");
    await writeFile(existing, Buffer.from("x"));
    assert.equal(await run(["-R", dir, "-o", existing]), 2);
    assert.ok(logs.stderr.includes("must be"));
  });

  it("mirrors recursive -o directories without appending -gain", async () => {
    capture();
    const dir = await mkdtemp(join(tmpdir(), "gainmap-mirror-"));
    const nested = join(dir, "nested");
    await mkdir(nested);
    await jpeg(dir, "a.jpg");
    await jpeg(nested, "b.jpg");
    const out = join(dir, "out");
    assert.equal(await run(["-R", dir, "-o", out]), 0);
    assert.equal((await readFile(join(out, "a.jpg")))[0], 0xff);
    assert.equal((await readFile(join(out, "nested", "b.jpg")))[0], 0xff);
    await assert.rejects(readFile(join(out, "a-gain.jpg")));
  });

  it("appends --suffix for sibling copies and for -o directories", async () => {
    capture();
    const dir = await mkdtemp(join(tmpdir(), "gainmap-sfx-"));
    const nested = join(dir, "nested");
    await mkdir(nested);
    const input = await jpeg(dir, "photo.jpg");
    await jpeg(nested, "b.jpg");
    assert.equal(await run([input, "--suffix", "-hdr"]), 0);
    assert.equal((await readFile(join(dir, "photo-hdr.jpg")))[0], 0xff);
    const out = join(dir, "out");
    assert.equal(await run(["-R", dir, "-o", out, "--suffix", "-hdr", "--ext", "jpg"]), 0);
    assert.equal((await readFile(join(out, "photo-hdr.jpg")))[0], 0xff);
    assert.equal((await readFile(join(out, "nested", "b-hdr.jpg")))[0], 0xff);
  });
});
