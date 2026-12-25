/* Ultra mode by Kirk Strobeck */
export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import { HomeDropZone } from "@/components/home-drop-zone";
import { SiteNav } from "@/components/site-nav";
import { PHOTOS, photoGainmapSrc } from "@/lib/photos/catalog";
import { HeroSection } from "@/components/hero-section";
import { HomeDevelopersSection } from "@/components/home-developers-section";
import { ProductHuntSection } from "@/components/product-hunt-section";
import { ImageProofSection } from "@/components/image-proof-section";
import { COMPANIES } from "@/lib/logos/companies";
import { headers, cookies } from "next/headers";
import { shuffle } from "@/lib/shuffle";

export const metadata: Metadata = {
  title: "Gainmaps · HDR gain map image converter",
  description: "Convert photos to HDR gain map images instantly in your browser. Local and private — no upload, no server.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    images: [{ url: photoGainmapSrc(PHOTOS[0]!), width: 1280, height: 640 }],
  },
};

type Search = { [key: string]: string | string[] | undefined };

export default async function Base({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  await searchParams;
  const reqHeaders = await headers();
  const heroSlug = reqHeaders.get("x-hero-photo-slug");
  const cookieStore = await cookies();
  const lastPhotoSlug = heroSlug ?? cookieStore.get("last-photo")?.value;
  const pool = lastPhotoSlug ? PHOTOS.filter((p) => p.slug !== lastPhotoSlug) : PHOTOS;
  const foundBySlug = heroSlug ? PHOTOS.find((p) => p.slug === heroSlug) : null;
  const poolPhoto = pool[Math.floor(Math.random() * pool.length)];
  /* v8 ignore next */
  const comparePhoto = foundBySlug ?? poolPhoto ?? PHOTOS[0]!;
  const available = PHOTOS.filter((p) => p !== comparePhoto);
  const shuffledAvailable = shuffle(available);
  const PHOTO_PEEK = shuffledAvailable.slice(0, 3);
  const HERO_ROTATION = [comparePhoto, ...shuffledAvailable.slice(0, 8)];

  return (
    <main>
      <SiteNav />

      {/* ── Above the fold: Hero with photo ── */}
      <HeroSection comparePhoto={comparePhoto} rotationPhotos={HERO_ROTATION} />

      {/* ── Convert your image ── */}
      <section className="border-b border-[var(--border)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold">Convert your image</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
            Drop any photo or logo. We add a gain map layer and return it to you instantly — same file format, no upload, no account, no registration. Completely private, runs in your browser.
          </p>
          <div className="mt-6 w-full">
            <HomeDropZone label="INSTANT IN BROWSER" />
          </div>
          <p className="mt-4 text-sm text-[var(--muted)]">
            Make your logo or photos look spectacular on HDR displays. <span className="text-[var(--foreground)] font-medium">Be the hero at your company.</span>
          </p>
        </div>
      </section>

      <div>
        <div className="mx-auto max-w-7xl space-y-20 px-4 pb-24 pt-6 sm:px-6 lg:px-8">
          {/* ── Logo + Photo proof ── */}
          <ImageProofSection
            logos={COMPANIES.slice(0, 3)}
            photos={PHOTO_PEEK}
          />

          {/* ── HDR primer ── */}
          <section className="border-t border-[var(--border)] pt-12">
            <h2 className="font-display text-2xl font-bold">
              What is a gain map image?
            </h2>
            <div className="mt-6 grid gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
              <div className="grid gap-4 text-sm leading-7 text-[var(--muted)]">
                <p>
                  HDR is an expanded brightness range: image highlights can sit above the SDR ceiling. A gain map image encodes a normal SDR image plus a secondary brightness map. Unsupported apps render the SDR layer and ignore the rest.
                </p>
                <p>
                  EDR is Apple&apos;s term for <em>displaying</em> brightness above SDR reference white. HDR describes the image content. They are not the same word and are often misused interchangeably.
                </p>
                <p>
                  The cross-platform technical name is <strong className="text-[var(--foreground)]">HDR gain map image</strong>. Consumer brands include Adaptive HDR (Apple) and Ultra HDR (Android/Google). This site encodes those files locally in the browser. No upload, no server.
                </p>
                <p className="text-xs leading-6">
                  Blacks do not necessarily get blacker. EDR lifts highlights, not the shadow floor.
                </p>
                <p>
                  <a href="/docs" className="text-[var(--accent)] underline underline-offset-2 transition hover:opacity-75">
                    Learn more in /docs →
                  </a>
                </p>
              </div>

              <aside
                className="self-start rounded-[var(--radius)] border px-5 py-4 text-sm leading-6"
                style={{
                  borderColor: "color-mix(in srgb, var(--accent) 22%, var(--border))",
                  background: "color-mix(in srgb, var(--accent) 6%, var(--panel))",
                }}
              >
                <p className="font-semibold text-[var(--foreground)]">Monitor note</p>
                <p className="mt-2 text-[var(--muted)]">
                  Ultra paints past SDR reference white. On an HDR display (Apple XDR, Android Ultra HDR, or Windows Advanced Color), the effect is visible. On an SDR monitor it renders as ordinary white. That is expected, not a bug.
                </p>
              </aside>
            </div>
          </section>

          <HomeDevelopersSection />
          <ProductHuntSection />
        </div>
      </div>
    </main>
  );
}
