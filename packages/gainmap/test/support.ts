import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { vi } from "vitest";
import sharp from "sharp";

export const logs: { stdout: string; stderr: string } = { stdout: "", stderr: "" };

export function capture() {
  logs.stdout = "";
  logs.stderr = "";
  vi.spyOn(process.stdout, "write").mockImplementation((chunk) => {
    logs.stdout += String(chunk);
    return true;
  });
  vi.spyOn(process.stderr, "write").mockImplementation((chunk) => {
    logs.stderr += String(chunk);
    return true;
  });
}

export async function png(dir: string, name: string) {
  const path = join(dir, name);
  await writeFile(path, await sharp({ create: { width: 2, height: 2, channels: 3, background: "red" } }).png().toBuffer());
  return path;
}

export async function jpeg(dir: string, name: string) {
  const path = join(dir, name);
  await writeFile(path, await sharp({ create: { width: 2, height: 2, channels: 3, background: "red" } }).jpeg().toBuffer());
  return path;
}
