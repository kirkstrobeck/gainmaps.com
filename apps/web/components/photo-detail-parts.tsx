import { ArrowBackIcon as ArrowLeftFilled, ArrowForwardIcon as ArrowRightFilled } from "@/components/icons";
import { UltraIcon } from "@/components/ultra-icon";
import type { Photo } from "@/lib/photos/catalog";

export function Fact({ label, value, href }: { label: string; value: string; href: string }) {
  return (
    <div className="min-w-0 bg-[var(--panel)] px-4 py-3">
      <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--muted)]">
        {label}
      </dt>
      <dd className="mt-1 break-all font-mono text-[12px]">
        <a
          className="transition hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)]"
          href={href}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
        >
          {value}
        </a>
      </dd>
    </div>
  );
}

export function NeighbourLink({
  photo,
  direction,
}: {
  photo: Photo | undefined;
  direction: "prev" | "next";
}) {
  if (!photo) return <span />;

  const isPrev = direction === "prev";
  return (
    <a
      href={`/photos/${photo.slug}`}
      className="group inline-flex max-w-[48%] items-center gap-2 rounded-[var(--radius)] px-2 py-1 text-[var(--muted)] transition hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
    >
      {isPrev && (
        <UltraIcon size={14} className="shrink-0">
          <ArrowLeftFilled />
        </UltraIcon>
      )}
      <span className="truncate text-xs leading-5">{photo.alt}</span>
      {!isPrev && (
        <UltraIcon size={14} className="shrink-0">
          <ArrowRightFilled />
        </UltraIcon>
      )}
    </a>
  );
}
