import { expect, test } from "@playwright/test";
import { BASE_URL, startOnConverter } from "./smoke-helpers";

startOnConverter();

test("seam instrument is keyboard accessible", async ({ page }) => {
  await page.goto(BASE_URL);
  const handle = page.getByRole("slider", { name: "Comparison position" }).first();
  await expect(handle).toBeVisible();
  await handle.focus();
  // Arrow right should move the seam — verify via --seam-x CSS custom property on the container
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  // The container's --seam-x should now be non-50
  const seamX = await page.evaluate(() => {
    const container = document.querySelector(".inst");
    return container ? getComputedStyle(container).getPropertyValue("--seam-x").trim() : null;
  });
  // Initial is 50%, after 2 ArrowRight presses it should be 54%
  expect(seamX).toBeTruthy();
  expect(parseFloat(seamX!)).toBeGreaterThan(50);
});

test("seam starts at 50% on both instruments on first paint", async ({ page }) => {
  await page.goto(BASE_URL);
  const values = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".inst")).map(el =>
      getComputedStyle(el).getPropertyValue("--seam-x").trim()
    )
  );
  expect(values.length).toBeGreaterThanOrEqual(2);
  for (const v of values) {
    expect(parseFloat(v)).toBeCloseTo(50, 0);
  }

  // Also verify the handle element is physically positioned at ~50% of the instrument
  const insts = page.locator(".inst");
  const count = await insts.count();
  expect(count).toBeGreaterThanOrEqual(2);
  for (let i = 0; i < count; i++) {
    const inst = insts.nth(i);
    const handle = inst.locator(".inst-handle");
    const instBox = await inst.boundingBox();
    const handleBox = await handle.boundingBox();
    expect(instBox).toBeTruthy();
    expect(handleBox).toBeTruthy();
    const handleCx = handleBox!.x + handleBox!.width / 2;
    const instMid  = instBox!.x + instBox!.width / 2;
    expect(Math.abs(handleCx - instMid)).toBeLessThan(instBox!.width * 0.05);
  }
});

test("pointer drag from image body moves the seam", async ({ page }) => {
  await page.goto(BASE_URL);
  const inst = page.locator(".inst").first();
  const box = await inst.boundingBox();
  expect(box).toBeTruthy();
  const y = box!.y + box!.height / 2;
  await page.mouse.move(box!.x + box!.width * 0.3, y);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width * 0.7, y);
  await page.mouse.up();
  const seamX = await page.evaluate(() => {
    const el = document.querySelector(".inst");
    return el ? getComputedStyle(el).getPropertyValue("--seam-x").trim() : "0";
  });
  expect(parseFloat(seamX)).toBeGreaterThan(60);
});

test("seam corner SDR/Ultra buttons are accessible and functional", async ({ page }) => {
  await page.goto(BASE_URL);
  const inst = page.locator(".inst").first();

  await inst.getByRole("button", { name: "Show Standard" }).click();
  await page.waitForTimeout(400);
  const afterSdr = await page.evaluate(() => {
    const el = document.querySelector(".inst");
    return el ? getComputedStyle(el).getPropertyValue("--seam-x").trim() : "0";
  });
  expect(parseFloat(afterSdr)).toBeCloseTo(100, 0);

  await inst.getByRole("button", { name: "Show Ultra" }).click();
  await page.waitForTimeout(400);
  const afterUltra = await page.evaluate(() => {
    const el = document.querySelector(".inst");
    return el ? getComputedStyle(el).getPropertyValue("--seam-x").trim() : "100";
  });
  expect(parseFloat(afterUltra)).toBeCloseTo(0, 0);
});
