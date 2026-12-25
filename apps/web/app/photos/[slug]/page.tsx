// Server-render on request — static prerender fails in this container due to
// a React module null issue in the server bundle during SSG.
export const dynamic = "force-dynamic";

import { pageOpenGraph } from "@/lib/page-metadata";
import Link from "next/link";
import { preload } from "react-dom";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowBackIcon as ArrowLeftFilled } from "@/components/icons";
import { UltraWord } from "@/components/ultra-word";
import { TEXT_ULTRA_INTENSITY } from "@/lib/text-ultra";

import { PageChrome } from "@/components/page-chrome";
import { PhotoCredit } from "@/components/photo-pair";
import { Fact, NeighbourLink } from "@/components/photo-detail-parts";
import { SeamComparePhoto } from "@/components/seam-compare";
import { UltraIcon } from "@/components/ultra-icon";
import { PHOTOS, photoBySlug, photoGainmapSrc, photoGainmapSrcset, type Photo } from "@/lib/photos/catalog";
import { photoIntrinsicSize } from "@/lib/photos/photo-intrinsic";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams(): { slug: string }[] {
  return PHOTOS.map((photo) => ({ slug: photo.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const photo = photoBySlug((await params).slug);
  if (!photo) return { title: "Photos · Gainmaps" };

  return {
    title: `${photo.alt} · Photos · Gainmaps`,
    description: `${photo.alt} by ${photo.photographer}. Standard Unsplash SDR beside an Ultra HDR gain map.`,
    alternates: { canonical: `/photos/${photo.slug}` },
    openGraph: pageOpenGraph(`/photos/${photo.slug}`, {
      url: photoGainmapSrc(photo),
      ...photoIntrinsicSize(photo),
    }),
  };
}

export default async function Base({ params }: Params) {
  const photo = photoBySlug((await params).slug);
  if (!photo) notFound();

  preload(photoGainmapSrc(photo), {
    as: "image",
    fetchPriority: "high",
    imageSrcSet: photoGainmapSrcset(photo),
    imageSizes: "(min-width: 1024px) 1024px, 100vw",
  });

  const neighbours = surrounding(photo.slug);
  const size = photoIntrinsicSize(photo);
  const ratio = size.width / size.height;

  return (
    <main>
      <PageChrome />
      <div className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 lg:px-8">
        <Link
          className="inline-flex items-center gap-2 rounded-[var(--radius)] px-2 py-1 text-sm text-[var(--muted)] transition hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] -ml-2"
          href="/photos"
        >
          <UltraIcon size={14}>
            <ArrowLeftFilled />
          </UltraIcon>
          All photos
        </Link>

        <header className="mt-6 border-b border-[var(--border)] pb-8">
          <p className="mb-3 text-sm text-[var(--muted)]">{photo.photographer}</p>
          <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-normal sm:text-5xl">
            <UltraWord text={photo.alt} typeClassName="font-display text-4xl font-bold leading-[1.08] tracking-normal sm:text-5xl" intensity={TEXT_ULTRA_INTENSITY} />
          </h1>
        </header>

        {/* Photo proof — no heavy card chrome, let images breathe */}
        <section className="mt-10">
          {/* The instrument's layers are absolute, so this box is what gives it a height. */}
          <div className="mx-auto w-full" style={{ aspectRatio: ratio, maxWidth: `calc(80vh * ${ratio})` }}>
            <SeamComparePhoto photo={photo} width="100%" height="100%" priority sizes="(min-width: 1024px) 1024px, 100vw" />
          </div>
          <div className="mt-4">
            <PhotoCredit photo={photo} />
          </div>
          <p className="mt-5 max-w-2xl text-sm leading-6 text-[var(--muted)]">
            Drag the seam — left of it is the SDR base (dynamic-range-limit: standard), right of it
            is the same JPEG decoded as an Ultra HDR gain map. Both use the same width-capped JPEGs
            so resolution and codec match exactly.
          </p>
        </section>

        {/* File facts */}
        <dl className="mt-8 grid gap-px overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--border)] text-sm sm:grid-cols-2">
          <Fact label="Gain map" value={photoGainmapSrc(photo)} href={photoGainmapSrc(photo)} />
          <Fact label="Unsplash original" value={photo.photoUrl} href={photo.photoUrl} />
        </dl>

        {/* Neighbour navigation */}
        <nav
          className="mt-8 flex items-center justify-between gap-4 border-t border-[var(--border)] pt-6 text-sm"
          aria-label="Photo navigation"
        >
          <NeighbourLink photo={neighbours.previous} direction="prev" />
          <NeighbourLink photo={neighbours.next} direction="next" />
        </nav>
      </div>
    </main>
  );
}

function surrounding(slug: string) {
  const index = PHOTOS.findIndex((photo) => photo.slug === slug);
  return { previous: PHOTOS[index - 1], next: PHOTOS[index + 1] };
}
