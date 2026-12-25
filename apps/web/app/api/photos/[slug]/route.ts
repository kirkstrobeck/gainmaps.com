import { NextResponse } from "next/server";
import { photoBySlug, photoAbsoluteUrl, photoStandardSrc, photoGainmapSrc } from "@/lib/photos/catalog";
import { jsonOk, jsonNotFound, methodNotAllowed, preflight, withJsonErrors } from "@/lib/api-response";

async function handleGet(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
): Promise<NextResponse> {
  const { slug } = await params;
  const photo = photoBySlug(slug);
  if (!photo) return jsonNotFound("photo", slug);
  return jsonOk({
    id: photo.id,
    slug: photo.slug,
    alt: photo.alt,
    width: photo.width,
    height: photo.height,
    photographer: photo.photographer,
    photographerUrl: photo.photographerUrl,
    photoUrl: photo.photoUrl,
    standardSrc: photoAbsoluteUrl(photoStandardSrc(photo, 1280)),
    gainmapSrc: photoAbsoluteUrl(photoGainmapSrc(photo)),
  });
}

export const GET = withJsonErrors(handleGet);

const notAllowed = () => methodNotAllowed();
export const POST = notAllowed;
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;

export const OPTIONS = preflight;
