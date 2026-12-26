import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { downloadJob, startOnConverter } from "./smoke-helpers";

startOnConverter();

test("encodes animated SMIL SVGs as gain map JPEGs", async ({ page }) => {
  test.setTimeout(90000);
  await page.locator("input[type=file]").setInputFiles("fixtures/ai-powered-marketing-tools-abstract.svg");
  await expect(page.getByText(/Gain map JPEG/)).toBeVisible({ timeout: 60000 });

  const download = await downloadJob(page);
  expect(download.suggestedFilename()).toBe("ai-powered-marketing-tools-abstract-gainmap.jpg");

  const path = await download.path();
  expect(path).toBeTruthy();
  const bytes = readFileSync(path!);
  expect(bytes[0]).toBe(0xff);
  expect(bytes[1]).toBe(0xd8);
  const latin = bytes.toString("latin1");
  expect(latin.includes("hdrgm") || latin.includes("GainMap") || latin.includes("MPF")).toBeTruthy();
});

test("encodes SVGs as gain map JPEGs", async ({ page }) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#1d4ed8"/>
  <circle cx="32" cy="32" r="18" fill="#f8fafc"/>
</svg>`;

  await page.locator("input[type=file]").setInputFiles({
    name: "mark.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from(svg),
  });
  await expect(page.getByText(/Gain map JPEG/)).toBeVisible({ timeout: 30000 });

  const download = await downloadJob(page);
  expect(download.suggestedFilename()).toBe("mark-gainmap.jpg");
});

test("converter output contains MPF APP2 marker and hdrgm XMP", async ({ page }) => {
  test.setTimeout(120000);

  // The MPF marker proves the output carries a Multi-Picture Format segment,
  // and hdrgm proves the gain-map XMP metadata was written.
  const palettePng2 = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAIAAAACAQMAAABIeJ9nAAAAAXNSR0IB2cksfwAAAAZQTFRFAAAAgICAkmm5JAAAAAJ0Uk5TAP9bkSK1AAAADElEQVR4nGM4wHAAAAMEAYEUGL32AAAAAElFTkSuQmCC",
    "base64",
  );

  await page.locator("input[type=file]").setInputFiles({
    name: "palette-test.png",
    mimeType: "image/png",
    buffer: palettePng2,
  });

  await expect(page.getByText(/Gain map JPEG/)).toBeVisible({ timeout: 60000 });

  const download = await downloadJob(page);
  const path = await download.path();
  expect(path).toBeTruthy();

  const bytes = readFileSync(path!);
  const latin = bytes.toString("latin1");

  // JPEG header
  expect(bytes[0]).toBe(0xff);
  expect(bytes[1]).toBe(0xd8);

  // hdrgm XMP namespace — proves gain-map metadata was embedded
  expect(latin).toContain("hdrgm");

  // MPF APP2 marker: 4d 50 46 00 ("MPF\0") — proves Multi-Picture Format segment
  const mpfTarget = Buffer.from([0x4d, 0x50, 0x46, 0x00]);
  let mpfOffset = -1;
  for (let i = 0; i <= bytes.length - mpfTarget.length; i++) {
    if (bytes[i] === mpfTarget[0] && bytes[i + 1] === mpfTarget[1] && bytes[i + 2] === mpfTarget[2] && bytes[i + 3] === mpfTarget[3]) {
      mpfOffset = i;
      break;
    }
  }
  expect(mpfOffset, "MPF\\0 marker not found in output").toBeGreaterThan(0);

  // Report sizes and offset for the task report (visible in test output)
  console.log(`MPF regression: input=${palettePng2.length}B output=${bytes.length}B MPF@${mpfOffset}`);
});
