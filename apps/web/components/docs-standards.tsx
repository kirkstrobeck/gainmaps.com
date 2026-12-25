import { BoltIcon as LightningFilled, OpenInNewIcon as ExternalLinkFilled } from "@/components/icons";
import { UltraIcon } from "@/components/ultra-icon";
import { resources } from "@/lib/docs-resources";
import { SECTION_ICON_CLS } from "@/lib/section-icon";

export function DocsStandards() {
  return (
    <section id="standards" className="scroll-mt-24 py-10">
      <div className="flex items-center gap-3">
        <span className={SECTION_ICON_CLS} aria-hidden>
          <UltraIcon size={16}><LightningFilled /></UltraIcon>
        </span>
        <h2 className="font-display text-2xl font-bold tracking-normal">Standards</h2>
      </div>
      <div className="mt-5 grid gap-3">
        {resources.map(([label, href, detail]) => (
          <a
            key={href}
            href={href}
            target="_blank"
            rel="noreferrer"
            className="ultra-surface grid gap-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--panel)] px-4 py-3 transition hover:border-[var(--accent)]"
          >
            <span className="flex items-center gap-2 text-sm font-medium text-[var(--foreground)]">
              {label}
              <ExternalLinkFilled aria-hidden size={14} />
            </span>
            <span className="text-sm leading-6 text-[var(--muted)]">{detail}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
