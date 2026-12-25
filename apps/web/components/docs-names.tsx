import { BookmarkIcon as BookmarkFilled } from "@/components/icons";
import { UltraIcon } from "@/components/ultra-icon";
import { BRAND_NAMES } from "@/lib/brand-names";
import { SECTION_ICON_CLS } from "@/lib/section-icon";

export function DocsNames() {
  return (
    <section id="names" className="scroll-mt-24 border-b border-[var(--border)] py-10">
      <div className="flex items-center gap-3">
        <span className={SECTION_ICON_CLS} aria-hidden>
          <UltraIcon size={16}><BookmarkFilled /></UltraIcon>
        </span>
        <h2 className="font-display text-2xl font-bold tracking-normal">Names</h2>
      </div>
      <div className="mt-5 grid gap-4 text-sm leading-7 text-[var(--muted)]">
        <p>
          Vendors, platforms, and standards each coined their own name for the same idea:
          brightness above SDR reference white, encoded so every app can still open the file.
        </p>
        <p>
          On a Mac, when the display raises brightness to show an HDR image, that path is
          Extended Dynamic Range (EDR). EDR is Apple&apos;s way of <em>displaying</em> brightness
          above SDR reference white. HDR describes the image content. They are not the same
          word, and they are often used interchangeably by mistake.
        </p>
        <p>
          An EDR JPEG is possible: it is usually called an HDR JPEG with a gain map. The file
          holds a normal SDR JPEG plus extra brightness data. Unsupported apps show the SDR
          layer. Editing or reexporting the image may strip the map. Apple calls the still-image
          system Adaptive HDR; Android and Google call the JPEG format Ultra HDR, the closest
          Android equivalent to an EDR JPEG. The cross-platform technical name is HDR gain map
          image.
        </p>
        <p>
          EDR lifts highlights, not the shadow floor. Blacks do not necessarily get blacker.
        </p>
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[540px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border)]">
              <th className="pb-2 pr-4 font-medium uppercase tracking-[0.08em] text-[var(--muted)]">Name</th>
              <th className="pb-2 pr-4 font-medium uppercase tracking-[0.08em] text-[var(--muted)]">Full form</th>
              <th className="pb-2 pr-4 font-medium uppercase tracking-[0.08em] text-[var(--muted)]">Platform</th>
              <th className="pb-2 font-medium uppercase tracking-[0.08em] text-[var(--muted)]">What it means</th>
            </tr>
          </thead>
          <tbody>
            {BRAND_NAMES.map((row) => (
              <tr key={row.name} className="border-b border-[var(--border)] last:border-b-0">
                <td className="py-2.5 pr-4 font-semibold text-[var(--foreground)]">{row.name}</td>
                <td className="py-2.5 pr-4 text-[var(--muted)]">{row.fullName}</td>
                <td className="py-2.5 pr-4 text-[var(--muted)]">{row.platform}</td>
                <td className="py-2.5 text-[var(--muted)]">{row.meaning}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
