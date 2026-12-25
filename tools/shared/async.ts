// Gainmaps by Kirk Strobeck – https://gainmaps.com

/** Retry and batching helpers shared by the photo and logo pipelines. */
export const RETRY_STATUSES = new Set([429, 503]);
export const MAX_RETRIES = 5;
export const RETRY_BASE_MS = 2000;

/** Honour Retry-After when the server sends one, exponential backoff otherwise. */
export function retryDelay(response: Response, attempt: number): number {
  const header = Number(response.headers.get("retry-after"));
  if (Number.isFinite(header) && header > 0) return Math.min(header, 60) * 1000;
  return RETRY_BASE_MS * 2 ** attempt;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function chunk<T>(items: readonly T[], size: number): readonly (readonly T[])[] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, index * size + size),
  );
}

/** Sequential over chunks, parallel within one — polite to the upstream APIs. */
export async function mapChunked<T, R>(
  items: readonly T[],
  size: number,
  fn: (item: T) => Promise<R>,
): Promise<readonly R[]> {
  return chunk(items, size).reduce<Promise<readonly R[]>>(
    async (previous, group) => [...(await previous), ...(await Promise.all(group.map(fn)))],
    Promise.resolve([]),
  );
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
