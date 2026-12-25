"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { PhotoCredit } from "@/components/photo-pair";
import { RotationProgress } from "@/components/rotation-progress";
import { SeamComparePhoto } from "@/components/seam-compare";
import { PHOTO_HERO_SIZES, type Photo } from "@/lib/photos/catalog";
import { preloadPhoto } from "@/lib/preload-photo";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const ROTATION_MS = 7000;

type Props = {
  initialPhoto: Photo;
  photos?: readonly Photo[];
  className?: string;
  photoClassName?: string;
  priority?: boolean;
  sizes?: string;
};

function uniquePhotos(photos: readonly Photo[]): Photo[] {
  return [...new Map(photos.map((photo) => [photo.slug, photo])).values()];
}

/** True for an image that already failed, e.g. before hydration attached handlers. */
function isBroken(img: HTMLImageElement): boolean {
  return img.hasAttribute("src") && img.complete && img.naturalWidth === 0;
}

export function HeroPhotoRotator({ initialPhoto, photos, className, photoClassName, priority = false, sizes = PHOTO_HERO_SIZES }: Props) {
  // Always attached to the root <div> before effects run — never null in an effect.
  const rootRef = useRef<HTMLDivElement>(null!);
  const readySlugRef = useRef<string | null>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const candidates = useMemo(() => uniquePhotos([initialPhoto].concat(photos ?? [])), [initialPhoto, photos]);
  const [index, setIndex] = useState(0);
  const [inViewport, setInViewport] = useState(false);
  const [readySlug, setReadySlug] = useState<string | null>(null);
  const [failed, setFailed] = useState<ReadonlySet<string>>(new Set());

  const currentPhoto = candidates[index] ?? initialPhoto;
  const nextIndex = candidates
    .map((_, offset) => (index + 1 + offset) % candidates.length)
    .find((i) => candidates[i]!.slug !== currentPhoto.slug && !failed.has(candidates[i]!.slug)) ?? -1;
  const nextPhoto = candidates[nextIndex] ?? null;
  const currentFailed = failed.has(currentPhoto.slug);
  // A broken photo is replaced even under reduced motion: that is repair, not animation.
  const loadingNext = inViewport && nextPhoto != null && (!reducedMotion || currentFailed);
  const running = loadingNext && !reducedMotion;

  const markFailed = useCallback((slug: string) => setFailed((slugs) => new Set(slugs).add(slug)), []);

  useEffect(() => {
    setIndex(0);
    setFailed(new Set());
  }, [initialPhoto.slug]);

  useEffect(() => {
    readySlugRef.current = readySlug;
  }, [readySlug]);

  useEffect(() => {
    const node = rootRef.current;
    if (Array.from(node.querySelectorAll("img")).some(isBroken)) markFailed(initialPhoto.slug);
    if (typeof IntersectionObserver === "undefined") {
      setInViewport(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      setInViewport(Boolean(entry?.isIntersecting));
    }, { threshold: 0.2 });
    observer.observe(node);
    return () => observer.disconnect();
    // Mount only: later photos report failures through onErrorCapture.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setReadySlug(null);
    if (!loadingNext || !nextPhoto) return;

    let cancelled = false;
    void preloadPhoto(nextPhoto, sizes).then((loaded) => {
      if (cancelled) return;
      if (!loaded) markFailed(nextPhoto.slug);
      if (loaded) setReadySlug(nextPhoto.slug);
    });

    return () => {
      cancelled = true;
    };
  }, [nextPhoto, loadingNext, sizes, markFailed]);

  useEffect(() => {
    if (currentFailed && nextPhoto && readySlug === nextPhoto.slug) setIndex(nextIndex);
  }, [currentFailed, nextPhoto, nextIndex, readySlug]);

  useEffect(() => {
    if (!running || !nextPhoto) return;

    let frame = 0;
    let start = 0;
    const tick = (now: number) => {
      if (start === 0) start = now;
      const progress = Math.min(1, (now - start) / ROTATION_MS);
      fillRef.current?.style.setProperty("transform", `scaleX(${progress})`);

      if (progress >= 1 && readySlugRef.current === nextPhoto.slug) {
        setIndex(nextIndex);
        return;
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, nextPhoto, nextIndex]);

  return (
    <div ref={rootRef} className={className} onErrorCapture={() => markFailed(currentPhoto.slug)}>
      <div className="relative">
        <SeamComparePhoto photo={currentPhoto} width="100%" className={photoClassName} priority={priority} sizes={sizes} />
        {nextPhoto && !reducedMotion ? <RotationProgress fillRef={fillRef} /> : null}
      </div>
      <PhotoCredit photo={currentPhoto} />
    </div>
  );
}
