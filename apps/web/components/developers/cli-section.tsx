"use client";

import { REPO_URL } from "@/lib/repo";
import { TerminalIcon } from "@/components/icons";
import { CopyButton } from "@/components/copy-button";
import { CliExitCodes } from "@/components/developers/cli-exit-codes";
import { CLI_EXAMPLES, CLI_FLAGS } from "@/lib/cli-reference";
import gainmapPkg from "../../../../packages/gainmap/package.json";

const SECTION_ICON_CLS =
  "flex size-8 shrink-0 items-center justify-center rounded-[calc(var(--radius)-2px)] bg-[color-mix(in_srgb,var(--accent)_10%,var(--panel))] text-[var(--accent)]";

const CODE_CLS =
  "rounded bg-[var(--panel-strong)] px-1 py-0.5 font-mono text-[var(--foreground)]";

export function DevelopersCLISection() {
  return (
    <section id="cli" className="scroll-mt-24 border-b border-[var(--border)] py-10">
      <div className="flex items-center gap-3 flex-wrap">
        <span className={SECTION_ICON_CLS} aria-hidden>
          <TerminalIcon size={16} />
        </span>
        <h2 className="font-display text-2xl font-bold tracking-normal">CLI</h2>
        <span className="text-sm text-[var(--muted)]">
          v{gainmapPkg.version}{" "}·{" "}
          <a href={`${REPO_URL}/blob/main/packages/gainmap/CHANGELOG.md`} className="text-[var(--accent)] underline underline-offset-2 transition hover:opacity-75">
            Changelog
          </a>
        </span>
      </div>
      <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
        The <code className={CODE_CLS}>gainmap</code> CLI converts images to Ultra HDR JPEG gain
        maps (Google&apos;s format: hdrgm XMP and MPF, without ISO 21496-1 metadata). JPEG, PNG, WebP, and other inputs write a sibling JPEG by default
        (<code className={CODE_CLS}>photo.png</code> →{" "}
        <code className={CODE_CLS}>photo-gain.jpg</code>). Pass{" "}
        <code className={CODE_CLS}>-o filename.jpg</code> to choose a path, or{" "}
        <code className={CODE_CLS}>-i</code> to overwrite a JPEG original.
      </p>

      <div
        className="mt-6 rounded-[var(--radius)] border px-4 py-3 text-sm leading-7"
        style={{
          borderColor: "color-mix(in srgb, var(--accent) 22%, var(--border))",
          background: "color-mix(in srgb, var(--accent) 6%, var(--panel))",
        }}
      >
        <p className="font-medium text-[var(--foreground)]">Your original file is never modified unless you pass <code className="rounded bg-[var(--panel-strong)] px-1 py-0.5 font-mono">--in-place</code>.</p>
        <p className="mt-1 text-[var(--muted)]">
          Output writes to a sibling:{" "}
          <code className="rounded bg-[var(--panel-strong)] px-1 py-0.5 font-mono">photo.jpg</code>{" "}
          →{" "}
          <code className="rounded bg-[var(--panel-strong)] px-1 py-0.5 font-mono">photo-gain.jpg</code>.
          An existing output is skipped by default (<code className="rounded bg-[var(--panel-strong)] px-1 py-0.5 font-mono">--no-clobber</code>).
          Use{" "}
          <code className="rounded bg-[var(--panel-strong)] px-1 py-0.5 font-mono">--force</code>{" "}
          (<code className="rounded bg-[var(--panel-strong)] px-1 py-0.5 font-mono">-f</code>) to overwrite.
        </p>
      </div>

      <h3 className="mt-8 font-display text-lg font-semibold tracking-normal">Installation</h3>
      <div className="mt-3 grid grid-cols-1 gap-3">
        {[
          { label: "npm", cmd: "npm install -g gainmap" },
          { label: "Homebrew", cmd: "brew install kirkstrobeck/tap/gainmap" },
          { label: "curl", cmd: "curl -fsSL https://gainmaps.com/install.sh | sh" },
        ].map(({ label, cmd }) => (
          <div
            key={label}
            className="flex items-center justify-between gap-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--panel)] px-4 py-2.5"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-16 shrink-0 text-xs font-medium text-[var(--muted)]">{label}</span>
              <code className="flex-1 truncate font-mono text-sm text-[var(--foreground)]">{cmd}</code>
            </div>
            <CopyButton
              text={cmd}
              analyticsLabel="developer_install_command"
              analyticsProperties={{ install_method: label.toLowerCase(), surface: "developers_cli" }}
            />
          </div>
        ))}
      </div>

      <h3 className="mt-8 font-display text-lg font-semibold tracking-normal">Flags</h3>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[540px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border)]">
              <th className="pb-2 pr-4 font-medium uppercase tracking-[0.08em] text-[var(--muted)]">Flag</th>
              <th className="pb-2 font-medium uppercase tracking-[0.08em] text-[var(--muted)]">Description</th>
            </tr>
          </thead>
          <tbody className="text-[var(--muted)]">
            {CLI_FLAGS.map(([flag, desc]) => (
              <tr key={flag} className="border-b border-[var(--border)] last:border-b-0">
                <td className="py-2 pr-4 font-mono font-medium text-[var(--foreground)] whitespace-nowrap">{flag}</td>
                <td className="py-2 leading-6">{desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <CliExitCodes />

      <h3 className="mt-8 font-display text-lg font-semibold tracking-normal">File-type contract</h3>
      <div className="mt-3 grid gap-3 text-sm leading-7 text-[var(--muted)]">
        <p>
          By default, every input writes a sibling Ultra HDR JPEG (e.g.{" "}
          <code className={CODE_CLS}>photo.jpg</code> →{" "}
          <code className={CODE_CLS}>photo-gain.jpg</code>; non-JPEG inputs also become{" "}
          <code className={CODE_CLS}>.jpg</code>).
        </p>
        <p>
          Pass <code className={CODE_CLS}>--out dest.webp</code> (or another known extension) to
          write that format via sharp, or use a directory{" "}
          <code className={CODE_CLS}>--out</code> with{" "}
          <code className={CODE_CLS}>--out-type</code>.{" "}
          <code className={CODE_CLS}>jpg</code>/<code className={CODE_CLS}>jpeg</code> still
          embed a gain map; PNG and WebP keep alpha. HEIC/HEIF/SVG are input only. Unknown flags exit 2 as unsupported option.
        </p>
      </div>

      <h3 className="mt-8 font-display text-lg font-semibold tracking-normal">Examples</h3>
      <div className="mt-3 grid grid-cols-1 gap-2">
        {CLI_EXAMPLES.map(([label, cmd]) => (
          <div
            key={label}
            className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--panel)] px-4 py-3"
          >
            <div className="flex items-center justify-between">
              <p className="mb-1 text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--muted)]">{label}</p>
              <CopyButton text={cmd} />
            </div>
            <code className="font-mono text-sm text-[var(--foreground)]">{cmd}</code>
          </div>
        ))}
      </div>
    </section>
  );
}
