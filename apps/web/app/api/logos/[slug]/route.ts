import { NextResponse } from "next/server";
import { companyBySlug } from "@/lib/logos/companies";
import { jsonOk, jsonNotFound, methodNotAllowed, preflight, withJsonErrors } from "@/lib/api-response";

async function handleGet(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
): Promise<NextResponse> {
  const { slug } = await params;
  const company = companyBySlug(slug);
  if (!company) return jsonNotFound("logo", slug);
  return jsonOk({ rank: company.rank, name: company.name, slug: company.slug, svgPath: company.svgPath, gainmapPath: company.gainmapPath });
}

export const GET = withJsonErrors(handleGet);

const notAllowed = () => methodNotAllowed();
export const POST = notAllowed;
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;

export const OPTIONS = preflight;
