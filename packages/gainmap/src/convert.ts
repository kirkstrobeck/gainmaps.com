import { convertPlan } from "#src/convert-one.js";
import { fileError, formatError } from "#src/convert-errors.js";
import type { ConvertOptions, ConvertResult, OutputPlan } from "#src/convert-types.js";

export { convertPlan, formatError };
export type { ConvertOptions, ConvertResult };

type Log = (message: string) => void;

export async function convertPlans(
  plans: readonly OutputPlan[],
  options: ConvertOptions,
  stdinBytes?: Uint8Array,
  writeStdout: (bytes: Uint8Array) => void = (bytes) => { process.stdout.write(bytes); },
  log: Log = (message) => { process.stderr.write(message + String.fromCharCode(10)); },
): Promise<{ readonly results: readonly ConvertResult[]; readonly failures: number }> {
  const batches = await mapLimit(plans, options.jobs, (plan, index) => {
    const prefixed: Log = (message) => {
      if (plans.length > 1) return log(progress(index + 1, plans.length, message));
      log(message);
    };
    const info: Log = (message) => {
      if (!options.quiet) prefixed(message);
    };
    return convertOne(plan, options, stdinBytes, writeStdout, info, prefixed);
  });
  return { results: batches.map((item) => item.result), failures: batches.filter((item) => item.failed).length };
}

async function convertOne(
  plan: OutputPlan,
  options: ConvertOptions,
  stdinBytes: Uint8Array | undefined,
  writeStdout: (bytes: Uint8Array) => void,
  info: Log,
  report: Log,
): Promise<{ readonly result: ConvertResult; readonly failed: boolean }> {
  try {
    const result = await convertPlan(plan, options, stdinBytes, writeStdout, info);
    return { result, failed: false };
  } catch (error) {
    const named = fileError(plan.input, error);
    if (!options.continueOnError) throw named;
    // --quiet means errors only, so failures are always reported.
    report("error: " + named.message);
    return {
      result: { input: plan.input, output: plan.output, skipped: true, bytesOut: 0, note: named.message },
      failed: true,
    };
  }
}

function progress(index: number, total: number, message: string): string {
  return index + "/" + total + " " + message;
}

async function mapLimit<T, R>(
  items: readonly T[],
  limit: number,
  fn: (item: T, index: number) => Promise<R>,
): Promise<readonly R[]> {
  if (items.length === 0) return [];
  const concurrency = Math.max(1, limit);
  const batch = items.slice(0, concurrency);
  const rest = items.slice(concurrency);
  const done = await Promise.all(batch.map((item, index) => fn(item, index)));
  const more = await mapLimit(rest, concurrency, (item, index) => fn(item, index + batch.length));
  return [...done, ...more];
}
