import { NextResponse } from "next/server";
import pkg from "../../../../../packages/gainmap/package.json";
import { INSTALL_COMMANDS } from "@/lib/install-commands";
import { jsonOk, methodNotAllowed, preflight, withJsonErrors } from "@/lib/api-response";

async function handleGet(): Promise<NextResponse> {
  return jsonOk({
    name: pkg.name,
    version: pkg.version,
    installCommands: INSTALL_COMMANDS,
    homebrewFormula: "kirkstrobeck/tap/gainmap",
  });
}

export const GET = withJsonErrors(handleGet);

const notAllowed = () => methodNotAllowed();
export const POST = notAllowed;
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;

export const OPTIONS = preflight;
