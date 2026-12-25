// Gainmaps by Kirk Strobeck – https://gainmaps.com

/** Report bytes per width under public/photos and project the full catalog. */
import { readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { PHOTOS } from "../../apps/web/lib/photos/catalog-data.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../apps/web/public/photos");
const files = readdirSync(root, { recursive: true, encoding: "utf8" }).filter((name) => name.endsWith(".jpg"));
const slugs = new Set(files.map((name) => name.split("/")[0]));
const byWidth = files.reduce<Record<string, number>>((totals, name) => {
  const width = name.match(/-(\d+)\.jpg$/)?.[1] ?? "other";
  return { ...totals, [width]: (totals[width] ?? 0) + statSync(join(root, name)).size };
}, {});
const total = Object.values(byWidth).reduce((sum, bytes) => sum + bytes, 0);
const mb = (bytes: number) => `${(bytes / 1e6).toFixed(1)} MB`;

console.log(`photos on disk: ${slugs.size}, files: ${files.length}, total: ${mb(total)}`);
for (const [width, bytes] of Object.entries(byWidth)) {
  console.log(`  ${width}w  ${mb(bytes)}  (${Math.round(bytes / slugs.size / 1000)} KB per photo, both variants)`);
}
console.log(`projected for ${PHOTOS.length}: ${mb((total / slugs.size) * PHOTOS.length)}`);
