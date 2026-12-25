import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

import { REPO_URL } from "#src/install-method.js";
import { isNewer, readPackageVersion } from "#src/version.js";

export { detectInstall, REPO_URL } from "#src/install-method.js";
export type { DetectInstallDeps, InstallMethod } from "#src/install-method.js";
export { runProcess, selfUpdate, spawnExitCode } from "#src/self-update.js";
export type { RunCommandFn } from "#src/self-update.js";

export const NPM_LATEST_URL = "https://registry.npmjs.org/gainmap/latest";
export const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

export type UpdateCheckDeps = {
  readonly fetch?: typeof globalThis.fetch;
  readonly now?: () => number;
  readonly cacheDir?: string;
  readonly currentVersion?: string;
};

type CacheEntry = {
  readonly version: string;
  readonly checkedAt: number;
};

export function cacheDirFor(env: NodeJS.ProcessEnv = process.env): string {
  if (env.GAINMAP_CACHE_DIR) return env.GAINMAP_CACHE_DIR;
  if (env.XDG_CACHE_HOME) return join(env.XDG_CACHE_HOME, "gainmap");
  return join(homedir(), ".cache", "gainmap");
}

export function updateNotice(current: string, latest: string): string {
  const nl = String.fromCharCode(10);
  return "gainmap " + current + " " + String.fromCharCode(8594) + " " + latest + " is available." + nl + "Run: gainmap --update" + nl + REPO_URL;
}

export function printUpdateNotice(current: string, latest: string, write = writeStderr): void {
  write(updateNotice(current, latest));
}

function writeStderr(message: string): void {
  process.stderr.write(message + String.fromCharCode(10));
}

export function shouldSkipUpdateCheck(
  env: NodeJS.ProcessEnv,
  flags: { readonly quiet: boolean; readonly offline: boolean; readonly noUpdateCheck: boolean },
): boolean {
  if (flags.quiet) return true;
  if (flags.offline) return true;
  if (flags.noUpdateCheck) return true;
  if (env.GAINMAP_NO_UPDATE_CHECK === "1") return true;
  if (env.GAINMAP_OFFLINE === "1") return true;
  if (env.GAINMAP_REEXEC === "1") return true;
  return false;
}

async function readCache(dir: string): Promise<CacheEntry | null> {
  try {
    const parsed = JSON.parse(await readFile(join(dir, "latest.json"), "utf8")) as CacheEntry;
    if (typeof parsed.version !== "string" || typeof parsed.checkedAt !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

async function writeCache(dir: string, entry: CacheEntry): Promise<void> {
  try {
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, "latest.json"), JSON.stringify(entry));
  } catch {
    return;
  }
}

export async function checkUpdate(deps: UpdateCheckDeps = {}): Promise<string | null> {
  const fetchFn = deps.fetch ?? globalThis.fetch;
  const nowFn = deps.now ?? Date.now;
  const cacheDir = deps.cacheDir ?? cacheDirFor();
  const currentVersion = deps.currentVersion ?? readPackageVersion();
  const now = nowFn();
  const cached = await readCache(cacheDir);
  if (cached != null && now - cached.checkedAt < CACHE_TTL_MS) {
    if (isNewer(cached.version, currentVersion)) return cached.version;
    return null;
  }
  try {
    const response = await fetchFn(NPM_LATEST_URL, { signal: AbortSignal.timeout(1500) });
    if (!response.ok) {
      if (cached != null && isNewer(cached.version, currentVersion)) return cached.version;
      return null;
    }
    const data = (await response.json()) as { version?: string };
    if (typeof data.version !== "string") return null;
    await writeCache(cacheDir, { version: data.version, checkedAt: now });
    if (isNewer(data.version, currentVersion)) return data.version;
    return null;
  } catch {
    if (cached != null && isNewer(cached.version, currentVersion)) return cached.version;
    return null;
  }
}
