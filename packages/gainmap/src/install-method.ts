import { existsSync } from "node:fs";

export const REPO_URL = "https://github.com/kirkstrobeck/gainmaps";

export type InstallMethod = "docker" | "brew" | "npm" | "curl" | "dev";

export type DetectInstallDeps = {
  readonly hasDockerEnvFile?: boolean;
};

/** Pass a resolved path: an npm or brew bin symlink says nothing about the install. */
export function detectInstall(
  execPath: string,
  env: NodeJS.ProcessEnv,
  deps: DetectInstallDeps = {},
): InstallMethod {
  if (env.GAINMAP_IN_DOCKER === "1") return "docker";
  const dockerEnvFile = deps.hasDockerEnvFile ?? existsSync("/.dockerenv");
  if (dockerEnvFile) return "docker";
  const path = execPath.split(String.fromCharCode(92)).join("/");
  if (path.includes("/Cellar/gainmap")) return "brew";
  if (path.includes(".gainmap")) return "curl";
  const libexec = env.GAINMAP_LIBEXEC;
  if (libexec && path.includes(libexec)) return "curl";
  // Before the Homebrew prefix checks: npm under a Homebrew Node lives inside that prefix.
  if (path.includes("node_modules/gainmap") || path.includes("node_modules/.bin/gainmap")) return "npm";
  if (path.includes("/linuxbrew/")) return "brew";
  const prefix = env.HOMEBREW_PREFIX;
  if (prefix && path.startsWith(prefix) && path.includes("gainmap")) return "brew";
  return "dev";
}
