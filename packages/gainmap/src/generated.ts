import type { Dirent } from "node:fs";
import { resolve } from "node:path";

import { DEFAULT_EXTENSIONS } from "#src/decode.js";
import { defaultOutputPath } from "#src/output-path.js";

/** Paths in one directory that an earlier run wrote from a sibling source. */
export function generatedPaths(dir: string, entries: readonly Dirent[], suffix: string | undefined): ReadonlySet<string> {
  if (suffix == null || suffix === "") return new Set();
  const images = entries.filter((entry) => entry.isFile() && isImage(entry.name));
  return new Set(images.map((entry) => defaultOutputPath(resolve(dir, entry.name), suffix)));
}

function isImage(name: string): boolean {
  const ext = name.slice(name.lastIndexOf(".") + 1).toLowerCase();
  return (DEFAULT_EXTENSIONS as readonly string[]).includes(ext);
}
