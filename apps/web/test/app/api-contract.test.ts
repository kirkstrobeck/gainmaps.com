import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

import * as catchAll from "@/app/api/[...path]/route";
import * as markdown from "@/app/api/markdown/route";
import * as photos from "@/app/api/photos/route";
import { CORS_HEADERS, preflight, withJsonErrors } from "@/lib/api-response";
import { middleware } from "@/middleware";

describe("API contract", () => {
  it("answers preflight with methods and headers on every route", () => {
    for (const options of [preflight, catchAll.OPTIONS, markdown.OPTIONS, photos.OPTIONS]) {
      const response = options();
      expect(response.status).toBe(204);
      expect(response.headers.get("access-control-allow-methods")).toBe("GET, HEAD, OPTIONS");
      expect(response.headers.get("access-control-allow-headers")).toBe("*");
    }
  });

  it("lets browsers read the version header", () => {
    expect(CORS_HEADERS["access-control-expose-headers"]).toBe("X-Api-Version");
  });

  it("returns the documented JSON error when a handler throws", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await withJsonErrors(() => {
      throw new Error("boom");
    })();
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: { code: "INTERNAL_ERROR", message: "internal server error", hint: expect.any(String) },
    });
    vi.restoreAllMocks();
  });
});

describe("markdown negotiation on pages without markdown", () => {
  it("serves the HTML page instead of a 404", () => {
    for (const path of ["/convert", "/text", "/logos/apple"]) {
      const response = middleware(new NextRequest(`https://www.gainmaps.com${path}`, { headers: { accept: "text/markdown" } }));
      expect(response.status).toBe(200);
      expect(response.headers.get("x-middleware-next")).toBe("1");
    }
  });
});

describe("appearance subdomains", () => {
  it("redirect to the canonical host with their mode", () => {
    for (const mode of ["light", "dark"]) {
      const response = middleware(new NextRequest("https://x.example/docs", { headers: { host: `${mode}.gainmaps.com` } }));
      expect(response.status).toBe(308);
      expect(response.headers.get("location")).toBe(`https://www.gainmaps.com/docs?mode=${mode}`);
    }
  });
});
