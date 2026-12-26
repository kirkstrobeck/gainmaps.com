import { expect, test, type Page } from "@playwright/test";

export const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";

export const palettePng = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAIAAAACAQMAAABIeJ9nAAAAAXNSR0IB2cksfwAAAAZQTFRFAAAAgICAkmm5JAAAAAJ0Uk5TAP9bkSK1AAAADElEQVR4nGM4wHAAAAMEAYEUGL32AAAAAElFTkSuQmCC",
  "base64",
);

export async function downloadJob(page: Page) {
  const downloadPromise = page.waitForEvent("download");
  await page.getByTestId("job-row").getByRole("button", { name: "Download" }).click();
  return downloadPromise;
}

/** The header navigation, as opposed to the footer's "Secondary" one. */
export const primaryNav = (page: Page) => page.locator("nav:not([aria-label='Secondary'])");

/** UltraWord only builds its masks on HDR displays, which headless Chromium is not. */
export async function emulateHdrDisplay(page: Page) {
  await page.addInitScript(() => {
    const original = window.matchMedia.bind(window);
    window.matchMedia = (query) =>
      original(query === "(dynamic-range: high)" ? "all" : query);
  });
}

/** Every case starts on the converter as a returning visitor. */
export function startOnConverter() {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      try {
        for (const key of ["ultra-mode", "hdr-lab-ultra-mode", "hdr-lab-gainmap-mode"]) {
          localStorage.removeItem(key);
        }
        // The first-visit dialog covers the page; it has its own case.
        localStorage.setItem("display-check-dismissed", "1");
      } catch {
        // Ignore private-mode failures.
      }
    });
    await page.goto(`${BASE_URL}/convert`);
    await expect(page.getByRole("heading", { name: "Drop images here to make them HDR." })).toBeVisible();
    await expect(page.getByText("Privacy: These files do not go anywhere.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Made by Kirk Strobeck" })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/kirkstrobeck",
    );
  });
}
