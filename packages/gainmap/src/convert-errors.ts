import { exitCodeFor } from "#src/exit-code.js";

export function formatError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

/** Name the failing input, and fix the exit code before the path joins the message. */
export function fileError(input: string, error: unknown): Error {
  const name = input === "-" ? "stdin" : input;
  const code = exitCodeFor(error) === 2 ? "UNSUPPORTED" : "CONVERT";
  return Object.assign(new Error(name + ": " + formatError(error)), { code });
}
