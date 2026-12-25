// Every sitemap route and internal link, desktop and mobile. Usage: node crawl.mjs [baseUrl]
import { devices, launch } from "./chromium.mjs";
import { inspect } from "./inspect-page.mjs";

const base = (process.argv[2] ?? "https://www.gainmaps.com").replace(/\/$/, "");
const SITE = /^https:\/\/(www\.)?gainmaps\.com/;
const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
const routes = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
const linked = new Set();
const fromSitemap = routes.size;
const browser = await launch();
const sizes = { desktop: devices["Desktop Chrome"], mobile: devices["Pixel 7"] };

async function pool(items, worker) {
  const queue = [...items];
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (queue.length) await worker(queue.shift());
  }));
}

async function run(label, size, worker, list) {
  const context = await browser.newContext({ ...sizes[size], serviceWorkers: worker });
  await context.addInitScript(() => localStorage.setItem("display-check-dismissed", "1"));
  if (worker === "allow") {
    const page = await context.newPage();
    await page.goto(`${base}/about`);
    await page.evaluate(async () => {
      await navigator.serviceWorker.register("/hdr-service-worker.js", { scope: "/" });
      await navigator.serviceWorker.ready;
    });
    await page.close();
  }
  const stats = { pages: 0, images: 0, controlled: 0, problems: 0 };
  await pool(list, async (path) => {
    const result = await inspect(context, base + path);
    stats.pages += 1;
    stats.images += result.images;
    stats.controlled += result.controlled ? 1 : 0;
    stats.problems += result.problems.length;
    for (const problem of new Set(result.problems)) console.log(`[${label}] ${path} — ${problem}`);
    for (const href of result.links) {
      if (!href.startsWith(base) && !SITE.test(href)) continue;
      linked.add(new URL(href).pathname);
    }
  });
  console.log(`${label}: ${JSON.stringify(stats)}`);
  await context.close();
}

await run("desktop worker-active", "desktop", "allow", routes);
const extra = [...linked].filter((path) => !routes.has(path));
let broken = 0;
await pool(extra, async (path) => {
  const response = await fetch(base + path);
  if (response.ok) return;
  broken += 1;
  console.log(`broken link: ${path} ${response.status}`);
});
const pages = extra.filter((path) => !/\.[a-z0-9]+$/i.test(path) && !path.startsWith("/api"));
for (const path of pages) routes.add(path);
if (pages.length) await run("desktop extra-pages", "desktop", "allow", pages);
await run("mobile worker-active", "mobile", "allow", routes);
const photos = [...routes].filter((path) => path === "/" || path.startsWith("/photos"));
await run("desktop worker-blocked", "desktop", "block", photos);
await run("mobile worker-blocked", "mobile", "block", photos);
console.log(JSON.stringify({ sitemapRoutes: fromSitemap, pagesCrawled: routes.size, internalLinks: linked.size, brokenLinks: broken }));
await browser.close();
