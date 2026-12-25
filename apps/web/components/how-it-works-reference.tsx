import { LockIcon as LockFilled, PhotoIcon as PicFilled, VerifiedUserIcon as ShieldFilled } from "@/components/icons";
import { UltraIcon } from "@/components/ultra-icon";
import { FORMAT_SENTENCE } from "@/lib/accepted-files";
import { SECTION_ICON_CLS } from "@/lib/section-icon";

export function HowItWorksReference() {
  return (
    <>
      {/* ── Formats ── */}
      <section id="formats" className="scroll-mt-24 border-b border-[var(--border)] py-10">
        <div className="flex items-center gap-3">
          <span className={SECTION_ICON_CLS} aria-hidden>
            <UltraIcon size={16}><PicFilled /></UltraIcon>
          </span>
          <h2 className="font-display text-2xl font-bold tracking-normal">Formats</h2>
        </div>
        <div className="mt-5 grid gap-4 text-sm leading-7 text-[var(--muted)]">
          <p>
            <span className="font-medium text-[var(--foreground)]">Input:</span>{" "}
            {FORMAT_SENTENCE}. GIF uses its first frame only, and animated SVG is frozen to a
            keyframe before encoding.
          </p>
          <p>
            <span className="font-medium text-[var(--foreground)]">Output:</span>{" "}
            an Ultra HDR JPEG (Google's gain map format: hdrgm XMP and MPF) named{" "}
            <code className="rounded bg-[var(--panel-strong)] px-1 py-0.5 font-mono text-[var(--foreground)]">*-gainmap.jpg</code>{" "}
            (a <code className="font-mono">.jpeg</code> input keeps that extension). It does not
            carry ISO 21496-1 metadata.
          </p>
        </div>
      </section>

      {/* ── Privacy ── */}
      <section id="privacy" className="scroll-mt-24 border-b border-[var(--border)] py-10">
        <div className="flex items-center gap-3">
          <span className={SECTION_ICON_CLS} aria-hidden>
            <UltraIcon size={16}><ShieldFilled /></UltraIcon>
          </span>
          <h2 className="font-display text-2xl font-bold tracking-normal">Privacy</h2>
        </div>
        <div className="mt-5 grid gap-4 text-sm leading-7 text-[var(--muted)]">
          <p>
            Your images never leave the browser. The service worker encodes locally and returns a
            downloadable file, and there is no upload endpoint. Closing the tab discards all
            in-memory results.
          </p>
          <div
            className="flex items-start gap-3 rounded-[var(--radius)] border px-4 py-3"
            style={{
              borderColor: "color-mix(in srgb, var(--accent) 22%, var(--border))",
              background: "color-mix(in srgb, var(--accent) 6%, var(--panel))",
            }}
          >
            <UltraIcon size={16} className="mt-0.5 shrink-0 text-[var(--accent)]">
              <LockFilled />
            </UltraIcon>
            <p className="text-[var(--muted)]">
              The site does collect usage analytics, such as file count, size and type and the
              gain you pick, but never file names or image contents. See the{" "}
              <a href="/privacy" className="underline underline-offset-2">privacy page</a>. A
              converter that has already converted a file keeps working if the connection drops;
              opening or reloading the page needs a connection.
            </p>
          </div>
        </div>
      </section>

      {/* ── Limits ── */}
      <section id="limits" className="scroll-mt-24 py-10">
        <h2 className="font-display text-2xl font-bold tracking-normal">Limits</h2>
        <div className="mt-5 grid gap-4 text-sm leading-7 text-[var(--muted)]">
          <p>
            Very large images may be slow to encode in-browser; the worker is single-threaded per
            file. Animated GIF only encodes the first frame. Gain-map appearance varies by viewer software and display peak luminance:
            the same file looks different on an iPhone XDR versus an SDR monitor.
          </p>
        </div>
      </section>
    </>
  );
}
