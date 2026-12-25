import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { chmod, mkdtemp, mkdir, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { describe, it } from "vitest";

import { detectInstall, selfUpdate } from "#src/update.js";
import { CURL_UPDATE } from "#src/self-update.js";

const exec = promisify(execFile);
const host = { hasDockerEnvFile: false };

async function record(deps: Parameters<typeof selfUpdate>[0], exit = 0) {
  const calls: string[] = [];
  const logs: string[] = [];
  const code = await selfUpdate({
    env: {},
    ...host,
    ...deps,
    write: (message) => { logs.push(message); },
    runCommand: async (cmd) => { calls.push(cmd); return exit; },
  });
  return { code, calls, logs };
}

describe("self-update install detection", () => {
  it("follows an npm global bin symlink", async () => {
    const prefix = await mkdtemp(join(tmpdir(), "gainmap-prefix-"));
    const dist = join(prefix, "lib", "node_modules", "gainmap", "dist");
    await mkdir(dist, { recursive: true });
    await mkdir(join(prefix, "bin"));
    await writeFile(join(dist, "cli.js"), "");
    await symlink(join(dist, "cli.js"), join(prefix, "bin", "gainmap"));
    const result = await record({ execPath: join(prefix, "bin", "gainmap") });
    assert.deepEqual(result.calls, ["npm"]);
  });

  it("tells npm under Homebrew from the Homebrew formula", () => {
    const env = { HOMEBREW_PREFIX: "/opt/homebrew" };
    assert.equal(detectInstall("/opt/homebrew/lib/node_modules/gainmap/dist/cli.js", env, host), "npm");
    assert.equal(detectInstall("/opt/homebrew/Cellar/gainmap/1/libexec/lib/node_modules/gainmap/dist/cli.js", env, host), "brew");
    assert.equal(detectInstall("C:\\npm\\node_modules\\gainmap\\dist\\cli.js", {}, host), "npm");
  });
});

describe("self-update reporting", () => {
  const execPath = "/usr/lib/node_modules/gainmap/dist/cli.js";

  it("announces only a successful update", async () => {
    assert.ok((await record({ execPath, announce: true })).logs.includes("Updated. Re-run your command."));
    const failed = await record({ execPath, announce: true }, 7);
    assert.equal(failed.code, 7);
    assert.deepEqual(failed.logs, ["error: update failed (exit 7)"]);
    const source = await record({ execPath: "/repo/dist/cli.js", announce: true });
    assert.ok(!source.logs.join().includes("Updated."));
  });

  it("fails when the installer download fails", async () => {
    const bin = await mkdtemp(join(tmpdir(), "gainmap-curl-"));
    await writeFile(join(bin, "curl"), "#!/bin/sh\nexit 22\n");
    await chmod(join(bin, "curl"), 0o755);
    const env = { PATH: bin + ":/usr/bin:/bin" };
    await assert.rejects(exec("sh", ["-c", CURL_UPDATE], { env }), (error: { code: number }) => error.code === 22);
  });
});
