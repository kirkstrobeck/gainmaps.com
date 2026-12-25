import { spawn } from "node:child_process";
import { realpathSync } from "node:fs";

import { detectInstall, REPO_URL, type InstallMethod } from "#src/install-method.js";

export type RunCommandFn = (cmd: string, args: readonly string[]) => Promise<number>;

export type SelfUpdateDeps = {
  readonly execPath?: string;
  readonly env?: NodeJS.ProcessEnv;
  readonly runCommand?: RunCommandFn;
  readonly hasDockerEnvFile?: boolean;
  readonly write?: (message: string) => void;
  /** Report success so the caller's user knows to run the command again. */
  readonly announce?: boolean;
};

// Download first: piping curl into sh reports success when the download fails.
export const CURL_UPDATE =
  'f="$(mktemp)" && trap \'rm -f "$f"\' EXIT && curl -fsSL https://gainmaps.com/install.sh -o "$f" && sh "$f"';

export function spawnExitCode(code: number | null): number {
  if (code == null) return 1;
  return code;
}

export function runProcess(cmd: string, args: readonly string[]): Promise<number> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, [...args], { stdio: "inherit" });
    child.on("error", reject);
    child.on("close", (code) => resolve(spawnExitCode(code)));
  });
}

export async function selfUpdate(deps: SelfUpdateDeps = {}): Promise<number> {
  const write = deps.write ?? writeStderr;
  const execPath = resolvedPath(deps.execPath ?? (process.argv[1] ?? ""));
  const env = deps.env ?? process.env;
  const method = detectInstall(execPath, env, { hasDockerEnvFile: deps.hasDockerEnvFile });
  if (method === "docker") {
    write("This Docker image cannot self-update. Rebuild:");
    write("docker build -t gainmap packages/gainmap");
    write("docker run --rm -v " + String.fromCharCode(34, 36) + "PWD:/work" + String.fromCharCode(34) + " gainmap --help");
    return 0;
  }
  if (method === "dev") {
    write("Updating from source:");
    write("git pull && pnpm install && pnpm --filter gainmap build");
    write(REPO_URL);
    return 0;
  }
  try {
    const code = await upgrade(method, deps.runCommand ?? runProcess);
    if (code !== 0) write("error: update failed (exit " + code + ")");
    if (code === 0 && deps.announce) write("Updated. Re-run your command.");
    return code;
  } catch (error) {
    write("error: " + (error instanceof Error ? error.message : String(error)));
    return 1;
  }
}

function upgrade(method: InstallMethod, run: RunCommandFn): Promise<number> {
  if (method === "brew") return run("brew", ["upgrade", "gainmap"]);
  if (method === "curl") return run("sh", ["-c", CURL_UPDATE]);
  return run("npm", ["install", "-g", "gainmap@latest"]);
}

function resolvedPath(path: string): string {
  try {
    return realpathSync(path);
  } catch {
    return path;
  }
}

function writeStderr(message: string): void {
  process.stderr.write(message + String.fromCharCode(10));
}
