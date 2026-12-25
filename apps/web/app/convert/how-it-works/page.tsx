import { pageOpenGraph } from "@/lib/page-metadata";
import type { Metadata } from "next";
import {
  ArrowForwardIcon as ArrowRightFilled,
  LayersIcon as LayersFilled,
  SwapHorizIcon as TransferFilled,
} from "@/components/icons";
import { HowItWorksReference } from "@/components/how-it-works-reference";
import { PageChrome } from "@/components/page-chrome";
import { HOW_IT_WORKS_SECTIONS, PIPELINE_STEPS } from "@/lib/how-it-works";
import { SECTION_ICON_CLS } from "@/lib/section-icon";
import { UltraIcon } from "@/components/ultra-icon";
import { UltraWord } from "@/components/ultra-word";
import { TEXT_ULTRA_INTENSITY } from "@/lib/text-ultra";

export const metadata: Metadata = {
  title: "How it works · Gainmaps",
  description: "What changes in the image, the encoding pipeline, supported formats, privacy, and limits.",
  alternates: { canonical: "/convert/how-it-works" },
  openGraph: pageOpenGraph("/convert/how-it-works"),
};

export default function HowItWorksPage() {
  return (
    <main>
      <PageChrome />
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 pb-24 pt-10 sm:px-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:px-8">

        {/* Sidebar TOC */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <nav className="ultra-surface grid gap-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--panel)] p-2 text-sm">
            {HOW_IT_WORKS_SECTIONS.map(([label, href]) => (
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

          <div className="mt-4 grid gap-1 text-sm">
            <a
              href="/convert"
              className="flex items-center justify-between rounded-[calc(var(--radius)-2px)] px-3 py-2 text-[var(--accent)] transition hover:bg-[color-mix(in_srgb,var(--accent)_7%,transparent)]"
            >
              ← Back to convert
              <ArrowRightFilled aria-hidden size={14} />
            </a>
          </div>
        </aside>

        {/* Main article */}
        <article className="min-w-0">
          <header className="border-b border-[var(--border)] pb-10">
            <p className="mb-4 text-sm font-medium text-[var(--muted)]">Technical document</p>
            <h1 className="font-display max-w-4xl text-5xl font-bold leading-[1.03] tracking-normal sm:text-6xl">
              <UltraWord text="How it works" typeClassName="font-display max-w-4xl text-5xl font-bold leading-[1.03] tracking-normal sm:text-6xl" intensity={TEXT_ULTRA_INTENSITY} />
            </h1>
            <p className="mt-6 max-w-3xl text-base leading-7 text-[var(--muted)]">
              A gain map image carries two things: a standard SDR baseline every app can open, and a
              secondary brightness layer (the gain map) that HDR displays use to expand highlights
              past SDR reference white. Gainmaps synthesizes that second layer locally, in your
              browser, from the pixels you give it.
            </p>
          </header>

          {/* ── What changes ── */}
          <section id="what-changes" className="scroll-mt-24 border-b border-[var(--border)] py-10">
            <div className="flex items-center gap-3">
              <span className={SECTION_ICON_CLS} aria-hidden>
                <UltraIcon size={16}><LayersFilled /></UltraIcon>
              </span>
              <h2 className="font-display text-2xl font-bold tracking-normal">What changes</h2>
            </div>
            <div className="mt-5 grid gap-4 text-sm leading-7 text-[var(--muted)]">
              <p>
                The worker keeps your picture as the SDR base, brightens its highlights by the chosen
                gain, and writes one JPEG that carries both the base and the gain map. It opens
                normally in any JPEG viewer. Non-JPEG inputs are re-encoded as JPEG.
              </p>
              <p>
                This is not camera-scene HDR reconstruction. Without original HDR capture data, the
                tool synthesizes headroom from the SDR image. Compatible viewers (Apple Preview,
                Photos, Android Ultra HDR clients) can then expand the gain map on capable displays.
              </p>
            </div>
          </section>

          {/* ── Pipeline ── */}
          <section id="pipeline" className="scroll-mt-24 border-b border-[var(--border)] py-10">
            <div className="flex items-center gap-3">
              <span className={SECTION_ICON_CLS} aria-hidden>
                <UltraIcon size={16}><TransferFilled /></UltraIcon>
              </span>
              <h2 className="font-display text-2xl font-bold tracking-normal">Pipeline</h2>
            </div>
            <ol className="mt-5 grid gap-2">
              {PIPELINE_STEPS.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--panel-strong)] text-[10px] font-bold tabular-nums text-[var(--muted)]">
                    {i + 1}
                  </span>
                  <span className="text-sm leading-7 text-[var(--muted)]">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <HowItWorksReference />
        </article>
      </div>
    </main>
  );
}
