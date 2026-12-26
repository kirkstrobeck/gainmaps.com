import {
  photoGainmapSrc,
  photoStandardSrc,
  type Photo,
} from "@/lib/photos/catalog";
import { heroGainmapSrcset, heroStandardSrcset } from "@/lib/photos/hero-srcset";

function preloadImage(src: string, srcSet: string, sizes: string): Promise<boolean> {
  // Only called from a client effect, which never runs server-side — window always exists here.
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = (loaded: boolean) => {
      if (settled) return;
      settled = true;
      resolve(loaded);
    };
    const finishFromSize = () => finish(img.naturalWidth > 0);

    img.onload = finishFromSize;
    img.onerror = () => finish(false);
    img.decoding = "async";
    img.srcset = srcSet;
    img.sizes = sizes;
    img.src = src;

    // A rejected decode() is not proof of a broken file; onerror reports those.
    if (typeof img.decode === "function") void img.decode().then(finishFromSize, () => undefined);
    if (img.complete) finishFromSize();
  });
}

/** For the home page hero rotation. Resolves true only when both halves of the pair loaded. */
export function preloadPhoto(photo: Photo, sizes: string): Promise<boolean> {
  return Promise.all([
    preloadImage(photoStandardSrc(photo, 1280), heroStandardSrcset(photo), sizes),
    preloadImage(photoGainmapSrc(photo, 1280), heroGainmapSrcset(photo), sizes),
  ]).then((results) => results.every(Boolean));
}
