import { NextResponse } from "next/server";

export const CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-expose-headers": "X-Api-Version",
  "cache-control": "public, max-age=3600, stale-while-revalidate=86400",
  "x-api-version": "1.1.0",
} as const;

export const ALLOWED_METHODS = "GET, HEAD, OPTIONS";

export type ApiError = { error: { code: string; message: string; hint: string } };

export function jsonOk<T>(data: T): NextResponse<T> {
  return NextResponse.json(data, { headers: CORS_HEADERS });
}

export function jsonNotFound(resource: string, slug: string): NextResponse<ApiError> {
  return NextResponse.json(
    { error: { code: "NOT_FOUND", message: `${resource} "${slug}" not found`, hint: `GET /api/${resource.toLowerCase()}s for the full list` } },
    { status: 404, headers: CORS_HEADERS },
  );
}

export function methodNotAllowed(allowed = ALLOWED_METHODS): NextResponse<ApiError> {
  return NextResponse.json(
    { error: { code: "METHOD_NOT_ALLOWED", message: "method not allowed", hint: `allowed: ${allowed}` } },
    { status: 405, headers: { ...CORS_HEADERS, allow: allowed } },
  );
}

/** CORS preflight: browsers need the methods and headers, not only the origin. */
export function preflight(): Response {
  return new Response(null, {
    status: 204,
    headers: {
      ...CORS_HEADERS,
      allow: ALLOWED_METHODS,
      "access-control-allow-methods": ALLOWED_METHODS,
      "access-control-allow-headers": "*",
      "access-control-max-age": "86400",
    },
  });
}

/** The spec promises a JSON 500 in the Error shape; this is what produces it. */
export function withJsonErrors<A extends unknown[]>(handler: (...args: A) => Response | Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (error) {
      console.error(error);
      return NextResponse.json(
        { error: { code: "INTERNAL_ERROR", message: "internal server error", hint: "retry the request; GET /api/version checks availability" } },
        { status: 500, headers: { ...CORS_HEADERS, "cache-control": "no-store" } },
      );
    }
  };
}
