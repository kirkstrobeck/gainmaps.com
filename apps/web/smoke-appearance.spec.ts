import { expect, test } from "@playwright/test";
import { BASE_URL, startOnConverter } from "./smoke-helpers";

startOnConverter();

test("defaults Ultra on, keeps toggles out of the header and follows ?ultra=", async ({ page }) => {
  await page.goto(BASE_URL);
  await expect(page.locator("html")).toHaveAttribute("data-ultra", "on");
  await expect(page.getByRole("switch", { name: "Ultra display" })).toHaveCount(0);
  await expect(page.getByRole("switch", { name: "Color mode" })).toHaveCount(0);

  await page.goto(`${BASE_URL}/?ultra=off`);
  await expect(page.locator("html")).toHaveAttribute("data-ultra", "off");

  await page.goto(`${BASE_URL}/?ultra=on`);
  await expect(page.locator("html")).toHaveAttribute("data-ultra", "on");
});

test("mode URL param sets data-mode on html element", async ({ page }) => {
  await page.goto(`${BASE_URL}/?mode=light`);
  await expect(page.locator("html")).toHaveAttribute("data-mode", "light");
});

test("mode param persists across same-site navigation", async ({ page }) => {
  await page.goto(`${BASE_URL}/?mode=light`);
  await page.goto(`${BASE_URL}/docs`);
  await expect(page.locator("html")).toHaveAttribute("data-mode", "light");
});

test("no flash of wrong theme on hard reload", async ({ page }) => {
  // Set dark mode cookie then reload — html[data-mode] must be set by the
  // inline script before the first paint, not flipping after hydration.
  await page.context().addCookies([{ name: "site-mode", value: "dark", domain: "127.0.0.1", path: "/" }]);
  await page.goto(BASE_URL, { waitUntil: "commit" });
  // The inline script runs synchronously before the DOM is interactive.
  // At "commit" (headers received) the script has NOT yet run, but once the
  // HTML is partially parsed the data-mode attribute is set. We verify it
  // is correct before React hydrates by waiting for DOMContentLoaded.
  await page.waitForLoadState("domcontentloaded");
  await expect(page.locator("html")).toHaveAttribute("data-mode", "dark");
});

test("cookieless visit renders with default appearance", async ({ page }) => {
  // No cookies set — Ultra should default to on, mode to dark (system default).
  await page.goto(BASE_URL);
  await expect(page.locator("html")).toHaveAttribute("data-ultra", "on");
  await expect(page.locator("html")).toHaveAttribute("data-mode", "dark");
});

test("ultra defaults to on for fresh cookieless visit", async ({ page, context }) => {
  await context.clearCookies();
  await page.goto(BASE_URL);
  await expect(page.locator("html")).toHaveAttribute("data-ultra", "on");
});
