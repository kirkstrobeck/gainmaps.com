// Screenshot the main pages and confirm every photo image decoded
// and takes up space.
//   node tools/browser/check.mjs <base-url> <out-dir>
import { mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(new URL("../../apps/web/package.json", import.meta.url));
const { chromium } = require("@playwright/test");
const [base = "http://127.0.0.1:3000", out = "tools/browser/out"] = process.argv.slice(2);
const PINNED = "/ms-playwright/chromium-1187/chrome-linux/chrome";
const SLUG = "a-seal-rests-on-a-shallow-sandbar-in-calm-water";
const VIEWPORTS = [
  { name: "desktop", viewport: { width: 1070, height: 700 }, deviceScaleFactor: 2 },
  { name: "mobile", viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
];
const PAGES = [["home", "/"], ["detail", `/photos/${SLUG}`], ["gallery", "/photos"], ["modal", "/"]];

/** Walk the page so deferred and lazy images are requested, then return to the top. */
async function scrollThrough(page) {
  for (let y = 0; y < (await page.evaluate(() => document.body.scrollHeight)); y += 600) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(80);
  }
  await page.waitForLoadState("networkidle");
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 60000 }).catch(() => {});
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
}

const imageReport = () => {
  const photos = [...document.images].filter((i) => /\/(photos|appearance|display-check)\//.test(i.getAttribute("src") ?? i.dataset.seamSrc ?? "") || i.dataset.seamSrc);
  // Skipped content-visibility cards report no box until scrolled to, so ignore those.
  const collapsed = (i) => i.checkVisibility({ contentVisibilityAuto: true }) && i.getBoundingClientRect().height < 2;
  const bad = photos.filter((i) => !(i.complete && i.naturalWidth > 0) || collapsed(i)).map((i) => i.getAttribute("src") ?? i.dataset.seamSrc);
  return { photos: photos.length, broken: bad.length, examples: bad.slice(0, 3) };
};

await mkdir(out, { recursive: true });
const browser = await chromium.launch(existsSync(PINNED) ? { executablePath: PINNED } : {});
let failures = 0;
for (const { name, ...options } of VIEWPORTS) {
  for (const [label, path] of PAGES) {
    const context = await browser.newContext(options);
    if (label !== "modal") await context.addInitScript(() => localStorage.setItem("display-check-dismissed", "1"));
    const page = await context.newPage();
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 160)));
    page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
    await page.goto(base + path, { waitUntil: "load" });
    if (label === "modal") {
      await page.getByRole("dialog").waitFor({ timeout: 20000 });
      await page.screenshot({ path: `${out}/${name}-modal-question.png` });
      await page.getByRole("button", { name: "No", exact: true }).click();
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(500);
    }
    if (label !== "modal") await scrollThrough(page);
    const report = await page.evaluate(imageReport);
    failures += report.broken;
    await page.screenshot({ path: `${out}/${name}-${label}.png` });
    console.log(name, label, JSON.stringify(report), errors.length ? `errors: ${JSON.stringify(errors.slice(0, 4))}` : "");
    await context.close();
  }
}
await browser.close();
if (failures > 0) process.exitCode = 1;
