import { NextResponse } from "next/server";
import { jsonOk, methodNotAllowed, preflight, withJsonErrors } from "@/lib/api-response";

function handleGet(): NextResponse {
  return jsonOk({
    endpoints: [
      { method: "GET", path: "/api/v1/photos", description: "List all photos" },
      { method: "GET", path: "/api/v1/photos/{slug}", description: "Get a photo by slug" },
      { method: "GET", path: "/api/v1/logos", description: "List all logos" },
      { method: "GET", path: "/api/v1/logos/{slug}", description: "Get a logo by slug" },
      { method: "GET", path: "/api/v1/version", description: "Get CLI version info" },
    ],
    spec: "/openapi.json",
    base: "/api/v1/",
  });
}

export const GET = withJsonErrors(handleGet);

const notAllowed = () => methodNotAllowed();
export const POST = notAllowed;
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;

export const OPTIONS = preflight;
