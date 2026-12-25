import { pageOpenGraph } from "@/lib/page-metadata";
import type { Metadata } from "next";
import {
  ArrowForwardIcon as ArrowRightFilled,
  LightModeIcon as SunFilled,
} from "@/components/icons";

import { DocsNames } from "@/components/docs-names";
import { DocsStandards } from "@/components/docs-standards";
import { PageChrome } from "@/components/page-chrome";
import { SECTION_ICON_CLS } from "@/lib/section-icon";
import { UltraIcon } from "@/components/ultra-icon";
import { UltraWord } from "@/components/ultra-word";
import { TEXT_ULTRA_INTENSITY } from "@/lib/text-ultra";

export const metadata: Metadata = {
  title: "Docs",
  description:
    "Terminology, standards, and gain-map concepts: EDR vs HDR, ISO 21496-1, Android Ultra HDR, Apple Adaptive HDR, and CSS Color HDR.",
  alternates: { canonical: "/docs" },
  openGraph: pageOpenGraph("/docs"),
};

const sections = [
  ["Names", "#names"],
  ["Gain", "#gain"],
  ["Standards", "#standards"],
];

export default function Base() {
  return (
    <main>
      <PageChrome />
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 pb-24 pt-10 sm:px-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:px-8">

        {/* Sidebar TOC */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <nav className="ultra-surface grid gap-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--panel)] p-2 text-sm">
            {sections.map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="flex items-center justify-between rounded-[calc(var(--radius)-2px)] px-3 py-2 text-[var(--muted)] transition hover:bg-[var(--panel-strong)] hover:text-[var(--foreground)]"
              >
                {label}
                <ArrowRightFilled aria-hidden size={14} />
              </a>
            ))}
          </nav>

          {/* Try it links */}
          <div className="mt-4 grid gap-1 text-sm">
            <p className="px-3 py-1 text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--muted)]">
              Try it
            </p>
            {[
              ["/convert", "Convert a photo"],
              ["/photos", "Browse HDR photos"],
              ["/logos", "Browse logos"],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="flex items-center justify-between rounded-[calc(var(--radius)-2px)] px-3 py-2 text-[var(--accent)] transition hover:bg-[color-mix(in_srgb,var(--accent)_7%,transparent)]"
              >
                {label}
                <ArrowRightFilled aria-hidden size={14} />
              </a>
            ))}
          </div>
        </aside>

        {/* Main article */}
        <article className="min-w-0">
          <header className="border-b border-[var(--border)] pb-10">
            <p className="mb-4 text-sm font-medium text-[var(--muted)]">Technical document</p>
            <h1 className="font-display max-w-4xl text-5xl font-bold leading-[1.03] tracking-normal sm:text-6xl">
              <UltraWord text="Ultra HDR reference" typeClassName="font-display max-w-4xl text-5xl font-bold leading-[1.03] tracking-normal sm:text-6xl" intensity={TEXT_ULTRA_INTENSITY} />
            </h1>
            <p className="mt-6 max-w-3xl text-base leading-7 text-[var(--muted)]">
              Quick reference for the terminology, gain-map concepts, and standards behind Ultra HDR
              images — EDR vs HDR, Android Ultra HDR (free format spec), Apple Adaptive HDR, CSS Color HDR, and ISO 21496-1.
            </p>
          </header>

          <DocsNames />

          {/* ── Gain ── */}
          <section id="gain" className="scroll-mt-24 border-b border-[var(--border)] py-10">
            <div className="flex items-center gap-3">
              <span className={SECTION_ICON_CLS} aria-hidden>
                <UltraIcon size={16}><SunFilled /></UltraIcon>
              </span>
              <h2 className="font-display text-2xl font-bold tracking-normal">Gain</h2>
            </div>
            <div className="mt-5 grid gap-4 text-sm leading-7 text-[var(--muted)]">
              <p>
                Gain is the maximum HDR/SDR brightness ratio written into the file. The browser
                converter&apos;s slider runs from 2.00× to 6.00× and starts at 6.00×. The installable
                CLI (1.1.0) defaults to <code className="font-mono">--boost 0.5</code>, about 3.34×.
                Lower values are subtler; higher values push brighter highlights on HDR displays.
              </p>
              <p>
                Ultra is on by default: the page sets CSS{" "}
                <code className="rounded bg-[var(--panel-strong)] px-1 py-0.5 font-mono text-[var(--foreground)]">dynamic-range-limit</code>{" "}
                so gain map photos and{" "}
                <code className="rounded bg-[var(--panel-strong)] px-1 py-0.5 font-mono text-[var(--foreground)]">color-hdr()</code>{" "}
                accents can reach past SDR reference white. Add{" "}
                <code className="font-mono">?ultra=off</code> to an address to hold the site to
                standard range. See how it looks on{" "}
                <a href="/text" className="text-[var(--accent)] underline underline-offset-2 transition hover:opacity-75">
                  the Ultra text demo →
                </a>
              </p>
              <p>
                Gainmaps writes Ultra HDR JPEG (Google's gain map format: hdrgm XMP and MPF). ISO 21496-1 is the cross-vendor standard for the same
                idea; files from this site and the CLI do not carry its metadata.
              </p>
            </div>
          </section>

          <DocsStandards />
        </article>
      </div>
    </main>
  );
}
