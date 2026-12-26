import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { BASE_URL, emulateHdrDisplay, startOnConverter } from "./smoke-helpers";

startOnConverter();

test("home heading paints ink in both modes and with Ultra disabled", async ({ page }) => {
  await emulateHdrDisplay(page);
  for (const [mode, ultra, bright] of [["light", "on", false], ["dark", "on", true], ["dark", "off", true]] as const) {
    await page.goto(`${BASE_URL}/?mode=${mode}`);
    await page.locator("html").evaluate((html, value) => {
      html.dataset.mode = value.mode;
      html.dataset.ultra = value.ultra;
    }, { mode, ultra });
    const heading = page.getByRole("heading", { name: "Gainmaps" });
    await expect(heading).toBeVisible();
    await expect.poll(() => page.locator("h1 .ultra-word mask text").count()).toBeGreaterThan(0);

    const png = await heading.screenshot();
    const { data } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const ink = Array.from({ length: data.length / 4 }, (_, index) => data.subarray(index * 4, index * 4 + 3))
      .filter(([red, green, blue]) => bright ? red > 180 && green > 180 && blue > 180 : red < 80 && green < 80 && blue < 80);
    expect(ink.length).toBeGreaterThan(200);
    await expect(heading.locator(".ultra-word > span:not([aria-hidden])")).not.toHaveCSS("color", "rgba(0, 0, 0, 0)");
  }
});

test("UltraWord SDR fallback text is visible and has adequate contrast", async ({ page }) => {
  await emulateHdrDisplay(page);
  await page.goto(`${BASE_URL}/?mode=dark&ultra=on`);

  // Force dark mode + ultra on via dataset, then wait for mask text to populate
  await page.locator("html").evaluate((html) => {
    html.dataset.mode = "dark";
    html.dataset.ultra = "on";
  });
  await expect.poll(() => page.locator("h1 .ultra-word mask text").count()).toBeGreaterThan(0);

  // The readable span (not aria-hidden) must have a non-transparent, non-background color
  const readableColor = await page.locator("h1 .ultra-word > span:not([aria-hidden])").first().evaluate((el) => {
    return getComputedStyle(el).color;
  });
  expect(readableColor).not.toBe("rgba(0, 0, 0, 0)");
  expect(readableColor).not.toBe("transparent");

  // Screenshot the h1 and verify ink pixels (bright in dark mode — expect light pixels)
  const heading = page.getByRole("heading", { name: "Gainmaps" });
  await expect(heading).toBeVisible();
  const png = await heading.screenshot();
  const { data } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const brightPixels = Array.from({ length: data.length / 4 }, (_, i) => data.subarray(i * 4, i * 4 + 3))
    .filter(([r, g, b]) => r > 160 && g > 160 && b > 160);
  expect(brightPixels.length, "Expected bright ink pixels in Gainmaps heading (SDR fallback visible)").toBeGreaterThan(100);

  // In light mode the readable text must still be dark ink over the page.
  await page.locator("html").evaluate((html) => {
    html.dataset.mode = "light";
  });
  await expect(page.locator("h1 .ultra-word > span:not([aria-hidden])")).not.toHaveCSS("color", readableColor);
});

test("SDR displays get the plain heading without Ultra masks", async ({ page }) => {
  await page.goto(BASE_URL);
  await expect(page.getByRole("heading", { name: "Gainmaps" })).toBeVisible();
  await expect(page.locator("h1 .ultra-word mask text")).toHaveCount(0);
});
