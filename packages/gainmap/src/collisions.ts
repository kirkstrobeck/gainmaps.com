import type { OutputPlan } from "#src/output-path.js";

/** Refuse plans where one output would silently replace another file in the same run. */
export function assertNoCollisions(
  plans: readonly OutputPlan[],
  force: boolean,
  platform: NodeJS.Platform = process.platform,
): void {
  // macOS and Windows volumes are usually case-insensitive.
  const fold = (path: string): string => (platform === "linux" ? path : path.toLowerCase());
  const inputs = new Set(plans.map((plan) => fold(plan.input)));
  const writers = new Map<string, string>();
  plans.forEach((plan) => {
    if (plan.output == null) return;
    const key = fold(plan.output);
    const earlier = writers.get(key);
    if (earlier != null) {
      throw collision(earlier + " and " + plan.input + " would both write " + plan.output);
    }
    writers.set(key, plan.input);
    if (force && key !== fold(plan.input) && inputs.has(key)) {
      throw collision("converting " + plan.input + " would overwrite the input " + plan.output);
    }
  });
}

function collision(detail: string): Error {
  return Object.assign(new Error("output collision: " + detail), { code: "COLLISION" });
}
