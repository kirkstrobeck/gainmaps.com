// Measure the hero "Ultra" type comparison: does the word fit its box, and does
// any button sit on top of it?  node tools/browser/type-overlap.mjs <base-url> <out-dir>
import { mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(new URL("../../apps/web/package.json", import.meta.url));
const { chromium } = require("@playwright/test");
const [base = "http://127.0.0.1:3000", out = "tools/browser/out"] = process.argv.slice(2);
const PINNED = "/ms-playwright/chromium-1187/chrome-linux/chrome";

const measure = () => {
  const text = document.querySelector(".inst-type-std");
  const box = text.closest(".inst");
  const range = document.createRange();
  range.selectNodeContents(text);
  const t = range.getBoundingClientRect();
  const b = box.getBoundingClientRect();
  const handle = box.querySelector(".inst-handle").getBoundingClientRect();
  return {
    font: getComputedStyle(text).fontSize,
    textWidth: Math.round(t.width),
    boxWidth: Math.round(b.width),
    fitsHorizontally: t.left >= b.left && t.right <= b.right,
    badges: box.querySelectorAll(".inst-switch-btn").length,
    handle: `${handle.width}x${handle.height}`,
    pageOverflow: document.documentElement.scrollWidth > window.innerWidth,
  };
};

await mkdir(out, { recursive: true });
const browser = await chromium.launch(existsSync(PINNED) ? { executablePath: PINNED } : {});
for (const width of [360, 768, 1070, 1440]) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, deviceScaleFactor: 2 });
  await context.addInitScript(() => localStorage.setItem("display-check-dismissed", "1"));
  const page = await context.newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  const box = page.locator(".inst", { has: page.locator(".inst-type-std") });
  await box.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await box.screenshot({ path: `${out}/type-${width}.png` });
  console.log(width, JSON.stringify(await page.evaluate(measure)));
  await context.close();
}
await browser.close();
