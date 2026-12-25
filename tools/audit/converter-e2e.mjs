// Real files through the real converter. Usage: node converter-e2e.mjs [baseUrl]
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { launch } from "./chromium.mjs";

const sharp = createRequire(new URL("../../package.json", import.meta.url))("sharp");
const base = process.argv[2] ?? "http://127.0.0.1:3000";
const dir = mkdtempSync(join(tmpdir(), "converter-"));
const paint = () => sharp({ create: { width: 640, height: 400, channels: 3, background: "#f4e9c0" } });
await paint().jpeg().toFile(join(dir, "real.jpg"));
await paint().png().toFile(join(dir, "real-png.png"));
writeFileSync(join(dir, "notes.txt"), "not an image");

async function describe(path) {
  const bytes = readFileSync(path);
  const meta = await sharp(bytes).metadata();
  return {
    format: meta.format,
    size: `${meta.width}x${meta.height}`,
    embeddedImages: bytes.toString("latin1").split("\xff\xd8\xff").length - 1,
    iso21496: bytes.includes("urn:iso:std:iso:ts:21496:-1"),
    hdrgmXmp: bytes.includes("http://ns.adobe.com/hdr-gain-map/1.0/"),
    mpf: bytes.includes("MPF\0"),
  };
}

const browser = await launch();
const page = await browser.newPage({ acceptDownloads: true });
await page.addInitScript(() => localStorage.setItem("display-check-dismissed", "1"));
const errors = [];
page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
page.on("pageerror", (error) => errors.push(error.message));

await page.goto(`${base}/convert`, { waitUntil: "networkidle" });
await page.setInputFiles("input[type=file]", join(dir, "notes.txt"));
console.log("unsupported:", await page.getByRole("alert").filter({ hasText: "Not added" }).innerText());

await page.setInputFiles("input[type=file]", [join(dir, "real.jpg"), join(dir, "real-png.png")]);
for (const name of ["real.jpg", "real-png.png"]) {
  const row = page.getByTestId("job-row").filter({ hasText: name });
  const button = row.getByRole("button", { name: /^Download/ });
  await button.and(page.locator(":enabled")).waitFor({ timeout: 90_000 });
  const [download] = await Promise.all([page.waitForEvent("download"), button.click()]);
  const out = join(dir, `out-${download.suggestedFilename()}`);
  await download.saveAs(out);
  console.log(name, "->", download.suggestedFilename(), JSON.stringify(await describe(out)));
}

const rows = await page.getByTestId("job-row").count();
await page.setInputFiles("input[type=file]", join(dir, "real.jpg"));
await page.setInputFiles("input[type=file]", join(dir, "real.jpg"));
console.log("same file twice adds rows:", rows, "->", await page.getByTestId("job-row").count());

await page.goto(base, { waitUntil: "networkidle" });
await page.setInputFiles("input[type=file]", join(dir, "notes.txt"));
console.log("home unsupported:", await page.getByRole("alert").filter({ hasText: "Not added" }).innerText(), page.url());
console.log("console errors:", errors.length ? errors : "none");
await browser.close();
