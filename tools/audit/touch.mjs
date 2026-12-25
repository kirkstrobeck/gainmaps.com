// Real touch gestures through CDP: a vertical swipe scrolls, a horizontal one drags.
import { devices } from "./chromium.mjs";

async function swipe(session, from, to) {
  const point = ({ x, y }) => [{ x, y }];
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: point(from) });
  for (let step = 1; step <= 10; step += 1) {
    const at = { x: from.x + ((to.x - from.x) * step) / 10, y: from.y + ((to.y - from.y) * step) / 10 };
    await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: point(at) });
    await new Promise((resolve) => setTimeout(resolve, 30));
  }
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await new Promise((resolve) => setTimeout(resolve, 600));
}

export async function checkTouch(browser, url, init) {
  const context = await browser.newContext(devices["Pixel 7"]);
  await context.addInitScript(init);
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  const session = await context.newCDPSession(page);
  const box = await page.locator(".inst").first().boundingBox();
  const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const position = () => page.getByRole("slider").first().getAttribute("aria-valuetext");
  await swipe(session, { x: middle.x - 80, y: middle.y }, { x: middle.x + 90, y: middle.y });
  console.log("touch horizontal drag:", await position(), "scrollY", await page.evaluate(() => scrollY));
  await swipe(session, middle, { x: middle.x, y: middle.y - 250 });
  console.log("touch vertical swipe: scrollY", await page.evaluate(() => scrollY));
  await context.close();
}
