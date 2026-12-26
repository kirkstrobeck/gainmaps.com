import { expect, test } from "@playwright/test";
import { BASE_URL, primaryNav, startOnConverter } from "./smoke-helpers";

startOnConverter();

test("home page renders drop zone and brew snippet", async ({ page }) => {
  await page.goto(BASE_URL);
  await page.getByRole("button", { name: "brew", exact: true }).click();
  await expect(page.getByText("brew install kirkstrobeck/tap/gainmap")).toBeVisible();
  const upvotes = page.getByRole("link", { name: "Upvote on Product Hunt" });
  await expect(upvotes).toHaveCount(2);
  for (const upvote of await upvotes.all()) {
    await expect(upvote).toHaveAttribute("href", "https://www.producthunt.com/products/gain-maps-stunning-colors-for-ui");
  }
});

test("shows the technical document with page anchors", async ({ page }) => {
  await primaryNav(page).getByRole("link", { name: "Docs" }).click();
  await expect(page).toHaveURL(/\/docs$/);
  await expect(page.getByRole("heading", { name: "Ultra HDR reference" })).toBeVisible();
  const docsNav = page.getByRole("complementary");
  await expect(docsNav.getByRole("navigation").getByRole("link")).toHaveText(["Names", "Gain", "Standards"]);
  await expect(docsNav.getByRole("link", { name: /Standards/ })).toHaveAttribute("href", "#standards");
  await expect(docsNav.getByRole("link", { name: /Names/ })).toHaveAttribute("href", "#names");
  await expect(page.locator("#names")).toBeVisible();
  await expect(page.locator("#gain")).toBeVisible();
});

test("/logos page renders with nav", async ({ page }) => {
  await page.goto(`${BASE_URL}/logos`);
  await expect(primaryNav(page)).toBeVisible();
});

test("/photos page renders gallery section", async ({ page }) => {
  await page.goto(`${BASE_URL}/photos`);
  await expect(page.getByRole("heading", { name: "Photos" })).toBeVisible();
});

test("/text page renders UltraWord instances and intensity slider", async ({ page }) => {
  await page.goto(`${BASE_URL}/text`);
  await expect(page.getByRole("heading", { name: "Ultra text demo" })).toBeVisible();
  await expect(page.getByRole("slider")).toBeVisible();
});

test("/text intensity param persists to URL", async ({ page }) => {
  await page.goto(`${BASE_URL}/text?intensity=80`);
  const slider = page.getByRole("slider");
  await expect(slider).toHaveValue("80");
});

test("/appearance page renders controls", async ({ page }) => {
  await page.goto(`${BASE_URL}/appearance`);
  await expect(page.locator(".appearance-lab")).toBeVisible();
});

test("first visit shows the display check until it is dismissed", async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(BASE_URL);
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.reload({ waitUntil: "networkidle" });
  await expect(dialog).toBeHidden();
  await context.close();
});
