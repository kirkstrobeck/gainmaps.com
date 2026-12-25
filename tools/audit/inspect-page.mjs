// Load one page, scroll through it, and report anything that failed.
export async function inspect(context, url) {
  const page = await context.newPage();
  const problems = [];
  const assets = new Set(["image", "script", "stylesheet", "font"]);
  page.on("console", (message) => message.type() === "error" && problems.push(`console: ${message.text()}`));
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  page.on("requestfailed", (request) => {
    const reason = request.failure()?.errorText;
    if (assets.has(request.resourceType()) && reason !== "net::ERR_ABORTED") problems.push(`failed: ${request.url()} ${reason}`);
  });
  page.on("response", (response) => response.status() >= 400 && problems.push(`${response.status()}: ${response.url()}`));
  let result = { links: [], images: 0 };
  try {
    await page.goto(url, { waitUntil: "load", timeout: 60_000 });
    for (let y = 0; y < (await page.evaluate(() => document.body.scrollHeight)); y += 500) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(60);
    }
    // Lazy images parked off screen would never load; ask for all of them.
    await page.evaluate(() => document.querySelectorAll("img[loading=lazy]").forEach((img) => (img.loading = "eager")));
    await page.waitForLoadState("networkidle", { timeout: 30_000 });
    await page
      .waitForFunction(() => [...document.images].every((img) => !img.getAttribute("src") || img.complete), null, { timeout: 30_000 })
      .catch(() => problems.push("images still loading after 30s"));
    result = await page.evaluate(async () => {
      await document.fonts.ready;
      const shown = [...document.images].filter((img) => img.getAttribute("src"));
      return {
        images: shown.length,
        broken: shown.filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.currentSrc || img.src),
        // "Fallback" faces are local() system fonts, absent on some machines.
        badFonts: [...document.fonts].filter((font) => font.status === "error" && !font.family.endsWith("Fallback")) .map((font) => font.family),
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        controlled: Boolean(navigator.serviceWorker?.controller),
        links: [...document.querySelectorAll("a[href]")].map((a) => a.href),
      };
    });
    for (const src of result.broken) problems.push(`broken image: ${src}`);
    for (const family of result.badFonts) problems.push(`font failed: ${family}`);
    if (result.overflow > 0) problems.push(`scrolls sideways by ${result.overflow}px`);
  } catch (error) {
    problems.push(`load: ${error.message.split("\n")[0]}`);
  }
  await page.close();
  return { ...result, problems };
}
