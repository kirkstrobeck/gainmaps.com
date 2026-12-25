import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it, vi } from "vitest";

import { run } from "#src/cli.js";
import { capture, jpeg, logs, png } from "./support.js";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("cli overwrite rules", () => {
  it("overwrites a jpeg in place and rejects png, -o, stdout, no-clobber, and stdin", async () => {
    capture();
    const dir = await mkdtemp(join(tmpdir(), "gainmap-ip-"));
    const input = await jpeg(dir, "photo.jpg");
    const before = await readFile(input);
    assert.equal(await run(["-i", input]), 0);
    const after = await readFile(input);
    assert.notDeepEqual(after, before);
    assert.equal(after[0], 0xff);
    await assert.rejects(readFile(join(dir, "photo-gain.jpg")));
    const pngInput = await png(dir, "photo.png");
    assert.equal(await run(["--in-place", pngInput]), 2);
    assert.ok(logs.stderr.includes("requires"));
    assert.equal(await run(["-i", input, "-o", join(dir, "x.jpg")]), 2);
    assert.ok(logs.stderr.includes("must be"));
    assert.equal(await run(["-i", input, "--stdout"]), 2);
    assert.equal(await run(["-i", input, "--no-clobber"]), 2);
    assert.equal(await run(["-i", "--stdin"]), 2);
  });

  it("overwrites each jpeg recursively in place", async () => {
    capture();
    const dir = await mkdtemp(join(tmpdir(), "gainmap-rip-"));
    const nested = join(dir, "nested");
    await mkdir(nested);
    const a = await jpeg(dir, "a.jpg");
    const b = await jpeg(nested, "b.jpg");
    const beforeA = await readFile(a);
    const beforeB = await readFile(b);
    assert.equal(await run(["-R", "-i", dir]), 0);
    assert.notDeepEqual(await readFile(a), beforeA);
    assert.notDeepEqual(await readFile(b), beforeB);
    await assert.rejects(readFile(join(dir, "a-gain.jpg")));
    await assert.rejects(readFile(join(nested, "b-gain.jpg")));
  });

  it("overwrites an existing sibling copy with -f", async () => {
    capture();
    const dir = await mkdtemp(join(tmpdir(), "gainmap-force-"));
    const input = await jpeg(dir, "photo.jpg");
    assert.equal(await run([input]), 0);
    assert.equal(await run([input]), 0);
    assert.ok(logs.stderr.includes("skip"));
    assert.equal(await run([input, "-f"]), 0);
    assert.ok(logs.stderr.includes("photo-gain.jpg"));
  });

  it("rejects multi-file non-recursive -o that is a file", async () => {
    capture();
    const dir = await mkdtemp(join(tmpdir(), "gainmap-multi-"));
    const a = await jpeg(dir, "a.jpg");
    const b = await jpeg(dir, "b.jpg");
    assert.equal(await run([a, b, "-o", join(dir, "out.jpg")]), 2);
    assert.ok(logs.stderr.includes("must be"));
  });

  it("treats recursive -o missing non-jpeg path as a directory", async () => {
    capture();
    const dir = await mkdtemp(join(tmpdir(), "gainmap-missdir-"));
    const nested = join(dir, "nested");
    await mkdir(nested);
    await jpeg(dir, "a.jpg");
    await jpeg(nested, "b.jpg");
    const out = join(dir, "new-out");
    assert.equal(await run(["-R", dir, "-o", out, "-n"]), 0);
    assert.ok(logs.stderr.includes("new-out"));
    assert.ok(logs.stderr.includes("nested"));
    assert.equal(await run(["-R", dir, "-o", join(dir, "slash-out") + String.fromCharCode(92), "-n"]), 0);
  });
});
