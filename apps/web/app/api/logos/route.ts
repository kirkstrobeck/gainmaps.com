import { NextResponse } from "next/server";
import { COMPANIES } from "@/lib/logos/companies";
import { jsonOk, methodNotAllowed, preflight, withJsonErrors } from "@/lib/api-response";

async function handleGet(): Promise<NextResponse> {
  const data = COMPANIES.map((company) => ({
    rank: company.rank,
    name: company.name,
    slug: company.slug,
    svgPath: company.svgPath,
    gainmapPath: company.gainmapPath,
  }));
  return jsonOk(data);
}

export const GET = withJsonErrors(handleGet);

const notAllowed = () => methodNotAllowed();
export const POST = notAllowed;
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;

export const OPTIONS = preflight;
