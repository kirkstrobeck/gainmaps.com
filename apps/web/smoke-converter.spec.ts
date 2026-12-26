import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { downloadJob, palettePng, startOnConverter } from "./smoke-helpers";

startOnConverter();

const tinyJpeg = Buffer.from(
  "/9j/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAAIAAgDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAL/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFAEBAAAAAAAAAAAAAAAAAAAAB//EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/ALANYif/2Q==",
  "base64",
);

test("processes a PNG through the gain map queue", async ({ page }) => {
  test.setTimeout(120000);

  await page.locator("input[type=file]").setInputFiles({
    name: "sticker-source.png",
    mimeType: "image/png",
    buffer: palettePng,
  });
  await expect(page.getByText("Original")).toBeVisible();
  await expect(page.getByText("Revised")).toBeVisible();
  await expect(page.getByTestId("job-row")).toHaveCount(1);
  await expect(page.getByText(/Gain map JPEG/)).toBeVisible({ timeout: 120000 });
  await expect(page.getByText("1/1")).toBeVisible({ timeout: 30000 });

  const download = await downloadJob(page);
  expect(download.suggestedFilename()).toBe("sticker-source-gainmap.jpg");

  const path = await download.path();
  expect(path).toBeTruthy();
  const bytes = readFileSync(path!);
  expect(bytes[0]).toBe(0xff);
  expect(bytes[1]).toBe(0xd8);
});

test("encodes indexed PNGs as gain map JPEGs", async ({ page }) => {
  await page.locator("input[type=file]").setInputFiles({
    name: "indexed-logo.png",
    mimeType: "image/png",
    buffer: palettePng,
  });
  await expect(page.getByText(/Gain map JPEG/)).toBeVisible({ timeout: 30000 });

  const download = await downloadJob(page);
  expect(download.suggestedFilename()).toBe("indexed-logo-gainmap.jpg");

  const path = await download.path();
  expect(path).toBeTruthy();
  const bytes = readFileSync(path!);
  expect(bytes[0]).toBe(0xff);
  expect(bytes[1]).toBe(0xd8);
});

test("encodes JPEGs as gain map JPEGs", async ({ page }) => {
  await page.locator("input[type=file]").setInputFiles({
    name: "photo.jpg",
    mimeType: "image/jpeg",
    buffer: tinyJpeg,
  });
  await expect(page.getByText(/Gain map JPEG/)).toBeVisible({ timeout: 30000 });

  const download = await downloadJob(page);
  expect(download.suggestedFilename()).toBe("photo-gainmap.jpg");
});
