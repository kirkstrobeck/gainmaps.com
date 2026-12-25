import { NextRequest, NextResponse } from "next/server";

const CANONICAL_HOST = "www.gainmaps.com";

export function hostName(header: string): string {
  return header.split(":")[0]?.toLowerCase() ?? "";
}

export function redirectToCanonical(request: NextRequest, hostname: string): NextResponse | null {
  const mode = /^(light|dark)\./i.exec(hostname)?.[1]?.toLowerCase();
  if (!mode) return null;
  const dest = request.nextUrl.clone();
  dest.protocol = "https:";
  dest.port = "";
  dest.hostname = CANONICAL_HOST;
  dest.searchParams.set("mode", mode);
  return NextResponse.redirect(dest, 308);
}
