import assert from "node:assert/strict";
import { createServer } from "node:net";
import { mkdtemp, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "vitest";
import sharp from "sharp";

import { collectInputs, matchesExclude } from "#src/walk.js";

describe("coverage leftovers: walk", () => {
  it("covers walk exclude-of-input, symlink input, fifo skip, and glob specials", async () => {
    const dir = await mkdtemp(join(tmpdir(), "gainmap-cov-"));
    const png = await sharp({ create: { width: 1, height: 1, channels: 3, background: "red" } }).png().toBuffer();
    const file = join(dir, "keep.png");
    await writeFile(file, png);
    await symlink(file, join(dir, "as-input.png"));
    const linked = await collectInputs([join(dir, "as-input.png")], { recursive: false, extensions: ["png"], exclude: [] });
    assert.deepEqual(linked, [join(dir, "as-input.png")]);
    const excluded = await collectInputs([file], { recursive: false, extensions: ["png"], exclude: ["**/keep.png"] });
    assert.equal(excluded.length, 0);
    const globbed = await collectInputs([dir], { recursive: true, extensions: ["png"], exclude: ["**/keep.png"] });
    assert.equal(globbed.length, 0);
    assert.equal(matchesExclude("foo.bar.png", ["foo.bar.png"]), true);
    assert.equal(matchesExclude("fooXbar.png", ["foo.bar.png"]), false);
    assert.equal(matchesExclude("file(1).png", ["file(1).png"]), true);
    assert.equal(matchesExclude("shots" + String.fromCharCode(92) + "raw" + String.fromCharCode(92) + "a.jpg", ["**/raw/**"]), true);
    const sock = join(dir, "pipe.sock");
    const server = createServer();
    await new Promise((resolve, reject) => {
      server.on("error", reject);
      server.listen(sock, () => resolve(undefined));
    });
    const sockAsInput = await collectInputs([sock], { recursive: false, extensions: ["png"], exclude: [] });
    assert.equal(sockAsInput.length, 0);
    const withSock = await collectInputs([dir], { recursive: false, extensions: ["png"], exclude: [] });
    assert.ok(withSock.every((path) => !path.endsWith("pipe.sock")));
    await new Promise((resolve) => server.close(() => resolve(undefined)));
    const asDot = await collectInputs(["."], { recursive: false, extensions: ["nope"], exclude: [] }, dir);
    assert.equal(asDot.length, 0);
  });
});
