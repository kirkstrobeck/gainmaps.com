import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";

import { MARKDOWN_PATHS } from "@/lib/page-markdown";
import { middleware } from "@/middleware";

function request(path: string, accept: string): NextRequest {
  return new NextRequest(new URL(path, "https://www.gainmaps.com"), {
    headers: { accept },
  });
}

describe("markdown Accept returns the negotiated representation", () => {
  for (const path of MARKDOWN_PATHS) {
    it(`${path} returns markdown with cache-safe headers`, async () => {
      const response = middleware(request(path, "text/markdown"));
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toContain("text/markdown");
      expect(response.headers.get("vary")).toBe("Accept, Accept-Encoding");
      expect(await response.text()).toMatch(/# /m);
    });
  }
});
