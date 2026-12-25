import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, readdir, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it, vi } from "vitest";

import { run } from "#src/cli.js";
import { assertNoCollisions } from "#src/collisions.js";
import { mirrorRoot } from "#src/mirror-root.js";
import { capture, jpeg, logs, png } from "./support.js";

afterEach(() => {
  vi.restoreAllMocks();
});

const fresh = () => mkdtemp(join(tmpdir(), "gainmap-out-"));

describe("reruns on a folder", () => {
  it("does not convert an earlier output again, unless it is named", async () => {
    capture();
    const dir = await fresh();
    await jpeg(dir, "photo.jpg");
    await png(dir, "shot.png");
    await jpeg(dir, "lone-gain.jpg");
    assert.equal(await run([dir]), 0);
    assert.equal(await run([dir, "-f"]), 0);
    const names = await readdir(dir);
    assert.ok(!names.includes("photo-gain-gain.jpg"));
    assert.ok(!names.includes("shot-gain-gain.jpg"));
    assert.ok(names.includes("lone-gain-gain.jpg"));
    assert.equal(await run([join(dir, "photo-gain.jpg")]), 0);
    assert.ok((await readdir(dir)).includes("photo-gain-gain.jpg"));
    assert.equal(await run([dir, "--suffix", "", "-n"]), 0);
  });
});

describe("output collisions", () => {
  it("refuses two inputs with one output and writes nothing", async () => {
    capture();
    const dir = await fresh();
    await jpeg(dir, "a.jpg");
    await png(dir, "a.png");
    assert.equal(await run([dir]), 2);
    assert.match(logs.stderr, /output collision: .*a-gain\.jpg/);
    assert.equal((await readdir(dir)).length, 2);
  });

  it("refuses -f over another input", async () => {
    capture();
    const dir = await fresh();
    const source = await jpeg(dir, "a.jpg");
    const other = await jpeg(dir, "a-gain.jpg");
    const before = await readFile(other);
    assert.equal(await run([source, other, "-f"]), 2);
    assert.deepEqual(await readFile(other), before);
  });

  it("folds case only where the filesystem usually does", () => {
    const plans = [
      { input: "/a.jpg", output: "/o/A.jpg", stdout: false },
      { input: "/b.jpg", output: "/o/a.jpg", stdout: false },
    ];
    assertNoCollisions(plans, false, "linux");
    assert.throws(() => assertNoCollisions(plans, false, "darwin"), /collision/);
    assertNoCollisions([{ input: "/a.jpg", output: null, stdout: true }], true);
  });
});

describe("directory input with a missing -o directory", () => {
  it("creates the directory for a single image", async () => {
    capture();
    const dir = await fresh();
    await mkdir(join(dir, "in"));
    await jpeg(join(dir, "in"), "one.jpg");
    assert.equal(await run([join(dir, "in"), "-o", join(dir, "made")]), 0);
    assert.ok((await stat(join(dir, "made", "one.jpg"))).isFile());
    assert.equal(await run([join(dir, "in"), "-o", join(dir, "exact.jpg")]), 0);
    assert.ok((await stat(join(dir, "exact.jpg"))).isFile());
  });
});

describe("recursive -o root", () => {
  it("never writes outside -o for a single file input", async () => {
    capture();
    const dir = await fresh();
    const source = await jpeg(dir, "here.jpg");
    const before = await readFile(source);
    assert.equal(await run(["-R", source, "-o", join(dir, "out") + "/", "-f"]), 0);
    assert.deepEqual(await readFile(source), before);
    assert.ok((await stat(join(dir, "out", "here.jpg"))).isFile());
  });

  it("mirrors outside directories from their common ancestor", () => {
    const dirs = (paths: string[]) => paths.map((base) => ({ base, directory: true }));
    assert.equal(mirrorRoot(dirs(["/w/a", "/w/b"]), "/w"), "/w");
    assert.equal(mirrorRoot(dirs(["/x/a", "/x/b/c"]), "/w"), "/x");
    assert.equal(mirrorRoot(dirs(["/x/a", "/x/a/deep"]), "/w"), "/x/a");
  });
});
