import { companyBySlug } from "@/lib/logos/companies";
import { photoBySlug } from "@/lib/photos/catalog";

/** Pages that exist only as HTML. A test keeps this in step with `app/`. */
export const HTML_ONLY_PATHS = new Set(["/appearance", "/convert", "/convert/how-it-works", "/text"]);

export function isHtmlPage(pathname: string): boolean {
  const path = pathname.replace(/(.)\/$/, "$1");
  if (HTML_ONLY_PATHS.has(path)) return true;
  const [, section, slug, rest] = path.split("/");
  if (!slug || rest !== undefined) return false;
  if (section === "photos") return Boolean(photoBySlug(slug));
  return section === "logos" && Boolean(companyBySlug(slug));
}
