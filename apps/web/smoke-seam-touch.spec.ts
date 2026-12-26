import { expect, test, type Locator, type Page } from "@playwright/test";

import { BASE_URL } from "./smoke-helpers";

test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 700 } });

const seamX = (inst: Locator) =>
  inst.evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue("--seam-x")));

/** Sends real touch input, so the browser applies `touch-action` and may cancel the pointer. */
async function swipe(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
  const session = await page.context().newCDPSession(page);
  const send = (type: "touchStart" | "touchMove" | "touchEnd", touchPoints: { x: number; y: number }[]) =>
    session.send("Input.dispatchTouchEvent", { type, touchPoints });
  await send("touchStart", [from]);
  const steps = from.x === to.x && from.y === to.y ? 0 : 10;
  for (let step = 1; step <= steps; step++) {
    await send("touchMove", [{
      x: from.x + ((to.x - from.x) * step) / steps,
      y: from.y + ((to.y - from.y) * step) / steps,
    }]);
  }
  await send("touchEnd", []);
  await session.detach();
}

/** Opens a page and waits until its first comparison answers input. */
async function openComparison(page: Page, path: string) {
  await page.addInitScript(() => localStorage.setItem("display-check-dismissed", "1"));
  await page.goto(`${BASE_URL}${path}`, { waitUntil: "networkidle" });
  const inst = page.locator(".inst").first();
  await inst.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(async () => {
    await inst.getByRole("slider").press("ArrowRight");
    expect(await seamX(inst)).not.toBe(50);
  }).toPass();
  const box = (await inst.boundingBox())!;
  const point = (share: number) => ({ x: box.x + box.width * share, y: box.y + box.height / 2 });
  return { inst, point, before: await seamX(inst) };
}

for (const path of ["/", "/photos"]) {
  test(`${path}: a vertical swipe on a comparison scrolls and leaves the seam`, async ({ page }) => {
    const { inst, point, before } = await openComparison(page, path);
    const scrolled = await page.evaluate(() => window.scrollY);
    const start = point(0.2);
    await swipe(page, start, { x: start.x, y: start.y - 200 });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(scrolled + 50);
    expect(await seamX(inst)).toBe(before);
  });

  test(`${path}: a horizontal drag moves the seam`, async ({ page }) => {
    const { inst, point } = await openComparison(page, path);
    await swipe(page, point(0.3), point(0.8));
    await expect.poll(() => seamX(inst)).toBeCloseTo(80, 0);
  });

  test(`${path}: a tap moves the seam`, async ({ page }) => {
    const { inst, point } = await openComparison(page, path);
    await swipe(page, point(0.2), point(0.2));
    await expect.poll(() => seamX(inst)).toBeCloseTo(20, 0);
  });
}
