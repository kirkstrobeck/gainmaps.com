import { NextResponse } from "next/server";
import { buildOpenApiSpec } from "@/lib/openapi-spec";
import { preflight, withJsonErrors, CORS_HEADERS } from "@/lib/api-response";

async function handleGet(): Promise<NextResponse> {
  return NextResponse.json(buildOpenApiSpec(), {
    headers: {
      ...CORS_HEADERS,
      "cache-control": "public, max-age=86400",
    },
  });
}

export const GET = withJsonErrors(handleGet);

export const OPTIONS = preflight;
