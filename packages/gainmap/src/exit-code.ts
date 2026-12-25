import { formatError } from "#src/convert-errors.js";

export function exitCodeFor(error: unknown): number {
  if (typeof error === "object" && error != null && "code" in error) {
    const code = (error as { code?: string }).code;
    if (code === "CONVERT") return 1;
    if (code === "COLLISION") return 2;
    if (code === "EMPTY" || code === "UNSUPPORTED" || code === "ENOENT") return 2;
  }
  const message = formatError(error);
  if (message.startsWith("missing") || message.includes("requires") || message.includes("must be")) return 2;
  if (message.includes("no matching") || message.toLowerCase().includes("unsupported")) return 2;
  return 1;
}
