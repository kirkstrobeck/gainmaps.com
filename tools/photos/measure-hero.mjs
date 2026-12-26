// Which hero files a real browser downloads, how often, and their size.
// Usage (from apps/web): node ../../tools/photos/measure-hero.mjs <base-url>
import { statSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const { chromium } = createRequire(join(process.cwd(), "package.json"))("@playwright/test");
const base = process.argv[2] ?? "http://127.0.0.1:3000";
const screens = [
  { name: "1440x900 1x", viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  { name: "1440x900 2x", viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
  { name: "390x844 3x", viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 },
];
const size = (path) => statSync(join("public", path)).size;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH });

for (const { name, ...options } of screens) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const requests = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/photos/") && path.endsWith(".jpg")) requests.push(path);
  });
  const current = () =>
    page.locator('section[aria-label="Hero"] img.inst-img').evaluateAll((imgs) => imgs.map((i) => new URL(i.currentSrc).pathname));
  const report = async (label) => {
    const shown = await current();
    const slug = shown[0].split("/")[2];
    const mine = requests.filter((path) => path.split("/")[2] === slug);
    console.log(name, label, JSON.stringify({
      slug,
      chosen: shown.map((path) => path.split("/")[3]),
      requested: mine.map((path) => path.split("/")[3]),
      bytes: mine.reduce((sum, path) => sum + size(path), 0),
      before1280: size(`/photos/${slug}/standard-1280.jpg`) + size(`/photos/${slug}/gainmap-1280.jpg`),
    }));
    return slug;
  };
  await page.goto(base);
  await page.waitForLoadState("networkidle");
  const first = await report("first");
  await page.waitForFunction(
    (slug) => !document.querySelector('section[aria-label="Hero"] img.inst-img').currentSrc.includes(`/${slug}/`),
    first,
    { timeout: 60_000 },
  );
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1000);
  await report("next");
  await context.close();
}
await browser.close();
