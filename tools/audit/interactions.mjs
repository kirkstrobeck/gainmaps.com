// Behaviour a crawl cannot see. Usage: node interactions.mjs [baseUrl] [screenshotDir]
import { chromium, devices, launch } from "./chromium.mjs";
import { checkTouch } from "./touch.mjs";

const base = (process.argv[2] ?? "https://www.gainmaps.com").replace(/\/$/, "");
const shots = process.argv[3];
const photo = "/photos/a-seal-rests-on-a-shallow-sandbar-in-calm-water";
const browser = await launch();
const seen = () => localStorage.setItem("display-check-dismissed", "1");

async function open(options, path, init = seen) {
  const context = await browser.newContext(options);
  await context.addInitScript(init);
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: "networkidle" });
  return page;
}

for (const [label, options] of [["1070px", { viewport: { width: 1070, height: 800 } }], ["mobile", devices["Pixel 7"]]]) {
  for (const path of ["/photos", photo]) {
    const page = await open(options, path);
    const copies = await page.getByRole("button", { name: "Copy link" }).filter({ visible: true }).count();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    console.log(label, path, { visibleCopyButtons: copies, sidewaysOverflow: overflow });
    if (shots) await page.screenshot({ path: `${shots}/${label}${path === photo ? "-photo" : "-gallery"}.png`, fullPage: label === "mobile" && path === photo });
    await page.context().close();
  }
}

const mobile = await open(devices["Pixel 7"], photo);
console.log("file path fully visible:", await mobile.locator("dl dd").first().evaluate((dd) => dd.scrollWidth <= dd.clientWidth && dd.getBoundingClientRect().right <= innerWidth));
await mobile.getByRole("button", { name: "Open menu" }).click();
console.log("mobile aria-current:", await mobile.locator('header [aria-current="page"]').filter({ visible: true }).allInnerTexts());
await mobile.context().close();

const desktop = await open({ viewport: { width: 1070, height: 800 } }, "/docs");
await desktop.keyboard.press("Tab");
console.log("first tab stop:", await desktop.evaluate(() => document.activeElement.textContent));
await desktop.keyboard.press("Enter");
await desktop.keyboard.press("Tab");
console.log("after skip, focus is past the nav:", await desktop.evaluate(() => !document.activeElement.closest("header nav")));
const before = await desktop.evaluate(() => document.querySelector("article").getBoundingClientRect().x);
await desktop.getByRole("button", { name: "Display check" }).click();
await desktop.getByRole("dialog").waitFor();
const stayed = [];
for (let i = 0; i < 6; i += 1) {
  await desktop.keyboard.press(i < 3 ? "Tab" : "Shift+Tab");
  stayed.push(await desktop.evaluate(() => Boolean(document.activeElement.closest('[role="dialog"]'))));
}
console.log("focus trapped:", stayed.every(Boolean), "content shift:", (await desktop.evaluate(() => document.querySelector("article").getBoundingClientRect().x)) - before);
if (shots) await desktop.screenshot({ path: `${shots}/1070px-modal.png` });
await desktop.keyboard.press("Escape");
console.log("escape closes:", (await desktop.getByRole("dialog").count()) === 0);
await desktop.context().close();

const blocked = await open({}, "/", () => {
  Object.defineProperty(window, "localStorage", { get: () => { throw new DOMException("blocked", "SecurityError"); } });
});
const errors = [];
blocked.on("pageerror", (error) => errors.push(error.message));
await blocked.waitForTimeout(6000);
console.log("blocked storage: dialog shown", await blocked.getByRole("dialog").count(), "errors", errors.length);
await blocked.context().close();

const hero = await open({ viewport: { width: 1070, height: 800 } }, "/");
const fill = () => hero.locator('[aria-label="Photo rotation progress"] div').evaluate((el) => el.style.transform);
const sample = async (label) => {
  const first = await fill();
  await hero.waitForTimeout(700);
  console.log(`hero ${label}: ${first === (await fill()) ? "paused" : "running"}`);
};
await hero.mouse.move(5, 790);
await sample("idle");
await hero.locator('[aria-label="Photo rotation progress"]').locator("..").hover();
await sample("hovered");
await hero.mouse.move(5, 790);
await hero.getByRole("slider").first().focus();
await sample("focused");
await hero.getByRole("button", { name: "Pause rotation" }).click();
await hero.mouse.move(5, 790);
await sample("after pause button");
if (shots) await hero.screenshot({ path: `${shots}/1070px-home.png` });
await hero.context().close();

await checkTouch(browser, base + photo, seen);
await browser.close();
