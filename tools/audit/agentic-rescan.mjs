// Ask is-agentic.com for a new scan through its documented home page form.
import { launch } from "./chromium.mjs";

const browser = await launch();
const page = await browser.newPage();
page.on("response", (r) => r.request().method() === "POST" && console.log("POST", new URL(r.url()).pathname, r.status()));
await page.goto("https://is-agentic.com/", { waitUntil: "networkidle" });
await page.getByRole("textbox").first().fill("https://www.gainmaps.com");
await page.getByRole("textbox").first().press("Enter");
await page.waitForTimeout(120_000);
console.log(page.url());
console.log((await page.locator("body").innerText()).slice(0, 2500));
await browser.close();
