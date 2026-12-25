import { stat } from "node:fs/promises";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";

export type InputBase = { readonly base: string; readonly directory: boolean };

/** The directory each command-line input contributes to a mirrored output tree. */
export async function inputBases(inputs: readonly string[], cwd: string): Promise<readonly InputBase[]> {
  return Promise.all(inputs.map(async (input) => {
    const path = resolve(cwd, input);
    const directory = await isDirectoryPath(path);
    return { base: directory ? path : dirname(path), directory };
  }));
}

/** Root that recursive -o mirrors from. No input ever sits above it. */
export function mirrorRoot(bases: readonly InputBase[], cwd: string): string {
  const paths = bases.map((item) => item.base);
  if (paths.length === 1) return paths[0]!;
  if (paths.every((path) => contains(cwd, path))) return cwd;
  return paths.reduce(commonAncestor);
}

function contains(root: string, path: string): boolean {
  const rel = relative(root, path);
  return rel !== ".." && !rel.startsWith(".." + sep) && !isAbsolute(rel);
}

function commonAncestor(root: string, path: string): string {
  if (contains(root, path)) return root;
  return commonAncestor(dirname(root), path);
}

async function isDirectoryPath(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isDirectory();
  } catch {
    return false;
  }
}
