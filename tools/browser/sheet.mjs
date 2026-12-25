// Combine screenshots into one contact sheet.  node tools/browser/sheet.mjs <dir> <out.jpg> <name...>
import { createRequire } from "node:module";

const require = createRequire(new URL("../../package.json", import.meta.url));
const sharp = require("sharp");
const [dir, out, ...names] = process.argv.slice(2);
const HEIGHT = 700;
const tiles = await Promise.all(
  names.map(async (name) => sharp(`${dir}/${name}.png`).resize({ height: HEIGHT }).png().toBuffer({ resolveWithObject: true })),
);
const lefts = tiles.map((_, i) => tiles.slice(0, i).reduce((sum, t) => sum + t.info.width + 12, 0));
const width = tiles.reduce((sum, t) => sum + t.info.width + 12, 0);
await sharp({ create: { width, height: HEIGHT, channels: 3, background: "#f0f" } })
  .composite(tiles.map((t, i) => ({ input: t.data, left: lefts[i], top: 0 })))
  .jpeg({ quality: 85 })
  .toFile(out);
