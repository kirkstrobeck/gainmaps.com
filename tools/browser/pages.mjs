// Screenshot the pages with many buttons, and report each button's font.
//   node tools/browser/pages.mjs <base-url> <out-dir>
import { mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(new URL("../../apps/web/package.json", import.meta.url));
const { chromium } = require("@playwright/test");
const [base = "http://127.0.0.1:3000", out = "tools/browser/out"] = process.argv.slice(2);
const PINNED = "/ms-playwright/chromium-1187/chrome-linux/chrome";

await mkdir(out, { recursive: true });
const browser = await chromium.launch(existsSync(PINNED) ? { executablePath: PINNED } : {});
for (const name of ["convert", "logos", "docs", "developers", "text", "appearance"]) {
  const context = await browser.newContext({ viewport: { width: 1070, height: 900 } });
  await context.addInitScript(() => localStorage.setItem("display-check-dismissed", "1"));
  const page = await context.newPage();
  await page.goto(`${base}/${name}`, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${out}/page-${name}.png` });
  const fonts = await page.evaluate(() => {
    const sizes = [...document.querySelectorAll("button, input")]
      .filter((el) => el.checkVisibility())
      .map((el) => `${getComputedStyle(el).fontSize}/${getComputedStyle(el).fontWeight}`);
    return [...new Set(sizes)];
  });
  console.log(name, JSON.stringify(fonts));
  await context.close();
}
await browser.close();
