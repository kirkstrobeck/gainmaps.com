import { NextResponse } from "next/server";
import { PHOTOS, photoAbsoluteUrl, photoStandardSrc, photoGainmapSrc } from "@/lib/photos/catalog";
import { jsonOk, methodNotAllowed, preflight, withJsonErrors } from "@/lib/api-response";

async function handleGet(): Promise<NextResponse> {
  const data = PHOTOS.map((photo) => ({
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
