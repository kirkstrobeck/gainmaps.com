import { NextResponse } from "next/server";

export const MARKDOWN_NOT_FOUND = `# 404 — Page not found

This path does not exist on Gainmaps.

## Where to look next

- [Home](/)
- [Gallery](/photos)
- [Developers](/developers)
- [Docs](/docs)
- [OpenAPI spec](/openapi.json)
- [Sitemap](/sitemap.xml)
- [Agent index](/llms.txt)
`;

export function markdownResponse(body: string, status: number): NextResponse {
  return new NextResponse(body, {
    status,
    headers: { "content-type": "text/markdown; charset=utf-8", vary: "Accept, Accept-Encoding" },
  });
}
