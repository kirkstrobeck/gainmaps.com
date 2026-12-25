import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, readdir, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it, vi } from "vitest";

import { parseArgs, flagBool } from "#src/args.js";
import { run } from "#src/cli.js";
import { matchesExclude } from "#src/walk.js";
import { capture, jpeg, logs, png } from "./support.js";

afterEach(() => {
  vi.restoreAllMocks();
});

const fresh = () => mkdtemp(join(tmpdir(), "gainmap-reg-"));

describe("boolean flags with a value", () => {
  it("keeps the original when --dry-run=true is combined with -i", async () => {
    capture();
    const input = await jpeg(await fresh(), "photo.jpg");
    const before = await readFile(input);
    assert.equal(await run(["-i", input, "--dry-run=true"]), 0);
    assert.deepEqual(await readFile(input), before);
  });

  it("accepts true/false/1/0 and rejects anything else", () => {
    assert.equal(flagBool(parseArgs(["-n=1"]).flags, "dry-run"), true);
    assert.equal(flagBool(parseArgs(["--force=false"]).flags, "force"), false);
    assert.equal(flagBool(parseArgs(["--force=0"]).flags, "force"), false);
    assert.throws(() => parseArgs(["--dry-run=yes"]), /must be true or false/);
  });
});

describe("exclude globs", () => {
  it("matches a leading **/ against zero directories", () => {
    assert.equal(matchesExclude("raw/a.jpg", ["**/raw/**"]), true);
    assert.equal(matchesExclude("a/b/raw/c/d.jpg", ["**/raw/**"]), true);
    assert.equal(matchesExclude("straw/a.jpg", ["**/raw/**"]), false);
    assert.equal(matchesExclude("a.tmp.jpg", ["**.tmp.jpg"]), true);
  });
});

describe("named symlinks", () => {
  it("converts a symlink given on the command line, beside the link", async () => {
    capture();
    const dir = await fresh();
    await mkdir(join(dir, "real"));
    await symlink(await jpeg(join(dir, "real"), "a.jpg"), join(dir, "link.jpg"));
    await symlink(join(dir, "real"), join(dir, "linked-dir"));
    assert.equal(await run([join(dir, "link.jpg")]), 0);
    assert.ok((await readdir(dir)).includes("link-gain.jpg"));
    assert.equal(await run([join(dir, "linked-dir")]), 0);
    assert.ok((await readdir(join(dir, "real"))).includes("a-gain.jpg"));
  });

  it("reports a broken symlink as missing", async () => {
    capture();
    const dir = await fresh();
    await symlink(join(dir, "gone.jpg"), join(dir, "broken.jpg"));
    assert.equal(await run([join(dir, "broken.jpg")]), 2);
    assert.ok(logs.stderr.includes("ENOENT"));
  });
});

describe("errors name the file", () => {
  it("reports failures under --quiet --continue", async () => {
    capture();
    const dir = await fresh();
    await writeFile(join(dir, "bad.jpg"), "junk");
    await png(dir, "good.png");
    assert.equal(await run([dir, "--continue", "--quiet"]), 1);
    assert.match(logs.stderr, /error: .*bad\.jpg: /);
    assert.ok(!logs.stderr.includes("->"));
  });

  it("names the file and keeps exit 2 unrecognized, 1 corrupt", async () => {
    capture();
    const dir = await fresh();
    await writeFile(join(dir, "requires.heic"), "junk");
    assert.equal(await run([join(dir, "requires.heic")]), 2);
    assert.match(logs.stderr, /requires\.heic: Unsupported image type: not a readable HEIC/);
    const whole = await readFile(await jpeg(dir, "whole.jpg"));
    await writeFile(join(dir, "must be.jpg"), whole.subarray(0, 200));
    assert.equal(await run([join(dir, "must be.jpg"), "-f"]), 1);
    assert.match(logs.stderr, /must be\.jpg: /);
  });

  it("calls a piped input stdin", async () => {
    capture();
    Object.defineProperty(process, "stdin", { value: (async function* () { yield Buffer.from("junk"); })(), configurable: true });
    assert.equal(await run(["-", "--stdout"]), 2);
    assert.match(logs.stderr, /error: stdin: /);
  });
});
