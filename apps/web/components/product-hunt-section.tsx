import { ThumbUpIcon } from "@/components/icons";
import { UltraIcon } from "@/components/ultra-icon";
import { PRODUCT_HUNT_URL } from "@/lib/product-hunt";

export function ProductHuntSection() {
  return (
    <section className="border-t border-[var(--border)] pt-12">
      <div className="flex items-start gap-4">
        <UltraIcon size={28}>
          <ThumbUpIcon />
        </UltraIcon>
        <div className="grid gap-2">
          <p className="font-display text-base font-bold text-[var(--foreground)]">
            Upvote on Product Hunt
          </p>
          <p className="text-sm text-[var(--muted)]">
            Upvotes help designers and photographers find it.
          </p>
          <a
            href={PRODUCT_HUNT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex w-fit items-center gap-2 rounded-[var(--radius)] border border-[#da552f]/60 bg-[color-mix(in_srgb,#da552f_14%,var(--panel))] px-4 py-2 text-sm font-semibold text-[#ff8a3d] transition hover:border-[#da552f] hover:bg-[color-mix(in_srgb,#da552f_20%,var(--panel))] hover:text-[#ff9f5a]"
            aria-label="Upvote on Product Hunt"
          >
            View on Product Hunt →
          </a>
        </div>
      </div>
    </section>
  );
}
