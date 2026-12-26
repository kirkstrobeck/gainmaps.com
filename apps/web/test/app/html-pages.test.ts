import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";

import { isHtmlPage } from "@/lib/html-pages";
import { COMPANIES } from "@/lib/logos/companies";
import { MARKDOWN_PATHS } from "@/lib/page-markdown";
import { PHOTOS } from "@/lib/photos/catalog";
import { middleware } from "@/middleware";

const markdown = (path: string) =>
  middleware(new NextRequest(`https://www.gainmaps.com${path}`, { headers: { accept: "text/markdown" } }));

describe("markdown requests", () => {
  it("never 404 a page that exists in app/", () => {
    const root = resolve(__dirname, "../../app");
    const pages = readdirSync(root, { recursive: true, encoding: "utf-8" })
      .filter((file) => /(^|\/)page\.tsx$/.test(file) && !file.includes("["))
      .map((file) => `/${file.replace(/\/?page\.tsx$/, "")}`);
    for (const path of pages) expect(MARKDOWN_PATHS.has(path) || isHtmlPage(path), path).toBe(true);
    expect(isHtmlPage(`/photos/${PHOTOS[0]!.slug}`)).toBe(true);
    expect(isHtmlPage(`/logos/${COMPANIES[0]!.slug}/`)).toBe(true);
  });

  it("return a markdown 404 for paths that do not exist", async () => {
    for (const path of ["/nope", "/photos/nope", "/logos/nope", "/docs/nope", `/photos/${PHOTOS[0]!.slug}/x`]) {
      const response = markdown(path);
      expect(response.status, path).toBe(404);
      expect(response.headers.get("content-type")).toContain("text/markdown");
    }
    expect(await markdown("/nope").text()).toContain("/sitemap.xml");
  });
});
