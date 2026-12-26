import { describe, expect, it } from "vitest";

import { MARKDOWN_PATHS } from "@/lib/page-markdown";
import vercelConfig from "@/vercel.json";

/**
 * Next's app renderer replaces `Vary`, so Vercel's routing layer appends `Accept`
 * after it. Pages with a markdown version need it on their HTML.
 */
describe("Vary: Accept route in vercel.json", () => {
  const [route] = vercelConfig.routes;
  const source = new RegExp(route!.src);

  it("appends to Vary without replacing the router tokens, then keeps routing", () => {
    expect(route!.continue).toBe(true);
    expect(route!.transforms).toEqual([
      { type: "response.headers", op: "append", target: { key: "vary" }, args: "Accept" },
    ]);
  });

  it("covers every page with a markdown version and no others", () => {
    for (const path of MARKDOWN_PATHS) expect(path).toMatch(source);
    for (const path of ["/convert", "/docs/more", "/photos/slug", "/developers.md"]) {
      expect(path).not.toMatch(source);
    }
  });
});
