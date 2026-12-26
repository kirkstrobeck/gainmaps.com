import { describe, expect, it } from "vitest";

import { MARKDOWN_PATHS } from "@/lib/page-markdown";
import nextConfig from "@/next.config";

const ROUTER_TOKENS = ["rsc", "next-router-state-tree", "next-router-prefetch", "next-router-segment-prefetch"];

describe("HTML Vary for pages with a markdown version", () => {
  it("adds Accept beside every router token, on exactly those pages", async () => {
    const rules = (await nextConfig.headers!()).filter((rule) => rule.headers.some((header) => header.key === "Vary"));
    expect(rules.map((rule) => rule.source)).toEqual([...MARKDOWN_PATHS]);
    for (const rule of rules) {
      expect(rule.headers[0]!.value.split(", ")).toEqual([...ROUTER_TOKENS, "Accept"]);
    }
  });
});
